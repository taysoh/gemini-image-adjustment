# AI Photo Adjuster

A sophisticated web application that leverages artificial intelligence to transform and edit images through natural language instructions. Users can simply describe what they want to change in their images using plain English, and the AI will perform the adjustments automatically.

## 🎯 What This Project Does

This application bridges the gap between complex photo editing software and everyday users by providing an intuitive, conversational interface for image manipulation. Instead of learning complicated tools and techniques, users can simply tell the AI what they want: "make the sky more blue", "remove the person in the background", "add a vintage filter", or "brighten the dark areas" - and watch as their images are transformed according to their instructions.

### Key Capabilities:
- **Natural Language Processing**: Understands complex image editing requests in plain English
- **AI-Powered Image Generation**: Uses Google Gemini's advanced vision models to modify images
- **Smart Request Validation**: Employs DeepSeek AI to validate and filter appropriate image editing requests
- **Real-time Processing**: Provides instant feedback and processes images without server-side storage
- **Quota Management**: Offers free usage for anonymous users with optional registration for unlimited access

Built with a modern tech stack including FastAPI (Python) for the backend and Next.js (React) for the frontend, leveraging OpenRouter's API to access multiple AI models through a single interface.

## Features

- 🖼️ Upload and adjust images with natural language instructions
- 🤖 AI-powered image processing using Google Gemini and DeepSeek models
- 🔒 User authentication and registration
- 📊 Free usage quota for anonymous users
- ⚡ Rate limiting and usage tracking
- 🚀 No local image storage - all processing in memory
- 📱 Responsive web interface

## Tech Stack

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy + PostgreSQL
- Redis (rate limiting & quota)
- JWT authentication
- OpenRouter API integration

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React Query
- React Dropzone

## Prerequisites

- Docker and Docker Compose
- OpenRouter API key (get it from [OpenRouter](https://openrouter.ai))
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

## Quick Start

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-photo-adjuster
```

2. Set up environment variables:
```bash
# Copy the example env file
cp backend/.env.example backend/.env

# Edit backend/.env and add your OpenRouter API key
# OPENROUTER_API_KEY=your-api-key-here
```

3. Start the application with Docker:
```bash
# Start all services (backend, database, redis, and both frontends)
docker-compose up

# Or start specific services:
docker-compose up backend frontend    # Original setup
docker-compose up backend frontend_v2 # With enhanced UI
```

The application will be available at:
- Frontend V1 (Original): http://localhost:3000
- Frontend V2 (Enhanced): http://localhost:3001
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Development Setup

### Backend Development

1. Install Poetry:
```bash
pip install poetry
```

2. Install dependencies:
```bash
cd backend
poetry install
```

3. Run migrations:
```bash
poetry run alembic upgrade head
```

4. Start the development server:
```bash
poetry run uvicorn app.main:app --reload
```

### Frontend Development

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm run dev
```

### Frontend V2 (Alternative UI)

A modernized version of the frontend with enhanced UI/UX is available as `frontend_v2`. This version features:

- 🎨 **Modern Design**: Cleaner, more intuitive interface with improved visual hierarchy
- ⚡ **Enhanced Performance**: Optimized bundle size and faster load times
- 📱 **Better Mobile Experience**: Fully responsive design with mobile-first approach
- 🔧 **Latest Dependencies**: Built with Next.js 15 and React 19
- 🎯 **Improved User Flow**: Streamlined image upload and adjustment process

#### Running Frontend V2:

1. **With Docker** (Recommended):
```bash
# The frontend_v2 is already configured in docker-compose.yml
docker-compose up frontend_v2

# Access at http://localhost:3001
```

2. **For Development**:
```bash
cd frontend_v2
npm install
npm run dev

# Runs on http://localhost:3001
```

3. **Building for Production**:
```bash
cd frontend_v2
npm run build
npm start
```

#### Frontend V2 Features:
- Drag-and-drop image upload with preview
- Real-time adjustment status and progress
- Enhanced error handling and user feedback
- Quota display for anonymous users
- Responsive design for all screen sizes
- Dark mode support (coming soon)

#### Switching Between Frontends:
Both frontends can run simultaneously:
- **Frontend V1**: http://localhost:3000 (original)
- **Frontend V2**: http://localhost:3001 (enhanced)

Both versions connect to the same backend API and offer the same core functionality, with V2 providing an improved user experience.

## Available Commands

```bash
make help         # Show all available commands
make dev          # Start all services in development mode
make backend      # Start backend only
make frontend     # Start frontend only
make db           # Start database services only
make stop         # Stop all services
make clean        # Stop and remove all containers/volumes
make logs         # View logs from all services
make migrate      # Run database migrations
make test         # Run tests
make lint         # Run linting
```

## API Endpoints

### Image Processing
- `POST /images/adjust` - Upload and adjust an image
- `GET /images/quota` - Get remaining quota for anonymous users

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/change-password` - Change password
- `POST /auth/forgot` - Request password reset
- `POST /auth/reset` - Reset password with token

### Profile
- `GET /profile/me` - Get current user profile
- `PATCH /profile/me` - Update user profile

### Health
- `GET /health` - Health check
- `GET /version` - API version

## Configuration

Key environment variables:

- `OPENROUTER_API_KEY` - Your OpenRouter API key (required)
- `FREE_ADJUSTMENTS_PER_ANON` - Number of free adjustments for anonymous users (default: 5)
- `RATE_LIMIT_PER_IP_PER_MIN` - Rate limit per IP per minute (default: 10)
- `MAX_IMAGE_MB` - Maximum image size in MB (default: 10)
- `JWT_SECRET` - JWT secret key for authentication
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string

## AI Models

The application leverages two AI models through OpenRouter's unified API:

### 1. **DeepSeek R1 (Free Tier)**
- **Purpose**: Request validation and classification
- **Role**: Ensures user requests are appropriate image editing instructions
- **Model**: `deepseek/deepseek-r1:free`
- **Features**: Fast response time, excellent at understanding context and intent

### 2. **Google Gemini 2.5 Flash (Free Tier)**
- **Purpose**: Actual image processing and generation
- **Role**: Interprets natural language instructions and applies them to images
- **Model**: `google/gemini-2.5-flash-image-preview:free`
- **Features**: Advanced vision capabilities, understands complex image editing requests

Both models are accessed through OpenRouter's free tier, making the application cost-effective while maintaining high-quality AI capabilities.

## Architecture

The application follows a clean architecture pattern:

```
backend/
├── app/
│   ├── routers/      # API endpoints
│   ├── models/       # Database models
│   ├── schemas/      # Pydantic schemas
│   ├── services/     # Business logic
│   ├── config.py     # Configuration
│   ├── deps.py       # Dependencies
│   └── main.py       # Application entry point

frontend/
├── app/              # Next.js app directory
├── components/       # React components
├── lib/              # Utilities and API client
└── public/           # Static assets
```

## Security

- Images are never stored on disk - all processing happens in memory
- JWT-based authentication with secure token storage
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS protection
- Secure password hashing with bcrypt

## License

MIT