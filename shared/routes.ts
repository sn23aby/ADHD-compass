import { z } from 'zod';
import { insertTaskSchema, insertQuizSubmissionSchema, tasks, quizSubmissions, conversations, messages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/tasks',
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tasks',
      input: insertTaskSchema,
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/tasks/:id',
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  quiz: {
    submit: {
      method: 'POST' as const,
      path: '/api/quiz',
      input: insertQuizSubmissionSchema.extend({
        reflection: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof quizSubmissions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  chat: {
    send: {
      method: 'POST' as const,
      path: '/api/chat',
      input: z.object({
        conversationId: z.number().optional(),
        message: z.string(),
      }),
      responses: {
        200: z.object({
          conversationId: z.number(),
          userMessage: z.custom<typeof messages.$inferSelect>(),
          assistantMessage: z.custom<typeof messages.$inferSelect>(),
        }),
        400: errorSchemas.validation,
      },
    },
    getConversation: {
      method: 'GET' as const,
      path: '/api/chat/:id',
      responses: {
        200: z.object({
          conversation: z.custom<typeof conversations.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
    listConversations: {
      method: 'GET' as const,
      path: '/api/chat',
      responses: {
        200: z.array(z.custom<typeof conversations.$inferSelect>()),
      },
    },
    deleteConversation: {
      method: 'DELETE' as const,
      path: '/api/chat/:id',
      responses: {
        204: z.void(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type TaskInput = z.infer<typeof api.tasks.create.input>;
export type TaskResponse = z.infer<typeof api.tasks.create.responses[201]>;
export type QuizInput = z.infer<typeof api.quiz.submit.input>;
