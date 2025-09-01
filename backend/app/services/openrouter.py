import base64
import json
from typing import Dict, Any, Optional
import httpx
from fastapi import HTTPException, status
from app.config import settings


class OpenRouterService:
    BASE_URL = "https://openrouter.ai/api/v1"
    
    def __init__(self):
        self.headers = {
            "Authorization": f"Bearer {settings.openrouter_api_key}",
            "Content-Type": "application/json",
        }
        if settings.openrouter_referer:
            self.headers["HTTP-Referer"] = settings.openrouter_referer
        if settings.openrouter_title:
            self.headers["X-Title"] = settings.openrouter_title
    
    async def classify_instructions(self, instructions: str) -> Dict[str, Any]:
        json_schema = {
            "name": "classification",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {
                    "match": {"type": "boolean"},
                    "reason": {"type": "string"},
                    "ops": {
                        "type": "array",
                        "items": {"type": "string"}
                    }
                },
                "required": ["match", "reason", "ops"],
                "additionalProperties": False
            }
        }
        
        payload = {
            "model": settings.free_classifier_model,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "Return **only JSON**. Decide if user text is an **IMAGE MODIFICATION** request. "
                        "This includes ANY visual changes to an image such as: "
                        "crop, resize, rotate, exposure, contrast, sharpen, blur, denoise, "
                        "background remove/replace, object remove/inpaint, add text, apply filters, "
                        "color changes, style transfers, text effects, artistic effects, rainbow effects, "
                        "or any other visual transformation of the image. "
                        "Set match=true for ANY request that involves modifying the visual appearance of an image. "
                        "Only set match=false for requests that are clearly not about image editing "
                        "(like asking questions, requesting non-visual data, or completely unrelated topics). "
                        "Be PERMISSIVE - if it could be interpreted as an image edit, allow it. "
                        "Provide a reason explaining your decision. List specific operations in ops array."
                    )
                },
                {
                    "role": "user",
                    "content": instructions
                }
            ],
            "response_format": {
                "type": "json_schema",
                "json_schema": json_schema
            }
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.BASE_URL}/chat/completions",
                    headers=self.headers,
                    json=payload,
                    timeout=30.0
                )
                response.raise_for_status()
                
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                return json.loads(content)
                
            except httpx.HTTPStatusError as e:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Classification service error: {e.response.text}"
                )
            except (json.JSONDecodeError, KeyError) as e:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Invalid response from classification service: {str(e)}"
                )
    
    async def adjust_image(
        self, 
        image_bytes: bytes, 
        mime_type: str, 
        instructions: str
    ) -> str:
        # Convert image to base64 data URL
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        data_url = f"data:{mime_type};base64,{base64_image}"
        
        payload = {
            "model": settings.image_edit_model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": instructions
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": data_url
                            }
                        }
                    ]
                }
            ],
            "modalities": ["image", "text"]
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.BASE_URL}/chat/completions",
                    headers=self.headers,
                    json=payload,
                    timeout=60.0
                )
                response.raise_for_status()
                
                result = response.json()
                
                # Extract the resulting image data URL
                images = result["choices"][0]["message"].get("images", [])
                if not images:
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail="No image returned from adjustment service"
                    )
                
                return images[0]["image_url"]["url"]
                
            except httpx.HTTPStatusError as e:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Image adjustment service error: {e.response.text}"
                )
            except KeyError as e:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Invalid response from image adjustment service: {str(e)}"
                )