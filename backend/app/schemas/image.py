from pydantic import BaseModel


class ImageAdjustResponse(BaseModel):
    resultDataUrl: str


class QuotaResponse(BaseModel):
    remaining: int
    total: int