# FRONTEND_TASKS_V2.md - Complete API Integration Guide


## Backend API Configuration

### Base URL
- Development: `http://localhost:8000`
- Environment Variable: `NEXT_PUBLIC_API_URL`

### CORS Configuration
- Allowed Origins: `http://localhost:3000`, `http://127.0.0.1:3000`
- Credentials: `true` (cookies enabled)
- All methods and headers allowed

### Authentication
- Type: JWT Bearer Token
- Storage: `localStorage` key: `access_token`
- Header Format: `Authorization: Bearer {token}`
- Token TTL: 60 minutes

## Complete API Endpoints Documentation

### 1. Image Processing

#### POST `/images/adjust`
**Purpose**: Upload and adjust an image with AI
**Content-Type**: `multipart/form-data`
**Authentication**: Optional (anonymous users limited by quota)

**Request Body**:
```typescript
FormData {
  image: File,        // Image file (PNG, JPG, WEBP, GIF)
  instructions: string // Text instructions for modification
}
```

**Constraints**:
- Max file size: 10MB
- Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`, `image/gif`
- Instructions must be valid image modification request

**Response (200 OK)**:
```json
{
  "resultDataUrl": "data:image/png;base64,..." // Base64 encoded result image
}
```

**Error Responses**:
- **422 Unprocessable Entity**: Invalid image or instructions
  ```json
  {
    "detail": "Your text doesn't look like an image edit request: {reason}"
  }
  ```
- **403 Forbidden**: Quota exceeded for anonymous user
  ```json
  {
    "detail": "You've used all free edits. Create an account to continue."
  }
  ```
- **429 Too Many Requests**: Rate limit exceeded
  ```json
  {
    "detail": "Too many requests. Please wait a moment."
  }
  ```

**Cookies Set (for anonymous users)**:
- `anon_id`: UUID4, httpOnly, SameSite=Lax, 30 days expiry

#### GET `/images/quota`
**Purpose**: Get remaining adjustments quota
**Authentication**: Optional

**Response (200 OK)**:
```json
{
  "remaining": 5,  // Number of remaining adjustments (-1 for unlimited)
  "total": 5       // Total quota (-1 for unlimited)
}
```

### 2. Authentication Endpoints

#### POST `/auth/register`
**Purpose**: Create new user account
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "minimum8chars"
}
```

**Response (200 OK)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "created_at": "2025-08-30T12:00:00",
  "email_verified_at": null,
  "is_active": true
}
```

**Error Response (400)**:
```json
{
  "detail": "Email already registered"
}
```

#### POST `/auth/login`
**Purpose**: Authenticate user and get access token
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK)**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error Responses**:
- **401 Unauthorized**: Invalid credentials
  ```json
  {
    "detail": "Invalid email or password"
  }
  ```
- **403 Forbidden**: Account disabled
  ```json
  {
    "detail": "Account is disabled"
  }
  ```

#### POST `/auth/forgot`
**Purpose**: Request password reset email
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK)**:
```json
{
  "message": "If the email exists, a password reset link has been sent"
}
```

#### POST `/auth/reset`
**Purpose**: Reset password with token
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "token": "reset-token-from-email",
  "new_password": "newpassword123"
}
```

**Response (200 OK)**:
```json
{
  "message": "Password reset successful"
}
```

#### POST `/auth/change-password`
**Purpose**: Change password for authenticated user
**Authentication**: Required
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "current_password": "oldpassword",
  "new_password": "newpassword123"
}
```

**Response (200 OK)**:
```json
{
  "message": "Password changed successfully"
}
```

**Error Response (400)**:
```json
{
  "detail": "Current password is incorrect"
}
```

### 3. Profile Endpoints

#### GET `/profile/me`
**Purpose**: Get current user profile
**Authentication**: Required

**Response (200 OK)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "created_at": "2025-08-30T12:00:00",
  "email_verified_at": null,
  "is_active": true
}
```

#### PATCH `/profile/me`
**Purpose**: Update user profile
**Authentication**: Required
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "email": "newemail@example.com"  // Optional
}
```

**Response (200 OK)**:
```json
{
  "id": 1,
  "email": "newemail@example.com",
  "created_at": "2025-08-30T12:00:00",
  "email_verified_at": null,
  "is_active": true
}
```

### 4. Health Check Endpoints

#### GET `/health`
**Purpose**: Check API health status

**Response (200 OK)**:
```json
{
  "status": "healthy"
}
```

#### GET `/version`
**Purpose**: Get API version

**Response (200 OK)**:
```json
{
  "version": "1.0.0"
}
```

## Frontend Implementation Details

### 0. Project Setup
```bash
# Create Next.js app
npx create-next-app@latest frontend --typescript --tailwind --app

# Install dependencies
npm install @tanstack/react-query axios react-dropzone

# Environment file (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 1. Axios Configuration
```typescript
// lib/api.ts
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important for cookies
});

// Add auth token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### 2. React Query Setup
```typescript
// app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          refetchOnWindowFocus: false,
          retry: 1,
        },
      },
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

### 3. Custom Hooks Implementation

