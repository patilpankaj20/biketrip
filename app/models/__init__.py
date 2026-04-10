"""
Data models and schemas for Biker Trip Assistant
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum


class WeatherData(BaseModel):
    """Weather data from OpenWeatherMap"""
    temperature: float = Field(..., description="Temperature in Celsius")
    feels_like: float = Field(..., description="Feels like temperature in Celsius")
    humidity: int = Field(..., description="Humidity percentage (0-100)")
    wind_speed: float = Field(..., description="Wind speed in m/s")
    wind_gust: Optional[float] = Field(None, description="Wind gust in m/s")
    pressure: int = Field(..., description="Atmospheric pressure in hPa")
    clouds: int = Field(..., description="Cloud coverage percentage")
    rain: Optional[float] = Field(0, description="Rain in last hour (mm)")
    snow: Optional[float] = Field(0, description="Snow in last hour (mm)")
    visibility: int = Field(..., description="Visibility in meters")
    uv_index: float = Field(0, description="UV Index")
    description: str = Field(..., description="Weather description")
    
    class Config:
        json_schema_extra = {
            "example": {
                "temperature": 32.5,
                "feels_like": 38.2,
                "humidity": 75,
                "wind_speed": 5.5,
                "pressure": 1013,
                "clouds": 40,
                "rain": 0,
                "visibility": 10000,
                "description": "Partly Cloudy"
            }
        }


class GearRating(str, Enum):
    """Gear recommendation rating"""
    ESSENTIAL = "essential"
    RECOMMENDED = "recommended"
    OPTIONAL = "optional"


class GearItem(BaseModel):
    """Individual gear recommendation"""
    name: str = Field(..., description="Gear item name")
    rating: GearRating = Field(..., description="Importance level")
    reason: str = Field(..., description="Why this gear is recommended")
    isi_standard: Optional[str] = Field(None, description="ISI standard specification")
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "Mesh Jacket",
                "rating": "essential",
                "reason": "High temperature and moderate rain",
                "isi_standard": "IS 2871-1"
            }
        }


class BikerComfortIndex(BaseModel):
    """Biker Comfort Index calculation result"""
    bci_score: float = Field(..., ge=1, le=10, description="Comfort index score (1-10)")
    wind_chill: float = Field(..., description="Wind chill temperature in Celsius")
    heat_index: float = Field(..., description="Heat index temperature in Celsius")
    comfort_description: str = Field(..., description="Human-readable comfort description")
    
    class Config:
        json_schema_extra = {
            "example": {
                "bci_score": 6.5,
                "wind_chill": 28.1,
                "heat_index": 40.2,
                "comfort_description": "Moderate comfort. Protective gear recommended."
            }
        }


class GearRecommendation(BaseModel):
    """Complete gear recommendation for a location"""
    location: str = Field(..., description="Location name")
    latitude: float = Field(..., description="Latitude")
    longitude: float = Field(..., description="Longitude")
    weather: WeatherData = Field(..., description="Current weather data")
    bci: BikerComfortIndex = Field(..., description="Biker Comfort Index")
    gear_items: List[GearItem] = Field(..., description="List of gear recommendations")
    overall_safety_rating: str = Field(..., description="Overall safety assessment")
    travel_advisory: str = Field(..., description="Travel advisory for the rider")
    
    class Config:
        json_schema_extra = {
            "example": {
                "location": "Chennai",
                "latitude": 13.0827,
                "longitude": 80.2707,
                "weather": {
                    "temperature": 35.0,
                    "feels_like": 42.5,
                    "humidity": 80,
                    "wind_speed": 8.0
                },
                "bci": {
                    "bci_score": 5.5,
                    "wind_chill": 33.2,
                    "heat_index": 48.5,
                    "comfort_description": "High heat stress"
                },
                "gear_items": []
            }
        }


class HealthStatus(BaseModel):
    """Health check response"""
    status: str = Field(..., description="Service status")
    version: str = Field(..., description="API version")
    services: Dict[str, str] = Field(..., description="Individual service statuses")
    timestamp: str = Field(..., description="Health check timestamp")


class ErrorResponse(BaseModel):
    """Error response model"""
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Error detail")
    status_code: int = Field(..., description="HTTP status code")
