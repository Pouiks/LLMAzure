"use client";

import { useEffect } from "react";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useChat } from "@/hooks/useChat";
import type { Conversation } from "@/types";

interface ChatAreaProps {
  conversation: Conversation;
  onRefresh: () => void;
}

export function ChatArea({ conversation, onRefresh }: ChatAreaProps) {
  const {
    isStreaming,
    error,
    displayMessages,
    sendMessage,
    regenerate,
    stopGeneration,
    clearError,
  } = useChat({
    conversationId: conversation.id,
    messages: conversation.messages,
    onRefresh,
  });

  useEffect(() => {
    // Reset handled by hook via conversationId change
  }, [conversation.id]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <MessageList
        messages={displayMessages}
        isStreaming={isStreaming}
        onRegenerate={regenerate}
      />

      {error && (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="flex-1">{error}</span>
          <button
            onClick={clearError}
            className="shrink-0 text-xs font-medium text-red-500 underline hover:text-red-700 dark:text-red-400"
          >
            Fermer
          </button>
        </div>
      )}

      {isStreaming ? (
        <div className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
          <div className="mx-auto flex max-w-3xl justify-center">
            <button
              onClick={stopGeneration}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
              Arrêter la génération
            </button>
          </div>
        </div>
      ) : (
        <MessageInput onSend={sendMessage} disabled={false} />
      )}
    </div>
  );
}
