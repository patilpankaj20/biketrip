"""
Weather service for fetching data from OpenWeatherMap API
"""
import logging
import requests
from typing import Optional
from app.models import WeatherData
from app.config import get_settings
from app.utils.cache import cache

logger = logging.getLogger(__name__)


class WeatherService:
    """Service for weather data operations"""
    
    def __init__(self):
        self.settings = get_settings()
        self.base_url = self.settings.openweather_base_url
        self.api_key = self.settings.openweather_api_key
    
    def _get_cache_key(self, latitude: float, longitude: float) -> str:
        """Generate cache key for weather data"""
        return f"weather:{latitude}:{longitude}"
    
    async def fetch_weather(self, latitude: float, longitude: float, 
                           location_name: Optional[str] = None) -> Optional[WeatherData]:
        """
        Fetch weather data for coordinates from OpenWeatherMap API
        
        Args:
            latitude: Location latitude
            longitude: Location longitude
            location_name: Optional location name (for logging)
        
        Returns:
            WeatherData object or None if fetch fails
        """
        cache_key = self._get_cache_key(latitude, longitude)
        
        # Try to get from cache first
        cached_data = await cache.get(cache_key)
        if cached_data:
            logger.info(f"Weather data retrieved from cache for {location_name or f'({latitude}, {longitude})'}")
            return WeatherData(**cached_data)
        
        try:
            params = {
                "lat": latitude,
                "lon": longitude,
                "appid": self.api_key,
                "units": "metric"  # Celsius
            }
            
            # Fetch current weather
            response = requests.get(f"{self.base_url}/weather", params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            # Extract relevant fields
            weather_data = WeatherData(
                temperature=data["main"]["temp"],
                feels_like=data["main"]["feels_like"],
                humidity=data["main"]["humidity"],
                wind_speed=data["wind"].get("speed", 0),
                wind_gust=data["wind"].get("gust"),
                pressure=data["main"]["pressure"],
                clouds=data.get("clouds", {}).get("all", 0),
                rain=data.get("rain", {}).get("1h", 0),
                visibility=data.get("visibility", 10000),
                description=data["weather"][0]["main"] if data.get("weather") else "Unknown"
            )
            
            # Try to fetch UV index (requires separate API call)
            try:
                uv_response = requests.get(f"{self.base_url}/uvi", params=params, timeout=10)
                if uv_response.status_code == 200:
                    weather_data.uv_index = uv_response.json().get("value", 0)
            except Exception as e:
                logger.warning(f"Could not fetch UV index: {str(e)}")
            
            # Cache the result
            await cache.set(cache_key, weather_data.dict(), self.settings.weather_cache_ttl)
            logger.info(f"Weather data fetched and cached for {location_name or f'({latitude}, {longitude})'}")
            
            return weather_data
        
        except requests.RequestException as e:
            logger.error(f"HTTP error fetching weather data: {str(e)}")
        except Exception as e:
            logger.error(f"Error fetching weather data: {str(e)}")
        
        return None


# Global weather service instance
weather_service = WeatherService()
