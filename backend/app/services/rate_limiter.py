import redis.asyncio as redis
from typing import Optional
from app.config import settings


class RateLimiter:
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
        self.rate_limit = settings.rate_limit_per_ip_per_min
    
    async def check_rate_limit(self, ip: str) -> bool:
        key = f"rate:{ip}:minute"
        
        try:
            current = await self.redis.get(key)
            
            if current is None:
                await self.redis.setex(key, 60, 1)
                return True
            
            count = int(current)
            if count >= self.rate_limit:
                return False
            
            await self.redis.incr(key)
            return True
            
        except redis.RedisError:
            # Fallback to allowing request if Redis is down
            return True
    
    async def check_anon_quota(self, anon_id: str) -> tuple[bool, int]:
        key = f"anon:{anon_id}:count"
        
        try:
            current = await self.redis.get(key)
            
            if current is None:
                remaining = settings.free_adjustments_per_anon
            else:
                used = int(current)
                remaining = max(0, settings.free_adjustments_per_anon - used)
            
            return remaining > 0, remaining
            
        except redis.RedisError:
            # Fallback to allowing request if Redis is down
            return True, settings.free_adjustments_per_anon
    
    async def increment_anon_usage(self, anon_id: str):
        key = f"anon:{anon_id}:count"
        
        try:
            await self.redis.incr(key)
        except redis.RedisError:
            pass