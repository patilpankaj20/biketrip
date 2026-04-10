.PHONY: help install setup dev prod docker-build docker-up docker-down docker-logs test lint format clean docs

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

help:
	@echo "$(BLUE)Biker Trip Assistant - Make Commands$(NC)"
	@echo ""
	@echo "$(GREEN)Setup & Installation:$(NC)"
	@echo "  make install          - Install Python dependencies"
	@echo "  make setup            - Full setup (venv + install)"
	@echo ""
	@echo "$(GREEN)Development:$(NC)"
	@echo "  make dev              - Run FastAPI development server"
	@echo "  make dev-redis        - Start Redis for development"
	@echo "  make dev-all          - Start all services locally"
	@echo ""
	@echo "$(GREEN)Docker:$(NC)"
	@echo "  make docker-build     - Build Docker image"
	@echo "  make docker-up        - Start Docker Compose stack"
	@echo "  make docker-down      - Stop Docker Compose stack"
	@echo "  make docker-logs      - View Docker logs"
	@echo ""
	@echo "$(GREEN)Testing & Quality:$(NC)"
	@echo "  make test             - Run test suite"
	@echo "  make test-cov         - Run tests with coverage"
	@echo "  make lint             - Run linting (flake8)"
	@echo "  make format           - Format code (black, isort)"
	@echo "  make check            - Run all checks"
	@echo ""
	@echo "$(GREEN)Documentation:$(NC)"
	@echo "  make docs             - Generate API documentation"
	@echo ""
	@echo "$(GREEN)Utilities:$(NC)"
	@echo "  make clean            - Clean cache and build files"
	@echo "  make api-test         - Test API endpoints"

# Installation
install:
	@echo "$(BLUE)Installing Python dependencies...$(NC)"
	pip install -q -r requirements.txt
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

setup:
	@echo "$(BLUE)Setting up development environment...$(NC)"
	python -m venv venv
	. venv/bin/activate
	pip install -q -r requirements.txt
	cp .env.example .env
	@echo "$(GREEN)✓ Setup complete. Activate venv with: source venv/bin/activate$(NC)"

# Development
dev:
	@echo "$(BLUE)Starting FastAPI development server...$(NC)"
	python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-redis:
	@echo "$(BLUE)Starting Redis...$(NC)"
	redis-server

dev-all:
	@echo "$(BLUE)Starting all services...$(NC)"
	@echo "$(RED)Note: This will start Redis. In another terminal, run 'make dev'$(NC)"
	make dev-redis

# Docker
docker-build:
	@echo "$(BLUE)Building Docker image...$(NC)"
	docker build -t biker-trip-assistant:latest .
	@echo "$(GREEN)✓ Image built successfully$(NC)"

docker-up:
	@echo "$(BLUE)Starting Docker Compose stack...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)✓ Services started$(NC)"
	@echo "API: http://localhost/docs"
	@echo "Health: http://localhost/api/v1/health/status"

docker-down:
	@echo "$(BLUE)Stopping Docker Compose stack...$(NC)"
	docker-compose down -v
	@echo "$(GREEN)✓ Services stopped$(NC)"

docker-logs:
	docker-compose logs -f app

docker-shell:
	docker-compose exec app /bin/bash

# Testing
test:
	@echo "$(BLUE)Running test suite...$(NC)"
	pytest tests/ -v

test-cov:
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	pytest tests/ -v --cov=app --cov-report=html --cov-report=term
	@echo "$(GREEN)✓ Coverage report generated: htmlcov/index.html$(NC)"

# Code quality
lint:
	@echo "$(BLUE)Running linter...$(NC)"
	flake8 app/ --max-line-length=120 --exclude=__pycache__
	@echo "$(GREEN)✓ Linting complete$(NC)"

format:
	@echo "$(BLUE)Formatting code...$(NC)"
	black app/ tests/ --line-length=120 2>/dev/null || echo "Install black: pip install black"
	isort app/ tests/ 2>/dev/null || echo "Install isort: pip install isort"
	@echo "$(GREEN)✓ Code formatted$(NC)"

check: lint test
	@echo "$(GREEN)✓ All checks passed$(NC)"

# Documentation
docs:
	@echo "API documentation available at:"
	@echo "$(BLUE)http://localhost:8000/docs$(NC)"
	@echo "$(BLUE)http://localhost:8000/redoc$(NC)"

api-test:
	@echo "$(BLUE)Testing API endpoints...$(NC)"
	@echo ""
	@echo "Root endpoint:"
	@curl -s http://localhost:8000 | jq . || echo "API not running. Start with 'make dev' or 'make docker-up'"
	@echo ""
	@echo "Health status:"
	@curl -s http://localhost:8000/api/v1/health/status | jq . 2>/dev/null || echo "Health endpoint not available"

# Utilities
clean:
	@echo "$(BLUE)Cleaning up...$(NC)"
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	rm -rf .pytest_cache/ .coverage htmlcov/ dist/ build/ *.egg-info 2>/dev/null || true
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

requirements-update:
	@echo "$(BLUE)Pinning requirement versions...$(NC)"
	pip freeze > requirements-pinned.txt
	@echo "$(GREEN)✓ Pinned requirements in requirements-pinned.txt$(NC)"

# Database operations (placeholder for future)
db-migrate:
	@echo "$(BLUE)Running database migrations...$(NC)"
	@echo "Not implemented yet - use Alembic when needed"

# Deployment helpers
git-check:
	@echo "$(BLUE)Checking Git status...$(NC)"
	git status

git-commit:
	@echo "$(BLUE)Committing changes...$(NC)"
	git add -A
	git commit -m "Auto-commit from make target"

status:
	@echo "$(BLUE)Service Status:$(NC)"
	@echo ""
	@docker-compose ps 2>/dev/null || echo "Docker Compose not running"
	@echo ""
	@echo "$(BLUE)Redis:$(NC)"
	@redis-cli ping 2>/dev/null | grep -q PONG && echo "$(GREEN)✓ Redis running$(NC)" || echo "$(RED)✗ Redis not available$(NC)"
	@echo ""
	@echo "$(BLUE)API:$(NC)"
	@curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/api/v1/health/live 2>/dev/null | grep -q 200 && echo "$(GREEN)✓ API running$(NC)" || echo "$(RED)✗ API not available$(NC)"

# Quick start
quickstart:
	@echo "$(BLUE)=========================================$(NC)"
	@echo "$(BLUE)Biker Trip Assistant - Quick Start$(NC)"
	@echo "$(BLUE)=========================================$(NC)"
	@echo ""
	@echo "$(GREEN)Step 1: Set up environment$(NC)"
	@echo "  cp .env.example .env"
	@echo "  # Edit .env and add OPENWEATHER_API_KEY"
	@echo ""
	@echo "$(GREEN)Step 2: Start services with Docker$(NC)"
	@echo "  make docker-up"
	@echo ""
	@echo "$(GREEN)Step 3: Access API$(NC)"
	@echo "  Browser: http://localhost/docs"
	@echo "  API: http://localhost/api/v1/health/status"
	@echo ""
	@echo "$(GREEN)Step 4: Test a recommendation$(NC)"
	@echo "  curl http://localhost/api/v1/recommendation/Chennai"
	@echo ""
	@echo "$(BLUE)For more commands, run: make help$(NC)"

.DEFAULT_GOAL := help
