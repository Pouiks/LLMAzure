"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { ChatArea } from "@/components/chat/ChatArea";
import { EmptyState } from "@/components/layout/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useConversations } from "@/hooks/useConversations";
import { useTheme } from "@/hooks/useTheme";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const { dark, toggle: toggleTheme } = useTheme();

  const {
    conversations,
    activeConversation,
    activeId,
    hydrated,
    createConversation,
    selectConversation,
    deleteConversation,
    renameConversation,
    refreshActive,
  } = useConversations();

  const handleNewConversation = async () => {
    await createConversation();
    setSidebarOpen(false);
  };

  const handleSelect = async (id: string) => {
    await selectConversation(id);
    setSidebarOpen(false);
  };

  const handleDeleteRequest = useCallback((id: string) => {
    setDeleteTarget(id);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (deleteTarget) {
      await deleteConversation(deleteTarget);
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteConversation]);

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Header
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        sidebarCollapsed={sidebarCollapsed}
        dark={dark}
        onToggleTheme={toggleTheme}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={handleSelect}
          onNew={handleNewConversation}
          onDelete={handleDeleteRequest}
          onRename={renameConversation}
          open={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex flex-1 flex-col overflow-hidden bg-gray-50 dark:bg-gray-950">
          {activeConversation ? (
            <ChatArea
              conversation={activeConversation}
              onRefresh={refreshActive}
            />
          ) : (
            <EmptyState onNewConversation={handleNewConversation} />
          )}
        </main>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Supprimer la conversation"
        message="Cette action est irréversible. Tous les messages seront perdus."
        confirmLabel="Supprimer"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
