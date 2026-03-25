"use client";

import { useState, useCallback, useEffect } from "react";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { Conversation, ConversationListItem } from "@/types";

export function useConversations() {
  const user = getCurrentUser();
  const [conversations, setConversations] = useState<ConversationListItem[]>(
    []
  );
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch(`/api/conversations?userId=${user.id}`);
      if (res.ok) {
        const data = (await res.json()) as ConversationListItem[];
        setConversations(data);
      }
    } catch (err) {
      console.error("Erreur chargement conversations:", err);
    }
  }, [user.id]);

  useEffect(() => {
    fetchConversations().then(() => setHydrated(true));
  }, [fetchConversations]);

  const fetchConversation = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (res.ok) {
        const data = (await res.json()) as Conversation;
        setActiveConversation(data);
        return data;
      }
    } catch (err) {
      console.error("Erreur chargement conversation:", err);
    }
    return null;
  }, []);

  const createConversation = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      if (res.ok) {
        const data = (await res.json()) as Conversation;
        setActiveConversation(data);
        setActiveId(data.id);
        await fetchConversations();
        return data.id;
      }
    } catch (err) {
      console.error("Erreur création conversation:", err);
    }
    return null;
  }, [user.id, fetchConversations]);

  const selectConversation = useCallback(
    async (id: string) => {
      setActiveId(id);
      await fetchConversation(id);
    },
    [fetchConversation]
  );

  const refreshActive = useCallback(async () => {
    if (activeId) {
      await fetchConversation(activeId);
      await fetchConversations();
    }
  }, [activeId, fetchConversation, fetchConversations]);

  const deleteConversation = useCallback(
    async (id: string) => {
      try {
        await fetch(`/api/conversations/${id}`, { method: "DELETE" });
        if (activeId === id) {
          setActiveId(null);
          setActiveConversation(null);
        }
        await fetchConversations();
      } catch (err) {
        console.error("Erreur suppression conversation:", err);
      }
    },
    [activeId, fetchConversations]
  );

  const renameConversation = useCallback(
    async (id: string, title: string) => {
      try {
        await fetch(`/api/conversations/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        await fetchConversations();
        if (activeId === id && activeConversation) {
          setActiveConversation({ ...activeConversation, title });
        }
      } catch (err) {
        console.error("Erreur renommage conversation:", err);
      }
    },
    [activeId, activeConversation, fetchConversations]
  );

  return {
    conversations,
    activeConversation,
    activeId,
    hydrated,
    createConversation,
    selectConversation,
    deleteConversation,
    renameConversation,
    refreshActive,
  };
}
