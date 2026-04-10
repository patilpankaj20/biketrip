"""
Secure proxy router — keeps every third-party API key server-side.

All endpoints enforce:
  • HMAC-SHA256 signed session tokens  (stateless, 6-hour TTL)
  • Per-IP rate limiting via SlowAPI
  • Input validation via Pydantic

External services proxied:
  • Mappls Nearby Search  (fuel stations)
  • OSRM routing          (route polyline)
  • Overpass API          (OSM data — food, fuel fallback)
"""
import hashlib
import hmac
import base64
import time
import secrets
import logging

import httpx
from fastapi import APIRouter, Header, HTTPException, Query, Request
from pydantic import BaseModel, Field, field_validator

from app.config import get_settings
from app.utils.rate_limiter import limiter

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["proxy"])

SESSION_TTL = 6 * 3600  # seconds


# ── HMAC session-token helpers ────────────────────────────────────────────────

def _issue_token(secret: str) -> str:
    """Return a base64url-encoded HMAC-signed session token."""
    nonce = secrets.token_hex(16)
    ts = str(int(time.time()))
    sig = hmac.new(
        secret.encode(),
        msg=f"{nonce}:{ts}".encode(),
        digestmod=hashlib.sha256,
    ).hexdigest()
    raw = f"{nonce}:{ts}:{sig}"
    return base64.urlsafe_b64encode(raw.encode()).decode()


def _verify_token(token: str, secret: str) -> bool:
    """Validate HMAC signature and expiry. Returns False on any error."""
    try:
        raw = base64.urlsafe_b64decode(token.encode()).decode()
        nonce, ts_str, sig = raw.split(":", 2)
        ts = int(ts_str)
        if abs(time.time() - ts) > SESSION_TTL:
            return False
        expected = hmac.new(
            secret.encode(),
            msg=f"{nonce}:{ts_str}".encode(),
            digestmod=hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, sig)
    except Exception:
        return False


def _require_session(token: str | None) -> None:
    if not token:
        raise HTTPException(status_code=401, detail="X-Session-Token header missing")
    settings = get_settings()
    if not _verify_token(token, settings.session_secret):
        raise HTTPException(status_code=401, detail="Invalid or expired session token")


# ── /session/token ────────────────────────────────────────────────────────────

@router.get("/session/token")
@limiter.limit("10/minute")
async def get_session_token(request: Request):
    """Issue a short-lived HMAC-signed session token (no prior auth required)."""
    settings = get_settings()
    if not settings.session_secret:
        raise HTTPException(status_code=503, detail="Session signing not configured on server")
    token = _issue_token(settings.session_secret)
    return {"token": token, "ttl_seconds": SESSION_TTL}


# ── /fuel-near  (Mappls proxy) ─────────────────────────────────────────────────

@router.get("/fuel-near")
@limiter.limit("60/minute")
async def fuel_near(
    request: Request,
    lat: float = Query(..., ge=-90.0, le=90.0),
    lon: float = Query(..., ge=-180.0, le=180.0),
    radius: int = Query(12000, ge=1000, le=50000),
    x_session_token: str | None = Header(default=None),
):
    """Proxy Mappls nearby fuel search — Mappls API key never leaves the server."""
    _require_session(x_session_token)
    settings = get_settings()
    if not settings.mappls_rest_key:
        raise HTTPException(status_code=503, detail="Mappls API not configured on server")

    url = (
        f"https://apis.mappls.com/advancedmaps/v1/{settings.mappls_rest_key}"
        f"/nearby_search/?keywords=petrolpump&refLocation={lat},{lon}"
        f"&radius={radius}&richData=true&sortBy=dist&page=1&region=IND"
    )
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url)
        if not resp.is_success:
            logger.warning("Mappls returned %s for lat=%s lon=%s", resp.status_code, lat, lon)
            raise HTTPException(status_code=502, detail="Mappls API returned an error")
        return resp.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Mappls API timed out")


# ── /osrm-route  (OSRM proxy) ─────────────────────────────────────────────────

class OSRMRouteRequest(BaseModel):
    from_lon: float = Field(..., ge=-180.0, le=180.0)
    from_lat: float = Field(..., ge=-90.0, le=90.0)
    to_lon: float = Field(..., ge=-180.0, le=180.0)
    to_lat: float = Field(..., ge=-90.0, le=90.0)

    @field_validator("from_lat", "to_lat")
    @classmethod
    def lat_in_india(cls, v: float) -> float:
        if not (5.5 <= v <= 38.0):
            raise ValueError("Latitude must be within India bounds (5.5 – 38°N)")
        return v

    @field_validator("from_lon", "to_lon")
    @classmethod
    def lon_in_india(cls, v: float) -> float:
        if not (67.0 <= v <= 98.0):
            raise ValueError("Longitude must be within India bounds (67 – 98°E)")
        return v


@router.post("/osrm-route")
@limiter.limit("20/minute")
async def osrm_route(
    request: Request,
    body: OSRMRouteRequest,
    x_session_token: str | None = Header(default=None),
):
    """Proxy OSRM route request with coordinate validation (India-only)."""
    _require_session(x_session_token)
    url = (
        f"https://router.project-osrm.org/route/v1/driving/"
        f"{body.from_lon},{body.from_lat};{body.to_lon},{body.to_lat}"
        f"?overview=full&geometries=geojson&steps=false"
    )
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url)
        if not resp.is_success:
            raise HTTPException(status_code=502, detail="OSRM routing service error")
        return resp.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="OSRM routing timed out")


# ── /overpass  (Overpass OSM proxy) ───────────────────────────────────────────

class OverpassRequest(BaseModel):
    query: str = Field(..., min_length=10, max_length=8000)

    @field_validator("query")
    @classmethod
    def validate_overpass_query(cls, v: str) -> str:
        stripped = v.lstrip()
        if not (stripped.startswith("[out:json]") or stripped.startswith("[out:xml]")):
            raise ValueError("Overpass query must start with [out:json] or [out:xml]")
        return v


@router.post("/overpass")
@limiter.limit("20/minute")
async def overpass_proxy(
    request: Request,
    body: OverpassRequest,
    x_session_token: str | None = Header(default=None),
):
    """Proxy Overpass OSM query — adds session token requirement and rate limiting."""
    _require_session(x_session_token)
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://overpass-api.de/api/interpreter",
                content=body.query.encode(),
                headers={"Content-Type": "text/plain;charset=UTF-8"},
            )
        if not resp.is_success:
            raise HTTPException(status_code=502, detail="Overpass API returned an error")
        return resp.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Overpass API timed out")
