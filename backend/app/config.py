from typing import List, Union
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator


class Settings(BaseSettings):
    # OpenRouter
    openrouter_api_key: str = Field(default="", env="OPENROUTER_API_KEY")
    openrouter_referer: str = Field(default="", env="OPENROUTER_REFERER")
    openrouter_title: str = Field(default="AI Photo Adjuster", env="OPENROUTER_TITLE")
    
    # Free Usage
    free_adjustments_per_anon: int = Field(default=5, env="FREE_ADJUSTMENTS_PER_ANON")
    
    # JWT
    jwt_secret: str = Field(default="", env="JWT_SECRET")
    jwt_alg: str = Field(default="HS256", env="JWT_ALG")
    access_token_ttl_min: int = Field(default=60, env="ACCESS_TOKEN_TTL_MIN")
    
    # CORS
    allowed_origins: Union[str, List[str]] = Field(
        default="http://localhost:3000",
        env="ALLOWED_ORIGINS"
    )
    
    # Rate Limiting
    rate_limit_per_ip_per_min: int = Field(default=10, env="RATE_LIMIT_PER_IP_PER_MIN")
    
    # Image Configuration
    allowed_image_mime: Union[str, List[str]] = Field(
        default="image/png,image/jpeg,image/webp,image/gif",
        env="ALLOWED_IMAGE_MIME"
    )
    max_image_mb: int = Field(default=10, env="MAX_IMAGE_MB")
    
    # AI Models
    free_classifier_model: str = Field(
        # default="deepseek/deepseek-r1-0528:free",
        default="deepseek/deepseek-r1:free",
        env="FREE_CLASSIFIER_MODEL"
    )
    image_edit_model: str = Field(
        default="google/gemini-2.5-flash-image-preview:free",
        env="IMAGE_EDIT_MODEL"
    )
    
    # Database
    database_url: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/ai_photo_adjuster",
        env="DATABASE_URL"
    )
    redis_url: str = Field(default="redis://localhost:6379", env="REDIS_URL")
    
    # Server
    api_host: str = Field(default="0.0.0.0", env="API_HOST")
    api_port: int = Field(default=8000, env="API_PORT")
    environment: str = Field(default="development", env="ENVIRONMENT")
    
    class Config:
        env_file = ".env"
        case_sensitive = False
        
    @property
    def allowed_origins_list(self) -> List[str]:
        if isinstance(self.allowed_origins, str):
            return [origin.strip() for origin in self.allowed_origins.split(",")]
        return self.allowed_origins
    
    @property
    def allowed_image_mime_list(self) -> List[str]:
        if isinstance(self.allowed_image_mime, str):
            return [mime.strip() for mime in self.allowed_image_mime.split(",")]
        return self.allowed_image_mime


settings = Settings()