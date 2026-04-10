"""
Biker Comfort Index (BCI) calculation engine
Uses Wind Chill and Heat Index formulas optimized for Indian conditions
"""
import logging
import math
from app.models import BikerComfortIndex
from app.utils.cache import cache
from app.config import get_settings

logger = logging.getLogger(__name__)


class BCIEngine:
    """Biker Comfort Index calculation engine"""
    
    def __init__(self):
        self.settings = get_settings()
    
    def _get_cache_key(self, temperature: float, humidity: int, 
                       wind_speed: float) -> str:
        """Generate cache key for BCI calculation"""
        return f"bci:{temperature:.1f}:{humidity}:{wind_speed:.1f}"
    
    def _calculate_wind_chill(self, temp_c: float, wind_speed_ms: float) -> float:
        """
        Calculate wind chill temperature using formula optimized for tropical regions
        Formula: T_wc = T + (0.2 * v) - 5
        where T is temperature in Celsius and v is wind speed in m/s
        
        For higher temperatures (>15°C), wind chill effect is minimal
        """
        if temp_c > 15:
            # For warm/hot temperatures, use simplified formula
            # Slight cooling effect from wind
            wind_cooling = wind_speed_ms * 0.15
            return temp_c - wind_cooling
        else:
            # Standard wind chill formula for cooler temperatures
            v_kmh = wind_speed_ms * 3.6  # Convert to km/h
            wind_chill = 13.12 + (0.6215 * temp_c) - (11.37 * (v_kmh ** 0.16)) + (0.3965 * temp_c * (v_kmh ** 0.16))
            return wind_chill
    
    def _calculate_heat_index(self, temp_c: float, humidity: int) -> float:
        """
        Calculate heat index (Real Feel temperature) using Steadman formula
        Adjusted for Indian tropical and subtropical climates
        
        Formula accounts for humidity's effect on perceived temperature
        """
        # Convert to Fahrenheit for the formula
        temp_f = (temp_c * 9/5) + 32
        rh = humidity
        
        if temp_f < 80 or rh < 40:
            # Heat index equals actual temperature when these conditions aren't met
            return temp_c
        
        # Steadman's formula coefficients
        c1 = -42.379
        c2 = 2.04901523
        c3 = 10.14333127
        c4 = -0.22475541
        c5 = -0.00683783
        c6 = -0.05481717
        c7 = 0.00122874
        c8 = 0.00085282
        c9 = -0.00000199
        
        t = temp_f
        rh_val = rh
        
        heat_index_f = (c1 + c2*t + c3*rh_val + c4*t*rh_val + c5*t*t + 
                       c6*rh_val*rh_val + c7*t*t*rh_val + c8*t*rh_val*rh_val + 
                       c9*t*t*rh_val*rh_val)
        
        # Convert back to Celsius
        return (heat_index_f - 32) * 5/9
    
    def _calculate_bci_score(self, temp_c: float, humidity: int, 
                            wind_speed_ms: float, rain: float) -> float:
        """
        Calculate Biker Comfort Index (1-10 scale)
        
        BCI factors:
        - Temperature (comfort range 18-28°C for biking)
        - Humidity (above 70% increases discomfort)
        - Wind speed (5-15 m/s is ideal for cooling, >20 is dangerous)
        - Rain (reduces comfort and safety)
        """
        score = 10.0
        
        # Temperature comfort factor (optimal 22°C)
        temp_diff = abs(temp_c - 22)
        if temp_diff < 5:
            temp_score = 10
        elif temp_diff < 10:
            temp_score = 8
        elif temp_diff < 15:
            temp_score = 6
        elif temp_diff < 20:
            temp_score = 4
        else:
            temp_score = 2
        
        # Humidity factor (optimal 40-60%)
        if humidity < 40:
            humidity_score = 9  # Dry air
        elif humidity <= 60:
            humidity_score = 10  # Optimal
        elif humidity <= 75:
            humidity_score = 8
        elif humidity <= 85:
            humidity_score = 6
        else:
            humidity_score = 4
        
        # Wind factor (some wind is good for cooling, too much is dangerous)
        if wind_speed_ms < 1:
            wind_score = 8  # Too calm
        elif wind_speed_ms <= 10:
            wind_score = 10  # Ideal
        elif wind_speed_ms <= 15:
            wind_score = 8
        elif wind_speed_ms <= 20:
            wind_score = 5
        else:
            wind_score = 2  # Dangerous
        
        # Rain factor
        rain_score = 10 if rain == 0 else max(3, 10 - (rain * 2))
        
        # Weighted average
        bci = (temp_score * 0.35 + humidity_score * 0.25 + 
               wind_score * 0.25 + rain_score * 0.15)
        
        return max(1, min(10, bci))
    
    async def calculate_bci(self, temperature: float, humidity: int, 
                           wind_speed: float, rain: float = 0) -> BikerComfortIndex:
        """
        Calculate comprehensive Biker Comfort Index
        
        Args:
            temperature: Temperature in Celsius
            humidity: Humidity percentage (0-100)
            wind_speed: Wind speed in m/s
            rain: Rain in mm (last hour)
        
        Returns:
            BikerComfortIndex object with score and descriptions
        """
        cache_key = self._get_cache_key(temperature, humidity, wind_speed)
        
        # Try to get from cache
        cached_result = await cache.get(cache_key)
        if cached_result:
            logger.debug(f"BCI retrieved from cache")
            return BikerComfortIndex(**cached_result)
        
        # Calculate components
        wind_chill = self._calculate_wind_chill(temperature, wind_speed)
        heat_index = self._calculate_heat_index(temperature, humidity)
        bci_score = self._calculate_bci_score(temperature, humidity, wind_speed, rain)
        
        # Generate description based on score
        if bci_score >= 9:
            description = "Excellent conditions. Ideal for biking."
        elif bci_score >= 7:
            description = "Good conditions. Comfortable biking."
        elif bci_score >= 5:
            description = "Moderate conditions. Protective gear strongly recommended."
        elif bci_score >= 3:
            description = "Poor conditions. Heavy protective gear essential."
        else:
            description = "Dangerous conditions. Consider postponing trip."
        
        result = BikerComfortIndex(
            bci_score=round(bci_score, 2),
            wind_chill=round(wind_chill, 2),
            heat_index=round(heat_index, 2),
            comfort_description=description
        )
        
        # Cache the result
        await cache.set(cache_key, result.dict(), self.settings.bci_cache_ttl)
        
        return result


# Global BCI engine instance
bci_engine = BCIEngine()
