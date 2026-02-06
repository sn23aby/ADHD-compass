# ADHD Compass

A productivity app for ADHD users with task management, focus assessment, and Pomodoro timer.

## Features

- **Task Management** - Create tasks with AI-generated productivity advice
- **ADHD Assessment Quiz** - Get personalized focus tips based on your responses
- **Pomodoro Timer** - 25/5 technique with ambient sounds and progress tracking
- **ADHD Coach Chatbot** - Ask questions about ADHD strategies and get personalized advice
  - ADHD-related questions: Detailed, actionable responses
  - Non-ADHD questions: Brief answers (max 3 sentences)
- **Dark Mode** - Eye-friendly interface

## Quick Start

### Prerequisites

- Node.js 20+
- (Optional) Ollama for local AI features

### Installation

```bash
npm install
npm run db:push    # Create SQLite database
npm run dev        # Start dev server on port 3000
```

Visit `http://localhost:3000`

## AI Features (Optional)

The app works without AI, but you can enable productivity advice in two ways:

### Option 1: Ollama (Free, Local)

1. Install Ollama: https://ollama.ai
2. Pull a model:
   ```bash
   ollama pull llama3.2
   ```
3. Set environment variables:
   ```bash
   export AI_PROVIDER=ollama
   export OLLAMA_MODEL=llama3.2
   # Optional: export OLLAMA_BASE_URL=http://localhost:11434/v1
   ```

### Option 2: OpenAI API

```bash
export AI_PROVIDER=openai
export AI_INTEGRATIONS_OPENAI_API_KEY=sk-your-key
export AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
```

## Development Commands

```bash
npm run dev      # Development server (port 3000)
npm run build    # Production build
npm run start    # Run production build
npm run db:push  # Sync database schema
npm run check    # TypeScript type checking
```

## Database

Uses SQLite (file-based) - database stored at `local.db` in project root.

To use a different location:
```bash
export DATABASE_PATH=/path/to/database.db
```

## Architecture

- **Client**: React 18 + Vite + Wouter routing + TanStack Query
- **Server**: Express 5 + TypeScript
- **Database**: SQLite + Drizzle ORM
- **UI**: Radix UI + Tailwind CSS 4
- **AI**: Ollama (local) or OpenAI (cloud)

See [.github/copilot-instructions.md](.github/copilot-instructions.md) for detailed development guide.

## Project Structure

```
client/src/
  components/   - Reusable UI components
  pages/        - Route pages (Home, Tasks, Pomodoro)
  hooks/        - React Query hooks for API
  lib/          - Utilities and query client
server/
  routes.ts     - API endpoints
  storage.ts    - Database operations
  ai.ts         - AI abstraction layer
shared/
  schema.ts     - Database schema (source of truth)
  routes.ts     - API contracts
```

## License

MIT
