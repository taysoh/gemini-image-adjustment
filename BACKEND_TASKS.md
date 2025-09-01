# BACKEND_TASKS.md

> FastAPI backend. No local image storage; all images handled in RAM and sent to OpenRouter directly.

## 0. Project Setup
- [ ] Create repo structure: `app/` (`main.py`, `config.py`, `deps.py`, `routers/`, `models/`, `schemas/`, `services/`, `tests/`)
- [ ] Add `pyproject.toml` with deps: `fastapi`, `uvicorn[standard]`, `pydantic-settings`, `sqlalchemy`, `alembic`, `passlib[bcrypt]` or `argon2-cffi`, `python-jose` or `pyjwt`, `redis`, `httpx`, `pillow`
- [ ] Pre-commit: `ruff`, `black`, `mypy`
- [ ] Dockerfile + `docker-compose.yml` (api, postgres, redis)
- [ ] `.env.example` with keys (see plan)

## 1. Config & App Init
- [ ] `Settings` via `pydantic-settings`
- [ ] CORS from `ALLOWED_ORIGINS`
- [ ] Request ID middleware & logging (JSON)
- [ ] Rate limiter middleware (Redis; fallback in-memory)

## 2. Database & Migrations
- [ ] SQLAlchemy models:
  - [ ] `User`
  - [ ] `Job`
  - [ ] `Audit`
- [ ] Alembic migrations for initial schema
- [ ] DB session dependency

## 3. Auth
- [ ] Password hashing (bcrypt or argon2)
- [ ] JWT issue/verify helpers (`ACCESS_TOKEN_TTL_MIN`, `JWT_SECRET`, `JWT_ALG`)
- [ ] Endpoints:
  - [ ] `POST /auth/register`
  - [ ] `POST /auth/login`
  - [ ] `POST /auth/forgot`
  - [ ] `POST /auth/reset`
  - [ ] `POST /auth/change-password`
  - [ ] `GET /profile/me`
  - [ ] `PATCH /profile/me`
- [ ] Email SMTP helpers (minimal templates) — can be skipped in MVP

## 4. Anonymous Quota & Rate Limit
- [ ] On first request, ensure `anon_id` cookie (UUIDv4, httpOnly, SameSite=Lax)
- [ ] Redis counter `anon:{id}:count`
- [ ] Enforce `FREE_ADJUSTMENTS_PER_ANON`; 403 if exceeded
- [ ] Per-IP/min rate limit; 429 if exceeded

## 5. Image Validation (RAM-only)
- [ ] Accept `multipart/form-data` with fields: `image` (file), `instructions` (string)
- [ ] Check `content_type` ∈ `ALLOWED_IMAGE_MIME`
- [ ] Check size ≤ `MAX_IMAGE_MB`
- [ ] Magic sniff + Pillow `.verify()` to assert valid image
- [ ] Reject non-image (422) with message "Corrupted or non-image file"

## 6. OpenRouter Client
- [ ] Initialize OpenAI-compatible client with `base_url=https://openrouter.ai/api/v1` and `OPENROUTER_API_KEY`
- [ ] Shared headers: `HTTP-Referer`, `X-Title` (optional)
- [ ] **Classifier** wrapper:
  - [ ] Build strict `json_schema` for `{match:boolean, reason:string, ops:string[]}`
  - [ ] Send `messages=[system,user]`, `response_format=json_schema`
  - [ ] Parse JSON; on failure, return 502 with diagnostic
- [ ] **Image** wrapper:
  - [ ] Convert incoming bytes to `data:<mime>;base64,<...>`
  - [ ] Send `messages=[ {text}, {image_url: {url:dataURL}} ]`, `modalities=["image","text"]`
  - [ ] Extract `choices[0].message.images[0].image_url.url` (base64 data URL)

## 7. Routes
- [ ] `POST /images/adjust`
  - [ ] Validate image
  - [ ] Classify instructions
  - [ ] Enforce quota & rate limit
  - [ ] If match: call image model
  - [ ] Create `Job` (status transitions) — optional in MVP
  - [ ] Return `{resultDataUrl}`
- [ ] `GET /quota` — returns remaining for anon (optional)
- [ ] `GET /health`, `GET /version`

## 8. Security & Safety
- [ ] Prompt guards (disallow categories)
- [ ] Avoid logging raw image bytes; log sizes/metadata only
- [ ] Ensure all error responses are JSON with stable shape
- [ ] Strict timeouts + retry w/backoff for OpenRouter calls

## 9. Observability
- [ ] Structured logs with request_id
- [ ] Basic counters: total uploads, classified false, success, fail
- [ ] Error aggregation (e.g., Sentry) — optional

## 10. Tests
- [ ] Unit: config, auth, image validator (good/bad cases), classifier wrapper (mock), image wrapper (stub)
- [ ] Integration: upload → classify → image → JSON response
- [ ] Rate limit & quota tests
- [ ] CI workflow (lint, typecheck, tests)

## 11. Run & Deploy
- [ ] `make dev` (hot reload), `make test`, `make lint`
- [ ] Gunicorn/Uvicorn workers config for prod
- [ ] Container healthchecks & readiness
