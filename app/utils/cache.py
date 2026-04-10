"""
Redis cache utilities for Biker Trip Assistant
Falls back to in-memory cache for local development
"""
import json
import logging
from typing import Optional, Any
from datetime import datetime, timedelta
from app.config import get_settings

logger = logging.getLogger(__name__)

# Try to import aioredis, but make it optional
try:
    import aioredis
    REDIS_AVAILABLE = True
except (ImportError, TypeError):
    REDIS_AVAILABLE = False
    logger.warning("aioredis not available, using in-memory cache")


class MemoryCache:
    """Simple in-memory cache for local development"""
    
    def __init__(self):
        self.data = {}
        self.expiry = {}
    
    async def connect(self) -> None:
        """Initialize memory cache"""
        logger.info("Using in-memory cache")
    
    async def disconnect(self) -> None:
        """Cleanup"""
        self.data.clear()
        self.expiry.clear()
    
    async def get(self, key: str) -> Optional[dict]:
        """Get value from memory"""
        if key in self.expiry:
            if datetime.now() > self.expiry[key]:
                del self.data[key]
                del self.expiry[key]
                return None
        
        if key in self.data:
            return self.data[key]
        return None
    
    async def set(self, key: str, value: Any, ttl: int) -> bool:
        """Set value in memory with TTL"""
        self.data[key] = value if isinstance(value, dict) else json.loads(json.dumps(value, default=str))
        self.expiry[key] = datetime.now() + timedelta(seconds=ttl)
        return True
    
    async def delete(self, key: str) -> bool:
        """Delete key"""
        if key in self.data:
            del self.data[key]
            del self.expiry[key]
        return True
    
    async def health_check(self) -> bool:
        """Memory cache always healthy"""
        return True


class RedisCache:
    """Redis cache wrapper for async operations"""
    
    def __init__(self):
        self.redis = None
        self.memory_cache = MemoryCache()
        self.settings = get_settings()
        self.use_redis = REDIS_AVAILABLE and self.settings.openweather_api_key
    
    async def connect(self) -> None:
        """Connect to Redis or fall back to memory cache"""
        if not REDIS_AVAILABLE:
            await self.memory_cache.connect()
            return
        
        try:
            redis_url = f"redis://{self.settings.redis_host}:{self.settings.redis_port}/{self.settings.redis_db}"
            if self.settings.redis_password:
                redis_url = f"redis://:{self.settings.redis_password}@{self.settings.redis_host}:{self.settings.redis_port}/{self.settings.redis_db}"
            
            self.redis = await aioredis.from_url(redis_url, encoding="utf8", decode_responses=True)
            await self.redis.ping()
            logger.info("Connected to Redis")
        except Exception as e:
            logger.warning(f"Redis not available ({str(e)}), using in-memory cache")
            self.redis = None
            await self.memory_cache.connect()
    
    async def disconnect(self) -> None:
        """Disconnect from Redis or memory cache"""
        if self.redis:
            await self.redis.close()
            logger.info("Disconnected from Redis")
        else:
            await self.memory_cache.disconnect()
    
    async def get(self, key: str) -> Optional[dict]:
        """Get a JSON value from cache"""
        if self.redis:
            try:
                value = await self.redis.get(key)
                if value:
                    return json.loads(value)
                return None
            except Exception as e:
                logger.error(f"Redis error getting key {key}: {str(e)}")
                return await self.memory_cache.get(key)
        
        return await self.memory_cache.get(key)
    
    async def set(self, key: str, value: Any, ttl: int) -> bool:
        """Set a JSON value in cache with TTL"""
        if self.redis:
            try:
                await self.redis.setex(key, ttl, json.dumps(value))
                logger.debug(f"Redis: Cache set for key {key} with TTL {ttl}s")
                return True
            except Exception as e:
                logger.error(f"Redis error setting key {key}: {str(e)}")
                return await self.memory_cache.set(key, value, ttl)
        
        return await self.memory_cache.set(key, value, ttl)
    
    async def delete(self, key: str) -> bool:
        """Delete a key from cache"""
        if self.redis:
            try:
                await self.redis.delete(key)
                return True
            except Exception as e:
                logger.error(f"Redis error deleting key {key}: {str(e)}")
                return await self.memory_cache.delete(key)
        
        return await self.memory_cache.delete(key)
    
    async def health_check(self) -> bool:
        """Check cache health"""
        if self.redis:
            try:
                await self.redis.ping()
                return True
            except Exception as e:
                logger.warning(f"Redis health check failed: {str(e)}")
                return False
        
        return await self.memory_cache.health_check()


# Global cache instance
cache = RedisCache()
