"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { ConversationListItem } from "@/types";

interface ConversationItemProps {
  conversation: ConversationListItem;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(conversation.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const saveRename = useCallback(() => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(conversation.id, trimmed);
    }
    setIsEditing(false);
  }, [editValue, conversation.id, conversation.title, onRename]);

  const preview = conversation.lastMessagePreview || "Aucun message";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !isEditing && onSelect(conversation.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !isEditing) onSelect(conversation.id);
      }}
      className={`group flex w-full items-start gap-2 rounded-lg px-3 py-2.5 text-left transition-colors ${
        isActive
          ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200"
          : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
      }`}
    >
      <div className="flex-1 overflow-hidden">
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveRename();
              if (e.key === "Escape") {
                setEditValue(conversation.title);
                setIsEditing(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded border border-indigo-300 bg-white px-1.5 py-0.5 text-sm text-gray-800 outline-none focus:ring-1 focus:ring-indigo-400 dark:border-indigo-600 dark:bg-gray-800 dark:text-gray-200"
          />
        ) : (
          <p
            className={`truncate text-sm font-medium ${
              isActive
                ? "text-indigo-900 dark:text-indigo-200"
                : "text-gray-800 dark:text-gray-200"
            }`}
          >
            {conversation.title}
          </p>
        )}
        <p className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">
          {preview}
        </p>
      </div>

      <div className="mt-0.5 flex shrink-0 gap-0.5 opacity-0 transition-all group-hover:opacity-100">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEditValue(conversation.title);
            setIsEditing(true);
          }}
          className="rounded p-1 text-gray-300 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          aria-label="Renommer"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(conversation.id);
          }}
          className="rounded p-1 text-gray-300 hover:bg-red-50 hover:text-red-500 dark:text-gray-500 dark:hover:bg-red-900/30 dark:hover:text-red-400"
          aria-label="Supprimer"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
