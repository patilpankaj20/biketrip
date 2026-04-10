#!/bin/bash
# Biker Trip Assistant - Example API Usage
# This script contains curl examples for all API endpoints

# Set your API base URL
API_BASE="http://localhost:8000"

echo "========================================="
echo "Biker Trip Assistant - API Usage Examples"
echo "========================================="

# 1. Health Endpoints
echo ""
echo "1. HEALTH & MONITORING ENDPOINTS"
echo "================================"

echo ""
echo "Get health status:"
curl -X GET "$API_BASE/api/v1/health/status" | jq .

echo ""
echo "Get liveness probe:"
curl -X GET "$API_BASE/api/v1/health/live" | jq .

echo ""
echo "Get readiness probe:"
curl -X GET "$API_BASE/api/v1/health/ready" | jq .

echo ""
echo "Get metrics:"
curl -X GET "$API_BASE/api/v1/health/metrics" | jq .

# 2. Weather API
echo ""
echo "2. WEATHER API"
echo "=============="

echo ""
echo "Get weather for Chennai (tropical, high heat):"
curl -X GET "$API_BASE/api/v1/weather/Chennai" | jq .

echo ""
echo "Get weather for Manali (Himalayan, cold):"
curl -X GET "$API_BASE/api/v1/weather/Manali" | jq .

echo ""
echo "Get weather for Spiti (high altitude, extreme cold):"
curl -X GET "$API_BASE/api/v1/weather/Spiti" | jq .

echo ""
echo "Get weather for Delhi (subtropical, dust storms):"
curl -X GET "$API_BASE/api/v1/weather/Delhi" | jq .

echo ""
echo "Get weather for Goa (Western Ghats, monsoon):"
curl -X GET "$API_BASE/api/v1/weather/Goa" | jq .

# 3. BCI Calculation
echo ""
echo "3. BIKER COMFORT INDEX (BCI) CALCULATION"
echo "========================================"

echo ""
echo "BCI for hot, humid conditions (Chennai-like):"
curl -X GET "$API_BASE/api/v1/bci?temperature=35&humidity=80&wind_speed=5&rain=0" | jq .

echo ""
echo "BCI for cold, windy conditions (Himalayan):"
curl -X GET "$API_BASE/api/v1/bci?temperature=5&humidity=50&wind_speed=15&rain=0" | jq .

echo ""
echo "BCI for moderate, comfortable conditions:"
curl -X GET "$API_BASE/api/v1/bci?temperature=22&humidity=55&wind_speed=8&rain=0" | jq .

echo ""
echo "BCI for rainy conditions (monsoon):"
curl -X GET "$API_BASE/api/v1/bci?temperature=25&humidity=85&wind_speed=10&rain=5" | jq .

echo ""
echo "BCI for extreme hot, dry conditions (desert):"
curl -X GET "$API_BASE/api/v1/bci?temperature=45&humidity=15&wind_speed=20&rain=0" | jq .

# 4. Gear Recommendations by City
echo ""
echo "4. GEAR RECOMMENDATIONS BY CITY"
echo "==============================="

echo ""
echo "Get gear recommendation for Chennai (tropical):"
curl -X POST "$API_BASE/api/v1/recommendation/Chennai" -H "Content-Type: application/json" | jq .

echo ""
echo "Get gear recommendation for Manali (Himalayan):"
curl -X POST "$API_BASE/api/v1/recommendation/Manali" -H "Content-Type: application/json" | jq .

echo ""
echo "Get gear recommendation for Shimla (high altitude, cold):"
curl -X POST "$API_BASE/api/v1/recommendation/Shimla" -H "Content-Type: application/json" | jq .

echo ""
echo "Get gear recommendation for Goa (Western Ghats):"
curl -X POST "$API_BASE/api/v1/recommendation/Goa" -H "Content-Type: application/json" | jq .

echo ""
echo "Get gear recommendation for Jaipur (desert, extreme heat):"
curl -X POST "$API_BASE/api/v1/recommendation/Jaipur" -H "Content-Type: application/json" | jq .

# 5. Gear Recommendations by Custom Coordinates
echo ""
echo "5. GEAR RECOMMENDATIONS BY CUSTOM COORDINATES"
echo "============================================="

echo ""
echo "Get gear recommendation for custom coordinates (Western Ghats region):"
curl -X GET "$API_BASE/api/v1/gear-recommendation?latitude=15.5&longitude=74.5&location_name=Western+Ghats" | jq .

echo ""
echo "Get gear recommendation for custom coordinates (coastal area):"
curl -X GET "$API_BASE/api/v1/gear-recommendation?latitude=13.5&longitude=79.8&location_name=Chennai+Outskirts" | jq .

# 6. Using Different Response Codes
echo ""
echo "6. ERROR HANDLING EXAMPLES"
echo "=========================="

echo ""
echo "Invalid city name (404):"
curl -X GET "$API_BASE/api/v1/weather/InvalidCity" | jq .

echo ""
echo "Invalid humidity value (422 - Validation Error):"
curl -X GET "$API_BASE/api/v1/bci?temperature=30&humidity=150&wind_speed=5&rain=0" | jq .

echo ""
echo "========================================="
echo "API Usage Examples Complete"
echo "========================================="
echo ""
echo "Note: These examples require:"
echo "1. API running at http://localhost:8000"
echo "2. OpenWeatherMap API key configured"
echo "3. Redis running (for caching)"
echo "4. jq installed (for JSON formatting)"
echo ""
echo "For production, use:"
echo "- HTTPS (https://...)"
echo "- Authentication tokens"
echo "- Proper rate limiting"
