import { NextRequest } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { memoryRepo } from "@/lib/repositories/memory-repo";
import {
  isAzureConfigured,
  getChatCompletionStream,
  generateLLMSummary,
} from "@/lib/services/llm-service";
import { getMockCompletionStream } from "@/lib/services/mock-llm-service";
import {
  prepareMessagesForLLM,
  shouldGenerateSummary,
  generateMockSummary,
} from "@/lib/context/context-manager";
import type { ChatRequest, Message, SSEEvent } from "@/types";

function sseEncode(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequest;

    if (!body.conversationId) {
      return Response.json(
        { error: "Le champ 'conversationId' est requis." },
        { status: 400 }
      );
    }

    const original = await memoryRepo.getById(body.conversationId);
    if (!original) {
      return Response.json(
        { error: "Conversation introuvable." },
        { status: 404 }
      );
    }

    const conversation = structuredClone(original);

    if (body.regenerate) {
      const lastMsg = conversation.messages[conversation.messages.length - 1];
      if (lastMsg?.role === "assistant") {
        conversation.messages.pop();
      }
    } else {
      if (!body.content?.trim()) {
        return Response.json(
          { error: "Le champ 'content' est requis." },
          { status: 400 }
        );
      }

      const userMessage: Message = {
        id: uuidv4(),
        role: "user",
        content: body.content.trim(),
        createdAt: new Date().toISOString(),
      };
      conversation.messages.push(userMessage);

      if (
        conversation.messages.filter((m) => m.role === "user").length === 1
      ) {
        const raw = body.content.trim();
        conversation.title =
          raw.slice(0, 50) + (raw.length > 50 ? "…" : "");
      }
    }

    await memoryRepo.save(conversation);

    const prepared = prepareMessagesForLLM(
      conversation.messages,
      conversation.summary
    );

    const abortController = new AbortController();
    const encoder = new TextEncoder();

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();

    const streamResponse = async () => {
      let fullContent = "";
      try {
        const generator = isAzureConfigured()
          ? getChatCompletionStream(prepared, abortController.signal)
          : getMockCompletionStream(
              conversation.messages,
              abortController.signal
            );

        for await (const chunk of generator) {
          fullContent += chunk;
          await writer.write(
            encoder.encode(sseEncode({ type: "token", content: chunk }))
          );
        }

        const assistantMessage: Message = {
          id: uuidv4(),
          role: "assistant",
          content: fullContent,
          createdAt: new Date().toISOString(),
        };
        conversation.messages.push(assistantMessage);

        if (
          shouldGenerateSummary(conversation.messages, conversation.summary)
        ) {
          try {
            if (isAzureConfigured()) {
              const cutoff = conversation.messages.length - 20;
              const older = conversation.messages.slice(0, cutoff);
              conversation.summary = await generateLLMSummary(older);
            } else {
              conversation.summary = generateMockSummary(
                conversation.messages
              );
            }
          } catch {
            // Summary generation failure is non-critical
          }
        }

        conversation.updatedAt = new Date().toISOString();
        await memoryRepo.save(conversation);

        await writer.write(
          encoder.encode(
            sseEncode({
              type: "done",
              assistantMessage,
              summary: conversation.summary,
            })
          )
        );
      } catch (err) {
        if (!abortController.signal.aborted) {
          const msg =
            err instanceof Error ? err.message : "Erreur interne.";
          await writer.write(
            encoder.encode(sseEncode({ type: "error", error: msg }))
          );
        }
      } finally {
        await writer.close();
      }
    };

    streamResponse();

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[API /chat] Erreur:", error);
    const message =
      error instanceof Error ? error.message : "Erreur interne du serveur.";
    return Response.json({ error: message }, { status: 500 });
  }
}
