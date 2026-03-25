export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  messages: Message[];
  summary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationListItem {
  id: string;
  title: string;
  userId: string;
  messageCount: number;
  lastMessagePreview: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface ChatRequest {
  conversationId: string;
  content?: string;
  regenerate?: boolean;
}

export interface SSEEvent {
  type: "token" | "done" | "error";
  content?: string;
  assistantMessage?: Message;
  summary?: string;
  error?: string;
}
