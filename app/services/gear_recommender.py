"""
Smart Gear Recommendation system with ISI standards
Provides Indian region-specific gear recommendations
"""
import logging
from typing import List
from app.models import GearItem, GearRating
from app.config import get_settings
from app.utils.cache import cache

logger = logging.getLogger(__name__)


class GearRecommender:
    """Smart gear recommendation engine for Indian conditions"""
    
    # Indian climate zones and their characteristics
    CLIMATE_ZONES = {
        "tropical": {
            "regions": ["Chennai", "Kochi", "Kolkata"],
            "characteristics": ["High humidity", "High temperature", "Monsoon risk"],
            "lat_range": (8, 26),
            "lon_range": (68, 90)
        },
        "subtropical": {
            "regions": ["Delhi", "Lucknow", "Jaipur"],
            "characteristics": ["Extreme variations", "Dust storms", "Cold winters"],
            "lat_range": (26, 32),
            "lon_range": (75, 80)
        },
        "himalayan": {
            "regions": ["Shimla", "Manali", "Spiti"],
            "characteristics": ["Cold", "High altitude", "Variable conditions"],
            "lat_range": (31, 35),
            "lon_range": (77, 80)
        },
        "western_ghats": {
            "regions": ["Western Ghats", "Goa", "Karnataka"],
            "characteristics": ["High humidity", "Heavy rainfall", "Coastal winds"],
            "lat_range": (8, 18),
            "lon_range": (73, 76)
        },
        "desert": {
            "regions": ["Rajasthan", "Gujarat"],
            "characteristics": ["Low humidity", "Extreme heat", "Dust storms"],
            "lat_range": (22, 28),
            "lon_range": (70, 76)
        }
    }
    
    # Comprehensive gear database
    GEAR_DATABASE = {
        "mesh_jacket": {
            "name": "Mesh Jacket (Summer)",
            "isi_standard": "IS 2871-1:2009 (Protective clothing for motorcyclists)",
            "conditions": {
                "min_temp": 25,
                "max_temp": 40,
                "humidity_threshold": 70,
                "wind_risk": "low"
            },
            "reason_template": "Breathable protection for high temperature conditions with UV resistance"
        },
        "textile_jacket": {
            "name": "Textile/Cordura Jacket",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "min_temp": 15,
                "max_temp": 30,
                "humidity_threshold": 60,
                "wind_risk": "moderate"
            },
            "reason_template": "Balanced protection with good abrasion resistance"
        },
        "leather_jacket": {
            "name": "Leather Jacket",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "min_temp": 10,
                "max_temp": 25,
                "humidity_threshold": 50,
                "wind_risk": "high"
            },
            "reason_template": "Premium protection with excellent abrasion resistance"
        },
        "waterproof_layer": {
            "name": "Waterproof Rain Layer",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "rain_threshold": 1.0,
                "humidity_threshold": 75,
                "regions": ["Western Ghats", "tropical"]
            },
            "reason_template": "Essential for monsoon and Western Ghats region protection"
        },
        "anti_fog_visor": {
            "name": "Anti-Fog Helmet Visor",
            "isi_standard": "IS 4151:2015 (Helmets for two-wheeled vehicles)",
            "conditions": {
                "humidity_threshold": 80,
                "temp_variance": 10,
                "regions": ["Himalayan", "Western Ghats"]
            },
            "reason_template": "Critical for high humidity areas with temperature variations"
        },
        "gloves": {
            "name": "Riding Gloves (Mesh/Leather)",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "min_temp": 5,
                "max_temp": 45,
                "always_essential": True
            },
            "reason_template": "Essential for grip, protection, and thermal regulation"
        },
        "boots": {
            "name": "Riding Boots (Ankle protection)",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "always_essential": True
            },
            "reason_template": "Essential for foot and ankle protection during rides"
        },
        "helmet": {
            "name": "ISI Certified Helmets",
            "isi_standard": "IS 4151:2015",
            "conditions": {
                "always_essential": True
            },
            "reason_template": "Mandatory safety equipment. Protects against head injuries."
        },
        "thermal_layers": {
            "name": "Thermal Base Layers",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "max_temp": 15,
                "regions": ["Himalayan", "subtropical"]
            },
            "reason_template": "Essential insulation for cold weather biking"
        },
        "reflective_gear": {
            "name": "Reflective Vest/Patches",
            "isi_standard": "IS 4030:1988 (Reflective safety apparel)",
            "conditions": {
                "night_riding": True,
                "rain_conditions": True
            },
            "reason_template": "Enhances visibility during low-light and wet conditions"
        },
        "neck_brace": {
            "name": "Neck Brace Support",
            "isi_standard": "IS 2871-1:2009",
            "conditions": {
                "wind_threshold": 15,
                "long_ride": True
            },
            "reason_template": "Reduces neck fatigue on long rides with high wind"
        },
        "sun_protection": {
            "name": "Sunscreen & UV-blocking gear",
            "isi_standard": "Custom requirement for tropical regions",
            "conditions": {
                "min_temp": 25,
                "uv_index": 6
            },
            "reason_template": "Critical UV protection for extended tropical rides"
        }
    }
    
    def __init__(self):
        self.settings = get_settings()
    
    def _get_climate_zone(self, latitude: float, longitude: float) -> str:
        """Determine climate zone based on coordinates"""
        for zone, info in self.CLIMATE_ZONES.items():
            lat_min, lat_max = info["lat_range"]
            lon_min, lon_max = info["lon_range"]
            
            if lat_min <= latitude <= lat_max and lon_min <= longitude <= lon_max:
                return zone
        
        return "tropical"  # Default
    
    def _get_cache_key(self, latitude: float, longitude: float, 
                      temperature: float, humidity: int, wind_speed: float) -> str:
        """Generate cache key for gear recommendations"""
        return f"gear:{latitude:.2f}:{longitude:.2f}:{temperature:.1f}:{humidity}:{wind_speed:.1f}"
    
    async def get_gear_recommendations(self, 
                                      temperature: float,
                                      humidity: int,
                                      wind_speed: float,
                                      rain: float,
                                      latitude: float,
                                      longitude: float,
                                      uv_index: float = 0) -> List[GearItem]:
        """
        Generate comprehensive gear recommendations for given conditions
        
        Args:
            temperature: Temperature in Celsius
            humidity: Humidity percentage
            wind_speed: Wind speed in m/s
            rain: Rain in last hour (mm)
            latitude: Location latitude
            longitude: Location longitude
            uv_index: UV index value
        
        Returns:
            List of GearItem recommendations sorted by importance
        """
        cache_key = self._get_cache_key(latitude, longitude, temperature, humidity, wind_speed)
        
        # Try to get from cache
        cached_result = await cache.get(cache_key)
        if cached_result:
            logger.debug("Gear recommendations retrieved from cache")
            return [GearItem(**item) for item in cached_result]
        
        recommended_gear = []
        climate_zone = self._get_climate_zone(latitude, longitude)
        
        # Always essential items
        recommended_gear.append(GearItem(
            name="ISI Certified Helmet (IS 4151:2015)",
            rating=GearRating.ESSENTIAL,
            reason="Mandatory safety equipment for all conditions",
            isi_standard="IS 4151:2015"
        ))
        
        recommended_gear.append(GearItem(
            name="Protective Jacket",
            rating=GearRating.ESSENTIAL,
            reason="Abrasion protection is critical in all conditions",
            isi_standard="IS 2871-1:2009"
        ))
        
        recommended_gear.append(GearItem(
            name="Riding Gloves (Leather/Mesh)",
            rating=GearRating.ESSENTIAL,
            reason="Essential for grip control and hand protection",
            isi_standard="IS 2871-1:2009"
        ))
        
        recommended_gear.append(GearItem(
            name="Ankle-Protection Boots",
            rating=GearRating.ESSENTIAL,
            reason="Critical for foot and ankle protection",
            isi_standard="IS 2871-1:2009"
        ))
        
        # Temperature-based recommendations
        if temperature > 32:  # Hot weather
            recommended_gear.append(GearItem(
                name="Mesh/Nylon Jacket with Ventilation",
                rating=GearRating.ESSENTIAL,
                reason=f"High temperature ({temperature:.1f}°C) requires maximum breathability",
                isi_standard="IS 2871-1:2009"
            ))
            
            if humidity > 75:  # Hot and humid (like Chennai)
                recommended_gear.append(GearItem(
                    name="Quick-Dry High-Visibility Mesh Suit",
                    rating=GearRating.RECOMMENDED,
                    reason=f"Extreme heat and humidity ({humidity}%) - lightweight ventilation critical",
                    isi_standard="IS 2871-1:2009"
                ))
                
                recommended_gear.append(GearItem(
                    name="Moisture-Wicking Base Layer",
                    rating=GearRating.RECOMMENDED,
                    reason="Sweat management for comfort and grip",
                    isi_standard="IS 2871-1:2009"
                ))
            
            if uv_index > 6:
                recommended_gear.append(GearItem(
                    name="UV-Blocking Sunscreen (SPF 50+)",
                    rating=GearRating.ESSENTIAL,
                    reason=f"High UV index ({uv_index:.1f}) poses skin damage risk",
                    isi_standard="WHO guidelines"
                ))
        
        elif temperature < 15:  # Cold weather
            recommended_gear.append(GearItem(
                name="Thermal/Insulated Jacket",
                rating=GearRating.ESSENTIAL,
                reason=f"Cold temperature ({temperature:.1f}°C) requires thermal protection",
                isi_standard="IS 2871-1:2009"
            ))
            
            recommended_gear.append(GearItem(
                name="Thermal Base Layers & Undergarments",
                rating=GearRating.ESSENTIAL,
                reason="Core body heat retention in cold conditions",
                isi_standard="IS 2871-1:2009"
            ))
            
            if wind_speed > 10:
                recommended_gear.append(GearItem(
                    name="Windproof Outer Layer",
                    rating=GearRating.ESSENTIAL,
                    reason=f"High wind speed ({wind_speed:.1f} m/s) combined with cold temperature",
                    isi_standard="IS 2871-1:2009"
                ))
        
        # Rain-based recommendations
        if rain > 0 or humidity > 80:
            recommended_gear.append(GearItem(
                name="Waterproof Rain Jacket/Pants",
                rating=GearRating.ESSENTIAL if rain > 2 else GearRating.RECOMMENDED,
                reason=f"High humidity/rain protection. Rain: {rain} mm, Humidity: {humidity}%",
                isi_standard="IS 2871-1:2009"
            ))
            
            recommended_gear.append(GearItem(
                name="Waterproof Glove Covers",
                rating=GearRating.RECOMMENDED,
                reason="Maintains grip control in wet conditions",
                isi_standard="IS 2871-1:2009"
            ))
            
            if climate_zone in ["himalayan", "western_ghats"]:
                recommended_gear.append(GearItem(
                    name="Anti-Fog Helmet Visor Coating",
                    rating=GearRating.ESSENTIAL,
                    reason="Prevents visor fogging in high humidity regions",
                    isi_standard="IS 4151:2015"
                ))
        
        # Wind-based recommendations
        if wind_speed > 15:
            recommended_gear.append(GearItem(
                name="Windproof Jacket/Pants",
                rating=GearRating.ESSENTIAL,
                reason=f"High wind speed ({wind_speed:.1f} m/s) requires wind protection",
                isi_standard="IS 2871-1:2009"
            ))
            
            if wind_speed > 20:
                recommended_gear.append(GearItem(
                    name="Neck Brace & Spine Protector",
                    rating=GearRating.RECOMMENDED,
                    reason="Dangerous wind conditions - additional stability support recommended",
                    isi_standard="IS 2871-1:2009"
                ))
        
        # Climate zone specific recommendations
        if climate_zone == "himalayan":
            recommended_gear.append(GearItem(
                name="Altitude/High-Altitude Gear",
                rating=GearRating.RECOMMENDED,
                reason="Himalayan region requires specialized altitude adaptation gear",
                isi_standard="Custom climbing standards"
            ))
        elif climate_zone == "desert":
            recommended_gear.append(GearItem(
                name="Dust & Sand-Protection Gear",
                rating=GearRating.RECOMMENDED,
                reason="Desert conditions require dust-proof helmet closure and face covers",
                isi_standard="IS 4151:2015"
            ))
        
        # Reflective gear for safety
        recommended_gear.append(GearItem(
            name="Reflective Vests/Arm Bands",
            rating=GearRating.RECOMMENDED,
            reason="Enhanced visibility for safety, especially in traffic-heavy Indian roads",
            isi_standard="IS 4030:1988"
        ))
        
        # Remove duplicates and sort by rating
        seen = set()
        unique_gear = []
        for item in recommended_gear:
            if item.name not in seen:
                seen.add(item.name)
                unique_gear.append(item)
        
        # Sort: Essential first, then Recommended, then Optional
        rating_order = {GearRating.ESSENTIAL: 0, GearRating.RECOMMENDED: 1, GearRating.OPTIONAL: 2}
        unique_gear.sort(key=lambda x: rating_order.get(x.rating, 3))
        
        # Cache the result
        result_dicts = [item.dict() for item in unique_gear]
        await cache.set(cache_key, result_dicts, self.settings.gear_cache_ttl)
        
        return unique_gear


# Global gear recommender instance
gear_recommender = GearRecommender()
