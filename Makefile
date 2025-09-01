.PHONY: help
help:
	@echo "Available commands:"
	@echo "  make dev          - Start all services in development mode"
	@echo "  make backend      - Start backend only"
	@echo "  make frontend     - Start frontend only"
	@echo "  make db           - Start database services only"
	@echo "  make stop         - Stop all services"
	@echo "  make clean        - Stop and remove all containers/volumes"
	@echo "  make logs         - View logs from all services"
	@echo "  make migrate      - Run database migrations"
	@echo "  make test         - Run tests"
	@echo "  make lint         - Run linting"

.PHONY: dev
dev:
	docker-compose up

.PHONY: backend
backend:
	cd backend && poetry install && poetry run uvicorn app.main:app --reload

.PHONY: frontend
frontend:
	cd frontend && npm install && npm run dev

.PHONY: db
db:
	docker-compose up postgres redis

.PHONY: stop
stop:
	docker-compose down

.PHONY: clean
clean:
	docker-compose down -v

.PHONY: logs
logs:
	docker-compose logs -f

.PHONY: migrate
migrate:
	cd backend && poetry run alembic upgrade head

.PHONY: test
test:
	cd backend && poetry run pytest
	cd frontend && npm test

.PHONY: lint
lint:
	cd backend && poetry run ruff check . && poetry run black --check . && poetry run mypy .
	cd frontend && npm run lint