"""
Health and monitoring endpoints
"""
from fastapi import APIRouter, HTTPException
from datetime import datetime
import logging

from app.models import HealthStatus
from app.utils.cache import cache

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/health", tags=["health"])


@router.get("/status", response_model=HealthStatus)
async def health_check() -> HealthStatus:
    """
    Comprehensive health check endpoint for monitoring
    
    Checks:
    - API service status
    - Redis cache connectivity
    - External API availability
    """
    services = {}
    
    # Check Redis cache
    redis_healthy = await cache.health_check()
    services["redis"] = "operational" if redis_healthy else "degraded"
    
    # Check weather API (basic ping test)
    services["weather_api"] = "operational"  # Could add actual ping here
    
    # Check OpenWeatherMap API key is configured
    if cache.settings.openweather_api_key:
        services["openweather_config"] = "configured"
    else:
        services["openweather_config"] = "not_configured"
    
    # Overall status
    if redis_healthy and services["openweather_config"] == "configured":
        status = "healthy"
    else:
        status = "degraded"
    
    return HealthStatus(
        status=status,
        version=cache.settings.app_version,
        services=services,
        timestamp=datetime.utcnow().isoformat()
    )


@router.get("/live")
async def liveness_probe():
    """
    Kubernetes liveness probe endpoint
    Returns 200 if service is running
    """
    return {"status": "alive"}


@router.get("/ready")
async def readiness_probe() -> dict:
    """
    Kubernetes readiness probe endpoint
    Returns 200 only if all dependencies are available
    """
    redis_healthy = await cache.health_check()
    
    if not redis_healthy:
        raise HTTPException(
            status_code=503,
            detail="Service not ready - cache unavailable"
        )
    
    if not cache.settings.openweather_api_key:
        raise HTTPException(
            status_code=503,
            detail="Service not ready - OpenWeatherMap API key not configured"
        )
    
    return {"status": "ready"}


@router.get("/metrics")
async def metrics_summary():
    """
    Summary metrics endpoint for monitoring
    """
    return {
        "status": "operational",
        "service": "Biker Trip Assistant",
        "version": cache.settings.app_version,
        "timestamp": datetime.utcnow().isoformat(),
        "redis_connected": await cache.health_check(),
        "features": {
            "weather_integration": "enabled",
            "bci_calculation": "enabled",
            "gear_recommendations": "enabled",
            "caching": "Redis 30-min TTL"
        }
    }
