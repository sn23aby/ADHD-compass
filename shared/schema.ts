import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// === TABLE DEFINITIONS ===
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  isCompleted: integer("is_completed", { mode: "boolean" }).default(false).notNull(),
  aiAdvice: text("ai_advice"), // Actionable advice from AI
  pomodoroSessions: integer("pomodoro_sessions").default(0).notNull(), // Count of completed sessions
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

export const quizSubmissions = sqliteTable("quiz_submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  answers: text("answers", { mode: "json" }).notNull(), // Stores the array of answers (0-4 scale)
  score: integer("score").notNull(),
  reflection: text("reflection"), // User's one-sentence struggle
  aiAdvice: text("ai_advice"), // AI-generated practical actions
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

export const conversations = sqliteTable("conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  conversationId: integer("conversation_id").notNull(),
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

// === BASE SCHEMAS ===
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true });
export const insertQuizSubmissionSchema = createInsertSchema(quizSubmissions).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type CreateTaskRequest = InsertTask;
export type UpdateTaskRequest = Partial<InsertTask>;

export type QuizSubmission = typeof quizSubmissions.$inferSelect;
export type InsertQuizSubmission = z.infer<typeof insertQuizSubmissionSchema>;
export type SubmitQuizRequest = InsertQuizSubmission;

export type TaskResponse = Task;
export type TaskListResponse = Task[];

export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