#### useAdjustImage Hook
```typescript
// hooks/useAdjustImage.ts
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface AdjustImageParams {
  file: File;
  instructions: string;
}

interface AdjustImageResponse {
  resultDataUrl: string;
}

export function useAdjustImage() {
  return useMutation<AdjustImageResponse, Error, AdjustImageParams>({
    mutationFn: async ({ file, instructions }) => {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('instructions', instructions);
      
      const response = await api.post('/images/adjust', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'An error occurred';
      throw new Error(message);
    },
  });
}
```

#### useQuota Hook
```typescript
// hooks/useQuota.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface QuotaResponse {
  remaining: number;
  total: number;
}

export function useQuota() {
  return useQuery<QuotaResponse>({
    queryKey: ['quota'],
    queryFn: async () => {
      const response = await api.get('/images/quota');
      return response.data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}
```

#### useAuth Hook
```typescript
// hooks/useAuth.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface LoginCredentials {
  email: string;
  password: string;
}

interface User {
  id: number;
  email: string;
  created_at: string;
  email_verified_at: string | null;
  is_active: boolean;
}

export function useAuth() {
  const queryClient = useQueryClient();

  const login = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await api.post('/auth/login', credentials);
      localStorage.setItem('access_token', response.data.access_token);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const register = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await api.post('/auth/register', credentials);
      return response.data;
    },
  });

  const logout = () => {
    localStorage.removeItem('access_token');
    queryClient.clear();
  };

  const user = useQuery<User>({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await api.get('/profile/me');
      return response.data;
    },
    enabled: !!localStorage.getItem('access_token'),
  });

  return { login, register, logout, user };
}
```

### 4. Component Examples

#### UploadDropzone Component
```typescript
// components/UploadDropzone.tsx
'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void;
}

const ACCEPTED_IMAGE_TYPES = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function UploadDropzone({ onFileSelect }: UploadDropzoneProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.file.size > MAX_FILE_SIZE) {
        setError('File size exceeds 10MB limit');
      } else {
        setError('Invalid file type. Please upload an image.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      onFileSelect(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_IMAGE_TYPES,
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
  });

  return (
    <div>
      <div {...getRootProps()} className="dropzone">
        <input {...getInputProps()} />
        {/* Dropzone UI */}
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
}
```

### 5. Error Handling

```typescript
// utils/errorHandler.ts
export function getErrorMessage(error: any): string {
  const status = error.response?.status;
  const detail = error.response?.data?.detail;

  switch (status) {
    case 422:
      return detail || 'Invalid request. Please check your input.';
    case 403:
      return detail || 'Access denied. Please check your permissions.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 401:
      return 'Please log in to continue.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return detail || 'An unexpected error occurred.';
  }
}
```

### 6. Rate Limiting & Quota Management

- Anonymous users: 5 free adjustments (tracked via `anon_id` cookie)
- Rate limit: 10 requests per minute per IP
- Authenticated users: Unlimited adjustments
- Quota refreshes on new anonymous session (clear cookies)

### 7. Security Considerations

1. **Token Storage**: Store JWT in localStorage, not in cookies (backend handles secure session cookies separately)
2. **CORS**: Ensure `withCredentials: true` for cookie-based anonymous tracking
3. **File Validation**: Client-side validation for file type and size
4. **XSS Prevention**: All user input is sanitized by React
5. **External Links**: Add `rel="noopener noreferrer"` to all external links

### 8. Testing Scenarios

#### Unit Tests
```typescript
// __tests__/components/UploadDropzone.test.tsx
- Test file acceptance (valid image types)
- Test file rejection (invalid types, oversized)
- Test preview generation
- Test error message display
```

#### Integration Tests
```typescript
// __tests__/hooks/useAdjustImage.test.tsx
- Test successful image adjustment
- Test 422 error handling (invalid instructions)
- Test 403 error handling (quota exceeded)
- Test 429 error handling (rate limit)
```

#### E2E Tests (Playwright)
```typescript
// e2e/imageAdjustment.spec.ts
test('complete image adjustment flow', async ({ page }) => {
  // 1. Navigate to home
  // 2. Upload image
  // 3. Enter instructions
  // 4. Submit form
  // 5. Wait for result
  // 6. Download result
});
```

### 9. Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000

# .env.production
NEXT_PUBLIC_API_URL=https://api.yourapp.com
```

### 10. Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

## Notes for Frontend V2 Development

1. **State Management**: Consider using Zustand or Redux Toolkit for complex state
2. **Form Validation**: Use react-hook-form with zod for robust form handling
3. **UI Components**: Consider shadcn/ui or Ant Design for consistent UI
4. **Image Preview**: Implement image compression/resize on client before upload
5. **Progress Tracking**: Show upload progress using axios onUploadProgress
6. **Offline Support**: Implement service worker for offline detection
7. **Analytics**: Add tracking for conversion funnel (upload → adjust → download)
8. **Accessibility**: Ensure WCAG 2.1 AA compliance
9. **Performance**: Implement lazy loading for images and code splitting
10. **SEO**: Add proper meta tags and OpenGraph data

## AI Model Information

- **Classifier Model**: `deepseek/deepseek-r1-0528:free`
- **Image Model**: `google/gemini-2.5-flash-image-preview:free`
- **OpenRouter API**: Used for all AI processing
- **No local storage**: Images processed in memory only