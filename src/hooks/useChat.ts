"use client";

import { useState, useCallback, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Message, SSEEvent } from "@/types";

interface UseChatOptions {
  conversationId: string;
  messages: Message[];
  onRefresh: () => void;
}

export function useChat({ conversationId, messages, onRefresh }: UseChatOptions) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [optimisticUserMessage, setOptimisticUserMessage] =
    useState<Message | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const displayMessages: Message[] = (() => {
    const base = [...messages];
    if (optimisticUserMessage) {
      const exists = base.some(
        (m) => m.role === "user" && m.content === optimisticUserMessage.content
      );
      if (!exists) base.push(optimisticUserMessage);
    }
    if (isStreaming && streamingContent) {
      base.push({
        id: "streaming",
        role: "assistant",
        content: streamingContent,
        createdAt: new Date().toISOString(),
      });
    }
    return base;
  })();

  const processStream = useCallback(
    async (response: Response) => {
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Pas de flux de réponse.");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(line.slice(6)) as SSEEvent;
            if (event.type === "token" && event.content) {
              setStreamingContent((prev) => prev + event.content);
            } else if (event.type === "done") {
              return;
            } else if (event.type === "error") {
              throw new Error(event.error || "Erreur serveur.");
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }
    },
    []
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      setError(null);
      setStreamingContent("");

      const tempMsg: Message = {
        id: uuidv4(),
        role: "user",
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      setOptimisticUserMessage(tempMsg);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId, content: content.trim() }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(
            (err as { error?: string }).error ||
              `Erreur serveur (${response.status})`
          );
        }

        await processStream(response);
        await onRefresh();
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          await onRefresh();
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Une erreur inattendue s'est produite."
          );
        }
      } finally {
        setIsStreaming(false);
        setStreamingContent("");
        setOptimisticUserMessage(null);
        abortRef.current = null;
      }
    },
    [conversationId, isStreaming, processStream, onRefresh]
  );

  const regenerate = useCallback(async () => {
    if (isStreaming) return;

    setError(null);
    setStreamingContent("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, regenerate: true }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(
          (err as { error?: string }).error ||
            `Erreur serveur (${response.status})`
        );
      }

      await processStream(response);
      await onRefresh();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError(
          err instanceof Error ? err.message : "Erreur lors de la régénération."
        );
      }
      await onRefresh();
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
      abortRef.current = null;
    }
  }, [conversationId, isStreaming, processStream, onRefresh]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    isStreaming,
    error,
    displayMessages,
    sendMessage,
    regenerate,
    stopGeneration,
    clearError,
  };
}
