"""
Main API router for Biker Trip Assistant
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
import logging

from app.models import GearRecommendation, WeatherData, BikerComfortIndex
from app.services import weather_service, bci_engine, gear_recommender

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["biker-assistant"])


# Indian Cities with coordinates
INDIAN_CITIES = {
    "chennai": {"lat": 13.0827, "lon": 80.2707},
    "delhi": {"lat": 28.7041, "lon": 77.1025},
    "mumbai": {"lat": 19.0760, "lon": 72.8777},
    "bangalore": {"lat": 12.9716, "lon": 77.5946},
    "hyderabad": {"lat": 17.3850, "lon": 78.4867},
    "kolkata": {"lat": 22.5726, "lon": 88.3639},
    "kochi": {"lat": 9.9312, "lon": 76.2673},
    "jaipur": {"lat": 26.9124, "lon": 75.7873},
    "manali": {"lat": 32.2406, "lon": 77.1894},
    "shimla": {"lat": 31.7724, "lon": 77.1080},
    "spiti": {"lat": 31.8194, "lon": 78.2367},
    "goa": {"lat": 15.2993, "lon": 73.8243},
    "lucknow": {"lat": 26.8467, "lon": 80.9462},
    "pune": {"lat": 18.5204, "lon": 73.8567},
}


@router.get("/gear-recommendation", response_model=GearRecommendation)
async def get_gear_recommendation(
    latitude: float = Query(..., description="Location latitude"),
    longitude: float = Query(..., description="Location longitude"),
    location_name: Optional[str] = Query(None, description="Location name for logging"),
) -> GearRecommendation:
    """
    Get comprehensive gear recommendation for a specific location
    
    This endpoint:
    1. Fetches current weather data for the location (cached for 30 mins)
    2. Calculates Biker Comfort Index (BCI) score
    3. Recommends appropriate gear based on Indian weather conditions
    4. Provides ISI standard references for all gear items
    
    Example:
        - Chennai: latitude=13.0827, longitude=80.2707
        - Manali: latitude=32.2406, longitude=77.1894
        - Spiti Valley: latitude=31.8194, longitude=78.2367
    """
    try:
        # Step 1: Fetch weather data
        weather = await weather_service.fetch_weather(latitude, longitude, location_name)
        if not weather:
            raise HTTPException(
                status_code=503,
                detail="Failed to fetch weather data. Please try again later."
            )
        
        # Step 2: Calculate BCI
        bci = await bci_engine.calculate_bci(
            temperature=weather.temperature,
            humidity=weather.humidity,
            wind_speed=weather.wind_speed,
            rain=weather.rain
        )
        
        # Step 3: Get gear recommendations
        gear_items = await gear_recommender.get_gear_recommendations(
            temperature=weather.temperature,
            humidity=weather.humidity,
            wind_speed=weather.wind_speed,
            rain=weather.rain,
            latitude=latitude,
            longitude=longitude,
            uv_index=weather.uv_index
        )
        
        # Step 4: Determine overall safety and travel advisory
        if bci.bci_score >= 7:
            safety_rating = "Safe"
            advisory = "Good conditions for biking. Standard safety precautions apply."
        elif bci.bci_score >= 5:
            safety_rating = "Caution"
            advisory = "Moderate conditions. Enhanced safety gear and careful riding required."
        elif bci.bci_score >= 3:
            safety_rating = "High Risk"
            advisory = "Poor conditions. Strongly consider postponing non-essential trips. Heavy protective gear mandatory."
        else:
            safety_rating = "Dangerous"
            advisory = "Extremely dangerous conditions. It is strongly recommended to postpone the trip."
        
        return GearRecommendation(
            location=location_name or f"({latitude}, {longitude})",
            latitude=latitude,
            longitude=longitude,
            weather=weather,
            bci=bci,
            gear_items=gear_items,
            overall_safety_rating=safety_rating,
            travel_advisory=advisory
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in gear recommendation: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Internal server error while processing recommendation"
        )


@router.get("/weather/{city_name}", response_model=WeatherData)
async def get_weather_by_city(city_name: str) -> WeatherData:
    """
    Get weather data for a major Indian city
    
    Supported cities: Chennai, Delhi, Mumbai, Bangalore, Hyderabad, Kolkata, Kochi,
    Jaipur, Manali, Shimla, Spiti, Goa, Lucknow, Pune
    """
    city_lower = city_name.lower()
    
    if city_lower not in INDIAN_CITIES:
        raise HTTPException(
            status_code=404,
            detail=f"City '{city_name}' not found. Supported cities: {', '.join(INDIAN_CITIES.keys())}"
        )
    
    coords = INDIAN_CITIES[city_lower]
    weather = await weather_service.fetch_weather(
        coords["lat"], coords["lon"], city_name
    )
    
    if not weather:
        raise HTTPException(
            status_code=503,
            detail="Failed to fetch weather data for this city"
        )
    
    return weather


@router.get("/bci", response_model=BikerComfortIndex)
async def calculate_bci(
    temperature: float = Query(..., description="Temperature in Celsius"),
    humidity: int = Query(..., ge=0, le=100, description="Humidity percentage"),
    wind_speed: float = Query(..., description="Wind speed in m/s"),
    rain: float = Query(0, description="Rain in last hour (mm)"),
) -> BikerComfortIndex:
    """
    Calculate Biker Comfort Index for given weather parameters
    
    The BCI uses:
    - Wind Chill formula (optimized for tropical climates)
    - Heat Index (Steadman's formula with humidity adjustment)
    - Weighted scoring based on comfort factors
    """
    try:
        return await bci_engine.calculate_bci(temperature, humidity, wind_speed, rain)
    except Exception as e:
        logger.error(f"Error calculating BCI: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Error calculating Biker Comfort Index"
        )


@router.post("/recommendation/{city_name}", response_model=GearRecommendation)
async def get_recommendation_by_city(city_name: str) -> GearRecommendation:
    """
    Get complete gear recommendation for a major Indian city
    
    Combines weather, BCI calculation, and gear recommendations in one endpoint
    """
    city_lower = city_name.lower()
    
    if city_lower not in INDIAN_CITIES:
        raise HTTPException(
            status_code=404,
            detail=f"City '{city_name}' not found. Supported cities: {', '.join(INDIAN_CITIES.keys())}"
        )
    
    coords = INDIAN_CITIES[city_lower]
    return await get_gear_recommendation(coords["lat"], coords["lon"], city_name)
