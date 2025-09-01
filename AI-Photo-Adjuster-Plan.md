# AI Photo Adjuster – Project Plan (No Local Storage)

> FastAPI backend + modern React/Next.js frontend. Anonymous users get **N** free adjustments (from env).  
> Images are **never stored locally** — uploaded once, validated in‑memory, and sent **directly to OpenRouter** as a base64 `data:` URL.  
> Instructions are first classified (JSON), then the image model is invoked if classification matches.

---

## 1) Scope

- Allow **non‑registered users** to perform up to **N** image adjustments.
- Full auth suite for registered users: register, login, change password, forgot/reset password, profile.
- Main flow: upload image → write instructions → classify → if valid → adjust → return image.
- No local disk storage of images (validation in memory only).

## 2) Tech Stack

- **Backend:** Python 3.11+, FastAPI, Uvicorn/Gunicorn, Pydantic v2, SQLAlchemy + Alembic, Redis (rate limit & quota), Auth via JWT, Pillow for image validation.
- **AI:** OpenRouter (OpenAI-compatible API).  
  - Classifier model (JSON only): `deepseek/deepseek-r1-0528:free`
  - Image model (multimodal, returns image): `google/gemini-2.5-flash-image-preview:free`
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui (optional) + React Query (TanStack) for API state.

## 3) High-Level Flow

```mermaid
flowchart LR
  U[User] -->|Upload image + instructions| API[(FastAPI)]
  API -->|validate image in RAM| V[Validator]
  API -->|classify text (JSON)| C[OpenRouter: Classifier]
  C -->|match=false| E[422 Response with reason]
  C -->|match=true| Q[Quota & Rate Limit]
  Q -->|exceeded| F[403 Quota exceeded]
  Q -->|ok| IMG[OpenRouter: Image Model]
  IMG -->|base64 data URL| API
  API -->|JSON {resultDataUrl}| FE[Frontend shows image + download]
```

## 4) Environment & Config

- `OPENROUTER_API_KEY`
- `OPENROUTER_REFERER` (optional), `OPENROUTER_TITLE` (optional)
- `FREE_ADJUSTMENTS_PER_ANON` (N)
- `JWT_SECRET`, `JWT_ALG=HS256`, `ACCESS_TOKEN_TTL_MIN=60`
- `ALLOWED_ORIGINS` (CORS)
- `RATE_LIMIT_PER_IP_PER_MIN`
- `ALLOWED_IMAGE_MIME=image/png,image/jpeg,image/webp,image/gif`
- `MAX_IMAGE_MB=10`
- `FREE_CLASSIFIER_MODEL=deepseek/deepseek-r1-0528:free`
- `IMAGE_EDIT_MODEL=google/gemini-2.5-flash-image-preview:free`

> Provide `.env.example` with sane defaults (empty secrets).

## 5) API Surface (MVP)

- `POST /images/adjust` — multipart form: `image` (file), `instructions` (string)  
  - Validates image (type/size/magic) **in memory**.  
  - Calls **classifier** with structured outputs (`response_format json_schema`) → `{match, reason, ops}`.  
  - If `match==false` → 422 JSON with `reason`.  
  - Enforces anon quota (cookie-based `anon_id`) & IP rate limit.  
  - If allowed → calls **image model** with `messages:[{text,incoming image (data URL)}]`, `modalities:["image","text"]`.  
  - Returns `{resultDataUrl}` (base64 PNG in `data:` URL).

- Auth:
  - `POST /auth/register`, `POST /auth/login`
  - `POST /auth/forgot`, `POST /auth/reset`
  - `POST /auth/change-password`
  - `GET /profile/me`, `PATCH /profile/me`

- Optional:
  - `GET /quota` → `{remaining}` for anon feedback
  - `GET /health`, `GET /version`

## 6) Data Model (No Image Storage)

**Tables** (SQLAlchemy/Alembic):

- `users(id, email, pw_hash, created_at, updated_at, email_verified_at, is_active)`
- `jobs(id, user_id NULL, anon_id NULL, status ENUM[queued,running,done,error], classifier_json JSONB, model_used TEXT, created_at, finished_at, error_msg NULL)`
- `audits(id, subject_type, subject_id, action, payload_json, created_at)`

**Redis keys**:
- `anon:{anon_id}:count` — used adjustments count
- `rate:{ip}:minute` — per-IP rate limiter

## 7) Validation & Safety

- Reject files exceeding `MAX_IMAGE_MB`.
- Whitelist MIME, plus **magic sniff** + Pillow `.verify()` to ensure it’s truly an image.
- Classifier prompt guards against disallowed content (sexual minors, extreme violence, doxxing, etc.); refuse early.
- Never log image bytes; you may log size, hashes (optional), and model metadata.

## 8) OpenRouter Call Patterns

**Classifier (JSON-only)**  
- `response_format={"type":"json_schema", "json_schema": { name, strict: true, schema: {...} }}`  
- Messages:
  - `system`: “Return **only JSON**. Decide if user text is an **IMAGE ADJUSTMENT** request (crop, resize, rotate, exposure, contrast, sharpen, blur, denoise, background remove/replace, object remove/inpaint, add text, apply filter).”
  - `user`: `<instructions>`

**Image Model**  
- Build `data:<mime>;base64,<...>` from uploaded bytes.  
- Messages content array with `{type:"text"}` and `{type:"image_url", image_url:{url:dataURL}}`.  
- Set `modalities:["image","text"]`.  
- Parse `choices[0].message.images[0].image_url.url` → data URL (base64 PNG).

## 9) Acceptance Criteria

- Anonymous user can adjust **up to N** images without registering; over N returns 403 with CTA to register.
- Every upload is validated as an actual image; corrupted/non-image files → 422.
- Non-image-adjust instructions blocked with classifier JSON and clear `reason`.
- Successful requests return a **base64 data URL** image, immediately viewable and downloadable on FE.
- No image bytes ever stored on server disk.

## 10) Non-Functional

- Rate limit per IP/min (429).
- CORS restricted by `ALLOWED_ORIGINS`.
- Structured JSON logs with request IDs.
- Unit + integration tests. CI with linting/formatting.
- Dockerized services. Dev `docker-compose` (api + redis + db).

## 11) Backlog / Nice-to-Haves

- OAuth login (Google/Apple).
- History view for logged-in users (store only metadata + result thumbnails as tiny base64 if allowed).
- Progress polling via `/jobs/{id}` and background workers (Celery/RQ) if needed.
- Admin dashboard for jobs & metrics.
