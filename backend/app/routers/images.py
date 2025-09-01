from datetime import datetime
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException, status, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import get_db, get_redis, get_current_user, get_anon_id
from app.models.user import User
from app.models.job import Job, JobStatus
from app.schemas.image import ImageAdjustResponse, QuotaResponse
from app.services.openrouter import OpenRouterService
from app.services.image_validator import ImageValidator
from app.services.rate_limiter import RateLimiter
from app.config import settings

router = APIRouter()


@router.post("/adjust", response_model=ImageAdjustResponse)
async def adjust_image(
    request: Request,
    response: Response,
    image: UploadFile = File(...),
    instructions: str = Form(...),
    db: AsyncSession = Depends(get_db),
    redis_client = Depends(get_redis),
    current_user: User = Depends(get_current_user),
    anon_id: str = Depends(get_anon_id),
):
    # Rate limiting
    rate_limiter = RateLimiter(redis_client)
    client_ip = request.client.host
    
    if not await rate_limiter.check_rate_limit(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a moment."
        )
    
    # Check quota for anonymous users
    if not current_user:
        can_proceed, remaining = await rate_limiter.check_anon_quota(anon_id)
        if not can_proceed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You've used all free edits. Create an account to continue."
            )
        
        # Set anon_id cookie if not present
        if "anon_id" not in request.cookies:
            response.set_cookie(
                key="anon_id",
                value=anon_id,
                httponly=True,
                samesite="lax",
                max_age=30 * 24 * 60 * 60  # 30 days
            )
    
    # Validate image
    image_bytes, mime_type = await ImageValidator.validate(image)
    
    # Create job record
    job = Job(
        user_id=current_user.id if current_user else None,
        anon_id=anon_id if not current_user else None,
        status=JobStatus.RUNNING,
    )
    db.add(job)
    await db.commit()
    
    try:
        # Classify instructions
        openrouter = OpenRouterService()
        classification = await openrouter.classify_instructions(instructions)
        
        # Store classification result
        job.classifier_json = classification
        
        # Check if instructions match
        if not classification.get("match", False):
            job.status = JobStatus.ERROR
            job.error_msg = classification.get("reason", "Invalid instructions")
            job.finished_at = datetime.utcnow()
            await db.commit()
            
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Your text doesn't look like an image edit request: {classification.get('reason', 'Invalid instructions')}"
            )
        
        # Process image
        job.model_used = settings.image_edit_model
        result_data_url = await openrouter.adjust_image(image_bytes, mime_type, instructions)
        
        # Update job status
        job.status = JobStatus.DONE
        job.finished_at = datetime.utcnow()
        await db.commit()
        
        # Increment usage for anonymous users
        if not current_user:
            await rate_limiter.increment_anon_usage(anon_id)
        
        return ImageAdjustResponse(resultDataUrl=result_data_url)
        
    except HTTPException:
        raise
    except Exception as e:
        # Update job with error
        job.status = JobStatus.ERROR
        job.error_msg = str(e)
        job.finished_at = datetime.utcnow()
        await db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your request"
        )


@router.get("/quota", response_model=QuotaResponse)
async def get_quota(
    request: Request,
    redis_client = Depends(get_redis),
    current_user: User = Depends(get_current_user),
    anon_id: str = Depends(get_anon_id),
):
    # Registered users have unlimited quota
    if current_user:
        return QuotaResponse(remaining=-1, total=-1)
    
    # Check anonymous user quota
    rate_limiter = RateLimiter(redis_client)
    _, remaining = await rate_limiter.check_anon_quota(anon_id)
    
    return QuotaResponse(
        remaining=remaining,
        total=settings.free_adjustments_per_anon
    )