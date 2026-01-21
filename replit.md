# MindFocus - ADHD Productivity App

## Overview

MindFocus is a productivity application designed to help users with ADHD manage their daily tasks and focus. The app includes three core features:

1. **ADHD Assessment Quiz** - A 20-question self-assessment based on standard ADHD screening questions
2. **Task Manager** - AI-powered task management with practical advice for each task
3. **Pomodoro Timer** - Focus timer with session tracking per task

The application uses a React frontend with Express backend, PostgreSQL database, and OpenAI integration for generating actionable task advice.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **Styling**: Tailwind CSS with shadcn/ui components
- **Animations**: Framer Motion for transitions, canvas-confetti for celebrations
- **Build Tool**: Vite with hot module replacement

The frontend follows a pages/components structure:
- Pages: Home (quiz), Tasks, Pomodoro
- Reusable components in `client/src/components/`
- Custom hooks in `client/src/hooks/` for data fetching

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod validation
- **Storage Layer**: Abstracted through `IStorage` interface in `server/storage.ts`

The backend uses a shared schema approach where database tables and API types are defined in `shared/schema.ts` and consumed by both frontend and backend.

### Database Schema
Two main tables:
- `tasks` - Stores user tasks with AI advice and pomodoro session counts
- `quiz_submissions` - Stores quiz answers, scores, and AI-generated advice

Additional tables for chat functionality (conversations, messages) exist in `shared/models/chat.ts`.

### AI Integration
- Uses OpenAI API through Replit AI Integrations
- Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- Primary use: Generating practical, actionable advice for tasks users are struggling with
- Model: GPT-4o

### API Structure
Routes are defined declaratively in `shared/routes.ts` with:
- Path definitions
- HTTP methods
- Input/output Zod schemas
- Used by both server (validation) and client (type-safe fetching)

Key endpoints:
- `GET/POST/PUT/DELETE /api/tasks` - Task CRUD operations
- `POST /api/quiz` - Submit quiz answers

## External Dependencies

### Database
- **PostgreSQL** - Primary database via `DATABASE_URL` environment variable
- **Drizzle ORM** - Type-safe database queries and migrations
- **connect-pg-simple** - Session storage (available but not actively used)

### AI Services
- **OpenAI API** - Accessed through Replit AI Integrations proxy
- Used for generating task advice and quiz recommendations

### UI Components
- **shadcn/ui** - Component library built on Radix UI primitives
- **Radix UI** - Accessible, unstyled component primitives
- **Lucide React** - Icon library

### Audio/Voice (Available Integrations)
The `replit_integrations/audio` folder contains utilities for:
- Voice recording and playback
- Speech-to-text and text-to-speech
- WebM to WAV audio conversion

These are available but not currently integrated into the main application flow.

### Build & Development
- **Vite** - Frontend bundling with HMR
- **esbuild** - Server bundling for production
- **tsx** - TypeScript execution for development