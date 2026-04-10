#!/bin/bash

# Biker Trip Assistant - Local Development Setup
# This script sets up the development environment without Docker

set -e

echo "🚀 Biker Trip Assistant - Local Setup"
echo "======================================="
echo ""

# Step 1: Create virtual environment
echo "📦 Creating Python virtual environment..."
cd /Users/papatil/Documents/biker-trip-assistant
rm -rf venv
python3 -m venv venv
source venv/bin/activate

# Step 2: Upgrade pip 
echo "🔄 Upgrading pip..."
pip install --quiet --upgrade pip

# Step 3: Install core dependencies one by one
echo "📥 Installing dependencies..."
pip install --quiet fastapi
pip install --quiet uvicorn
pip install --quiet pydantic
pip install --quiet pydantic-settings
pip install --quiet python-dotenv
pip install --quiet requests

echo ""
echo "✅ Installation complete!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Create environment file:"
echo "   cp .env.example .env"
echo "   # Edit .env and add OPENWEATHER_API_KEY=your_key_here"
echo ""
echo "2. Activate virtual environment:"
echo "   source venv/bin/activate"
echo ""
echo "3. Run the API:"
echo "   python -m uvicorn app.main:app --reload"
echo ""
echo "4. Open in browser:"
echo "   http://localhost:8000/docs"
echo ""
echo "📘 Note: Running without Redis - using in-memory cache"
echo "   (Perfect for development!)"
echo ""
