"""
Configuration management for Biker Trip Assistant
"""
from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    """Application settings"""
    
    # API Configuration
    app_name: str = "Biker Trip Assistant"
    app_version: str = "1.0.0"
    debug: bool = False
    
    # OpenWeatherMap API
    openweather_api_key: str = os.getenv("OPENWEATHER_API_KEY", "")
    openweather_base_url: str = "https://api.openweathermap.org/data/2.5"

    # Mappls REST API (kept server-side — never exposed to the browser)
    mappls_rest_key: str = os.getenv("MAPPLS_REST_KEY", "")

    # Session token signing secret (generate with: python -c "import secrets; print(secrets.token_hex(32))")
    session_secret: str = os.getenv("SESSION_SECRET", "")
    
    # Redis Configuration
    redis_host: str = os.getenv("REDIS_HOST", "localhost")
    redis_port: int = int(os.getenv("REDIS_PORT", 6379))
    redis_db: int = int(os.getenv("REDIS_DB", 0))
    redis_password: str = os.getenv("REDIS_PASSWORD", "")
    
    # Cache TTL (30 minutes)
    weather_cache_ttl: int = 1800
    gear_cache_ttl: int = 1800
    bci_cache_ttl: int = 600
    
    # Logging
    log_level: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get settings instance (cached)"""
    return Settings()
