from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Cortex Backend"
    DEBUG: bool = True

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Database
    DATABASE_URL: str

    # JWT
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:3002"]

    # OpenWebUI
    OPENWEBUI_API_URL: str = "http://localhost:3000"
    OPENWEBUI_API_KEY: str = ""
    OPENWEBUI_MODEL: str = "llama3.2"
    OPENWEBUI_MAX_CONCURRENT_REQUESTS: int = 3  # Maximum concurrent requests to OpenWebUI

    # ElevenLabs
    ELEVENLABS_API_KEY: str = ""
    ELEVENLABS_VOICE_ID: str = "21m00Tcm4TlvDq8ikWAM"  # Default voice (Rachel)

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
