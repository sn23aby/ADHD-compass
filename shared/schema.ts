import { pgTable, text, serial, boolean, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  isCompleted: boolean("is_completed").default(false).notNull(),
  aiAdvice: text("ai_advice"), // Actionable advice from AI
  pomodoroSessions: integer("pomodoro_sessions").default(0).notNull(), // Count of completed sessions
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizSubmissions = pgTable("quiz_submissions", {
  id: serial("id").primaryKey(),
  answers: jsonb("answers").notNull(), // Stores the array of answers (0-4 scale)
  score: integer("score").notNull(),
  reflection: text("reflection"), // User's one-sentence struggle
  aiAdvice: text("ai_advice"), // AI-generated practical actions
  createdAt: timestamp("created_at").defaultNow().notNull(),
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
