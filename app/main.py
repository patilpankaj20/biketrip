"""
Main FastAPI application for Biker Trip Assistant
SRE-grade reliability with async/await, caching, and comprehensive monitoring
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routers import biker_assistant, health
from app.utils.cache import cache

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan event handler for FastAPI
    Manages startup and shutdown logic
    """
    # Startup
    logger.info("Starting Biker Trip Assistant")
    await cache.connect()
    logger.info("Application startup complete")
    
    yield
    
    # Shutdown
    logger.info("Shutting down Biker Trip Assistant")
    await cache.disconnect()
    logger.info("Application shutdown complete")


# Initialize FastAPI app
settings = get_settings()
app = FastAPI(
    title="Biker Trip Assistant",
    description="AI-powered backend for Indian biker trip planning with weather, comfort index, and gear recommendations",
    version=settings.app_version,
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(biker_assistant.router)
app.include_router(health.router)


@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "app": settings.app_name,
        "version": settings.app_version,
        "description": "Comprehensive backend for Indian biker trip planning",
        "endpoints": {
            "gear_recommendation": "/api/v1/gear-recommendation?latitude=X&longitude=Y",
            "weather_by_city": "/api/v1/weather/{city_name}",
            "bci_calculation": "/api/v1/bci?temperature=X&humidity=Y&wind_speed=Z",
            "recommendation_by_city": "/api/v1/recommendation/{city_name}",
            "health_check": "/api/v1/health/status",
            "readiness": "/api/v1/health/ready",
            "liveness": "/api/v1/health/live",
            "metrics": "/api/v1/health/metrics"
        },
        "docs": "/docs",
        "openapi": "/openapi.json"
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc) if settings.debug else "An unexpected error occurred"
        }
    )


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.debug,
        log_level=settings.log_level.lower()
    )
