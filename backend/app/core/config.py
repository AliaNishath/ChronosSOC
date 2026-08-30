"""
ChronosSOC Core Configuration
"""
from pydantic import BaseModel
from typing import List

class Settings(BaseModel):
    APP_NAME: str = "ChronosSOC"
    APP_VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Ring buffer sizes
    MAX_LOG_HISTORY: int = 500
    MAX_ALERTS_HISTORY: int = 200
    
    # Brute Force Thresholds
    BRUTE_FORCE_THRESHOLD: int = 4
    BRUTE_FORCE_WINDOW_SECONDS: int = 60
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]

settings = Settings()
