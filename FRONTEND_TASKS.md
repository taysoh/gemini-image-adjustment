# FRONTEND_TASKS.md

> Next.js (TypeScript) + Tailwind. Upload form sends multipart directly to FastAPI. Displays returned **base64 data URL** image; no local file persistence.

## 0. Project Setup
- [ ] Create Next.js app (App Router), TypeScript enabled
- [ ] Add TailwindCSS
- [ ] Optionally add shadcn/ui (Button, Card, Input, Textarea, Badge)
- [ ] Install `@tanstack/react-query` for API state
- [ ] Env config for `NEXT_PUBLIC_API_URL`

## 1. Global UI & Layout
- [ ] App layout with header/footer, theme
- [ ] Toast system for errors/success (e.g., `sonner` or custom)
- [ ] Responsive container; drag & drop area for image

## 2. Pages
- `/` (Home)
  - [ ] Drag & drop or file picker for image
  - [ ] Textarea for instructions
  - [ ] Submit button (disabled while pending)
  - [ ] Preview of uploaded file (client-only)
  - [ ] On success: show **result image** (base64 data URL) in a card
  - [ ] “Download PNG” button (Blob from data URL)
  - [ ] Quota badge (uses `/quota` or value from response headers if available)
- `/login`
- `/register`
- `/forgot`
- `/reset` (token-based)
- `/profile`
- `/history` (optional: job metadata list for logged-in users)

## 3. Components
- [ ] `UploadDropzone` (accept only image MIME; client-side size check)
- [ ] `InstructionField` (textarea with examples/autocomplete)
- [ ] `QuotaBadge` (remaining N for anon)
- [ ] `ResultCard` (image preview + download)
- [ ] `AuthForm` (shared for login/register)
- [ ] `PasswordFields` (with show/hide)
- [ ] `Protected` wrapper (for auth-only routes)

## 4. Hooks & API Client
- [ ] `useAdjustImage()`:
  - [ ] Builds `FormData` with `image` and `instructions`
  - [ ] `POST {API}/images/adjust`
  - [ ] Handles 422 (not an edit), 403 (quota), 429 (rate limit), 500 (retry)
  - [ ] Returns `{resultDataUrl}`
- [ ] `useQuota()` → GET `/quota` (optional)
- [ ] `useAuth()` (login/register/logout, JWT storage in memory; backend sets httpOnly cookies for session if used)

## 5. UX Details
- [ ] Drag & drop highlights on hover
- [ ] Show file name, size, MIME pre-submit
- [ ] Disabled submit if file missing or instructions empty
- [ ] Loading/progress indicators
- [ ] Clear error copy: 
  - 422: “Your text doesn’t look like an image edit request: {reason}”
  - 403: “You’ve used all free edits. Create an account to continue.”
  - 429: “Too many requests. Please wait a moment.”
- [ ] Accessibility: labels, aria-live for toasts, keyboard support

## 6. Security
- [ ] Only allow image MIME client-side
- [ ] Don’t store tokens in localStorage if using httpOnly cookies
- [ ] Use `rel="noopener noreferrer"` for any external links

## 7. Testing
- [ ] Unit: components render, validation logic
- [ ] Integration: `useAdjustImage` mock API
- [ ] E2E: happy path upload → result via Playwright

## 8. Build & Deploy
- [ ] Production build optimizations
- [ ] ENV wiring for API URL per environment
- [ ] Health check page (simple)
