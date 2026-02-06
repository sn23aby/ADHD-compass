# ADHD Compass - AI Coding Instructions

## Architecture Overview

This is a **monorepo full-stack TypeScript application** with Vite + React client and Express server:
- **Client**: React 18 + Wouter routing + TanStack Query + Radix UI + Tailwind CSS 4
- **Server**: Express 5 + Drizzle ORM + PostgreSQL + OpenAI integration
- **Shared**: Type-safe API contracts via `shared/routes.ts` and `shared/schema.ts`

Single HTTP server (port 5000) serves both API routes (`/api/*`) and static client assets in production.

## Critical Path Aliases

Configure imports using these exact aliases (defined in [vite.config.ts](vite.config.ts#L22-L26) and [tsconfig.json](tsconfig.json#L17-L20)):
```typescript
import Component from "@/components/...";  // client/src/
import { api } from "@shared/routes";       // shared/
import type { Task } from "@shared/schema"; // shared/
```

## Database & Schema Workflow

**Schema-first development** using Drizzle ORM:
1. Define tables in [shared/schema.ts](shared/schema.ts) using `pgTable()`
2. Export typed insert schemas with `createInsertSchema()` and omit auto-generated fields
3. Run `npm run db:push` to sync schema to PostgreSQL (no migrations)
4. Storage layer ([server/storage.ts](server/storage.ts)) implements `IStorage` interface using Drizzle queries
5. API routes ([server/routes.ts](server/routes.ts)) use `storage` singleton instance

Example pattern from [shared/schema.ts](shared/schema.ts#L5-L13):
```typescript
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  aiAdvice: text("ai_advice"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true });
```

## Type-Safe API Contracts

**All client-server communication** goes through [shared/routes.ts](shared/routes.ts) API definitions:
- Define routes with method, path, input schema (Zod), and response schemas
- Server routes ([server/routes.ts](server/routes.ts)) parse inputs using `api.*.*.input.parse(req.body)`
- Client hooks ([client/src/hooks/use-tasks.ts](client/src/hooks/use-tasks.ts)) validate responses using `api.*.*.responses[200].parse()`
- Use `buildUrl()` helper for parameterized paths like `/api/tasks/:id`

Pattern:
```typescript
// shared/routes.ts
export const api = {
  tasks: {
    create: {
      method: 'POST',
      path: '/api/tasks',
      input: insertTaskSchema,
      responses: { 201: z.custom<typeof tasks.$inferSelect>() },
    },
  },
};
```

## Client State Management

**TanStack Query** for all server state ([client/src/hooks/use-tasks.ts](client/src/hooks/use-tasks.ts)):
- Use `useTasks()`, `useCreateTask()`, etc. (never direct `fetch` in components)
- Mutations auto-invalidate queries via `onSuccess: () => queryClient.invalidateQueries()`
- Query client configured in [lib/queryClient.ts](client/src/lib/queryClient.ts) with `credentials: "include"` for sessions

UI components use custom hooks from `@/hooks/` directory. Never use TanStack Query directly in page components.

## AI Integration Pattern

OpenAI calls in [server/routes.ts](server/routes.ts#L22-L40) follow this structure:
- Initialize client with env vars: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- Use `gpt-4o` model with system/user message structure
- Keep `max_tokens: 100` for concise advice
- Store AI responses in database fields (e.g., `aiAdvice` column)
- Handle errors gracefully, don't block core functionality

## Development Commands

```bash
npm run dev      # Start dev server (tsx watches server, Vite proxies client)
npm run build    # Production build (esbuild server → dist/index.cjs, Vite client → dist/public)
npm run start    # Run production build
npm run db:push  # Sync Drizzle schema to PostgreSQL (no migration files)
npm run check    # TypeScript type checking
```

**Critical**: Always run `npm run db:push` after modifying [shared/schema.ts](shared/schema.ts).

## Component Conventions

- Use **Radix UI primitives** from `@/components/ui/` (never install other UI libs)
- Wrap Radix with Tailwind styling using `cn()` helper from [lib/utils.ts](client/src/lib/utils.ts)
- Page components live in [pages/](client/src/pages/) and export default
- Shared components in [components/](client/src/components/) with PascalCase names
- Feature-specific components in subdirectories ([Assessment/](client/src/components/Assessment/), [Pomodoro/](client/src/components/Pomodoro/))

## Navigation & Routing

**Wouter** for client-side routing ([App.tsx](client/src/App.tsx#L13-L21)):
- Use `<Route path="/" component={Home} />` pattern
- Navigation via `<Link href="/path">` or `useLocation()` hook
- Desktop nav: [Navigation.tsx](client/src/components/Navigation.tsx), mobile: `MobileNav`

## Error Handling

Server routes return structured errors:
```typescript
if (err instanceof z.ZodError) {
  res.status(400).json({ message: err.errors[0].message });
  return;
}
```
Client hooks throw errors caught by TanStack Query's `onError` callbacks.

## Project Context

This app helps ADHD users with task management, focus assessments, Pomodoro timers, and AI coaching. Features include:
- AI-generated productivity advice for tasks and quiz submissions
- ADHD-focused chatbot with context-aware responses (Ollama/OpenAI)
- Pomodoro timer with sound controls ([Pomodoro/](client/src/components/Pomodoro/))
- ADHD assessment quiz ([Assessment/](client/src/components/Assessment/))
- Conversation history stored in SQLite

**Chat Feature**: Non-ADHD questions receive brief responses (max 3 sentences). ADHD-related queries get detailed, actionable advice. See [server/routes.ts](server/routes.ts) chat handlers for keyword detection logic.

**Dependencies note**: Uses Replit-specific Vite plugins in dev mode (cartographer, dev-banner) but they're conditionally loaded.
