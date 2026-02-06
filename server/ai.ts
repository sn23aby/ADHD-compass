import OpenAI from "openai";

const provider = process.env.AI_PROVIDER || "ollama";
const model =
  provider === "openai" ? "gpt-4o" : process.env.OLLAMA_MODEL || "llama3:8b";

const baseURL =
  provider === "openai"
    ? process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1"
    : process.env.OLLAMA_BASE_URL || "http://localhost:11434";

const client =
  provider === "openai" && process.env.AI_INTEGRATIONS_OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL })
    : provider === "ollama"
    ? new OpenAI({ apiKey: "ollama", baseURL })
    : null;

export async function generateAdvice(
  prompt: string,
  systemPrompt: string
): Promise<string | null> {
  if (!client) return null;

  if (provider === "ollama") {
    const res = await fetch(`${baseURL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!res.ok) return null;

    return (await res.text())
      .split("\n")
      .map(l => {
        try {
          const j = JSON.parse(l);
          return j.message?.content || "";
        } catch {
          return "";
        }
      })
      .join("")
      .trim() || null;
  }

  const res = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    max_tokens: 200,
  });

  return res.choices[0].message.content || null;
}

export const isAIAvailable = () => !!client;
