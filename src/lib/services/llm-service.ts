import { AzureOpenAI } from "openai";
import type { Message } from "@/types";

function getConfig() {
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const apiVersion =
    process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview";

  if (!apiKey || !endpoint || !deployment) {
    return null;
  }

  return { apiKey, endpoint, deployment, apiVersion };
}

export function isAzureConfigured(): boolean {
  return getConfig() !== null;
}

export async function* getChatCompletionStream(
  preparedMessages: { role: "user" | "assistant" | "system"; content: string }[],
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const config = getConfig();
  if (!config) {
    throw new Error("Azure OpenAI non configuré.");
  }

  const client = new AzureOpenAI({
    apiKey: config.apiKey,
    endpoint: config.endpoint,
    apiVersion: config.apiVersion,
    deployment: config.deployment,
  });

  const stream = await client.chat.completions.create(
    {
      model: config.deployment,
      messages: preparedMessages,
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    },
    { signal }
  );

  for await (const chunk of stream) {
    if (signal?.aborted) break;
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}

export async function generateLLMSummary(
  messagesToSummarize: Message[]
): Promise<string> {
  const config = getConfig();
  if (!config) throw new Error("Azure OpenAI non configuré.");

  const client = new AzureOpenAI({
    apiKey: config.apiKey,
    endpoint: config.endpoint,
    apiVersion: config.apiVersion,
    deployment: config.deployment,
  });

  const formatted = messagesToSummarize
    .map((m) => `[${m.role}] ${m.content}`)
    .join("\n");

  const response = await client.chat.completions.create({
    model: config.deployment,
    messages: [
      {
        role: "system",
        content:
          "Tu es un assistant qui résume des conversations. " +
          "Produis un résumé concis en français des points clés. Maximum 200 mots.",
      },
      {
        role: "user",
        content: `Résume cette conversation :\n\n${formatted}`,
      },
    ],
    temperature: 0.3,
    max_tokens: 512,
  });

  return response.choices[0]?.message?.content || "";
}
