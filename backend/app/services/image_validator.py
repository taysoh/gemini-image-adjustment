import io
from typing import Optional, Tuple
from PIL import Image
from fastapi import UploadFile, HTTPException, status
from app.config import settings


class ImageValidator:
    MAGIC_NUMBERS = {
        b'\xff\xd8\xff': 'image/jpeg',
        b'\x89PNG\r\n\x1a\n': 'image/png',
        b'GIF87a': 'image/gif',
        b'GIF89a': 'image/gif',
        b'RIFF': 'image/webp',
    }
    
    @classmethod
    async def validate(cls, file: UploadFile) -> Tuple[bytes, str]:
        # Check content type
        if file.content_type not in settings.allowed_image_mime_list:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"File type {file.content_type} not allowed. Allowed types: {', '.join(settings.allowed_image_mime_list)}"
            )
        
        # Read file content
        content = await file.read()
        await file.seek(0)
        
        # Check file size
        size_mb = len(content) / (1024 * 1024)
        if size_mb > settings.max_image_mb:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"File size {size_mb:.2f}MB exceeds maximum allowed size of {settings.max_image_mb}MB"
            )
        
        # Magic number validation
        mime_type = cls._check_magic_number(content)
        if not mime_type or mime_type not in settings.allowed_image_mime_list:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Corrupted or non-image file"
            )
        
        # Pillow verification
        try:
            img = Image.open(io.BytesIO(content))
            img.verify()
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Corrupted or non-image file"
            )
        
        return content, mime_type
    
    @classmethod
    def _check_magic_number(cls, content: bytes) -> Optional[str]:
        for magic, mime_type in cls.MAGIC_NUMBERS.items():
            if content.startswith(magic):
                return mime_type
        return None