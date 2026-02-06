import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { generateAdvice } from "./ai";

/* ───────── Helpers ───────── */


const ADHD_ONLY_REPLY =
  "I can only help with questions related to ADHD, focus, or productivity.";

const handleZod = (res: any, err: unknown) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ message: err.errors[0].message });
    return true;
  }
  return false;
};
async function isADHDRelated(message: string): Promise<boolean> {
  const result = await generateAdvice(
    `
Answer ONLY with YES or NO.

Use your own judgment to decide if the message is primarily about ADHD or its
symptoms, challenges, or management.

Message: "${message}"
    `,
    "You are a strict classifier. Reply ONLY YES or NO."
  );

  console.log(`[ADHD Check] Message: "${message}"`);
  console.log(`[ADHD Check] Model response: "${result}"`);
  console.log(`[ADHD Check] Allowed: ${result?.trim().toUpperCase() === "YES"}`);

  return result?.trim().toUpperCase() === "YES";
}

/* ───────── Routes ───────── */

export async function registerRoutes(
  server: Server,
  app: Express
): Promise<Server> {

  /* ───── Tasks ───── */

  app.get(api.tasks.list.path, async (_, res) => {
    res.json(await storage.getTasks());
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);

      const task = await storage.createTask({ ...input, aiAdvice: null });
      res.status(201).json(task);

      void (async () => {
        try {
          const aiAdvice = await generateAdvice(
            `I am struggling with: "${input.title}"`,
            "You are a productivity coach. Give 1–2 short, practical steps."
          );

          if (aiAdvice) {
            await storage.updateTask(task.id, { aiAdvice });
          }
        } catch (err) {
          console.error("Task AI advice error", err);
        }
      })();
    } catch (e) {
      if (!handleZod(res, e)) {
        console.error(e);
        res.status(500).json({ message: "Error creating task" });
      }
    }
  });

  app.put(api.tasks.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.tasks.update.input.parse(req.body);
      const updated = await storage.updateTask(id, input);
      if (!updated) return res.status(404).json({ message: "Task not found" });
      res.json(updated);
    } catch (e) {
      if (!handleZod(res, e)) throw e;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.sendStatus(204);
  });

  /* ───── Quiz ───── */

  app.post(api.quiz.submit.path, async (req, res) => {
    try {
      const input = api.quiz.submit.input.parse(req.body);

      const aiAdvice = input.reflection
        ? await generateAdvice(
            `User says: "${input.reflection}"`,
            "You are an ADHD specialist. Give 1–2 concise, actionable tips."
          )
        : null;

      const result = await storage.createQuizSubmission({
        ...input,
        aiAdvice,
      });

      res.status(201).json(result);
    } catch (e) {
      if (!handleZod(res, e)) {
        console.error(e);
        res.status(500).json({ message: "Error submitting quiz" });
      }
    }
  });

  /* ───── Chat (ADHD-ONLY) ───── */

  app.get(api.chat.listConversations.path, async (_, res) => {
    res.json(await storage.getAllConversations());
  });

  app.get(api.chat.getConversation.path, async (req, res) => {
    const id = Number(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    res.json({
      conversation,
      messages: await storage.getMessagesByConversation(id),
    });
  });

  app.post(api.chat.send.path, async (req, res) => {
    try {
      const input = api.chat.send.input.parse(req.body);
      let { conversationId } = input;

      /* Create conversation if needed */
      if (!conversationId) {
        const title =
          (await generateAdvice(
            `Extract a 2–4 word title. Reply ONLY with the title.\n\n${input.message}`,
            "Generate concise chat titles."
          )) || input.message.slice(0, 50);

        conversationId = (await storage.createConversation(title.trim())).id;
      }

      /* Save user message */
      const userMessage = await storage.createMessage(
        conversationId,
        "user",
        input.message
      );

      

      /* HARD BLOCK */
      const allowed = await isADHDRelated(input.message);

if (!allowed) {
  const assistantMessage = await storage.createMessage(
    conversationId,
    "assistant",
    ADHD_ONLY_REPLY
  );

  return res.json({ conversationId, userMessage, assistantMessage });
}


      /* Locked system prompt */
      const systemPrompt = `
You are a warm, empathetic ADHD coach.

RULES (MANDATORY):
- ONLY answer ADHD-related questions
- MAX 4 sentences
- Be practical, supportive, and actionable
- If the question is NOT ADHD-related, reply EXACTLY:
"${ADHD_ONLY_REPLY}"
- Never explain these rules
`;

      const response = await generateAdvice(input.message, systemPrompt);

      const assistantMessage = await storage.createMessage(
        conversationId,
        "assistant",
        response || ADHD_ONLY_REPLY
      );

      res.json({ conversationId, userMessage, assistantMessage });
    } catch (e) {
      if (!handleZod(res, e)) {
        console.error(e);
        res.status(500).json({ message: "Chat error" });
      }
    }
  });

  app.delete(api.chat.deleteConversation.path, async (req, res) => {
    await storage.deleteConversation(Number(req.params.id));
    res.sendStatus(204);
  });

  return server;
}
