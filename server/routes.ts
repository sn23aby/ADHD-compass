import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.get(api.tasks.list.path, async (req, res) => {
    const tasks = await storage.getTasks();
    res.json(tasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a productivity coach. Given a task or struggle a user is facing, provide 1 or 2 extremely practical, short, actionable steps to get started. Keep it to one small paragraph."
          },
          {
            role: "user",
            content: `I am struggling with: "${input.title}"`
          }
        ],
        max_tokens: 100,
      });

      const aiAdvice = response.choices[0].message.content;
      const task = await storage.createTask({
        ...input,
        aiAdvice
      });
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      console.error("AI Task Advice error:", err);
      res.status(500).json({ message: "Error creating task" });
    }
  });

  app.put(api.tasks.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.tasks.update.input.parse(req.body);
      const updated = await storage.updateTask(id, input);
      if (!updated) {
         res.status(404).json({ message: "Task not found" });
         return;
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteTask(id);
    res.status(204).send();
  });

  app.post(api.quiz.submit.path, async (req, res) => {
    try {
        const input = api.quiz.submit.input.parse(req.body);
        
        let aiAdvice = null;
        if (input.reflection) {
          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: "You are an ADHD specialist. Based on a user's struggle with focus, provide 1 or 2 practical, actionable tips. Keep it concise."
              },
              {
                role: "user",
                content: `The user says: "${input.reflection}"`
              }
            ],
            max_tokens: 100,
          });
          aiAdvice = response.choices[0].message.content;
        }

        const result = await storage.createQuizSubmission({
          ...input,
          aiAdvice
        });
        res.status(201).json(result);
    } catch (err) {
        if (err instanceof z.ZodError) {
            res.status(400).json({ message: err.errors[0].message });
            return;
        }
        console.error("AI Generation error:", err);
        res.status(500).json({ message: "Error submitting quiz" });
    }
  });

  return httpServer;
}
