import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { memoryRepo } from "@/lib/repositories/memory-repo";
import type { Conversation, ConversationListItem } from "@/types";

function toListItem(c: Conversation): ConversationListItem {
  const lastMsg = c.messages[c.messages.length - 1];
  return {
    id: c.id,
    title: c.title,
    userId: c.userId,
    messageCount: c.messages.length,
    lastMessagePreview: lastMsg ? lastMsg.content.slice(0, 80) : "",
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { error: "Le paramètre 'userId' est requis." },
      { status: 400 }
    );
  }

  const conversations = await memoryRepo.getByUserId(userId);
  const items: ConversationListItem[] = conversations.map(toListItem);

  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      userId: string;
      title?: string;
    };

    if (!body.userId) {
      return NextResponse.json(
        { error: "Le champ 'userId' est requis." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const conversation: Conversation = {
      id: uuidv4(),
      title: body.title || "Nouvelle conversation",
      userId: body.userId,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };

    await memoryRepo.save(conversation);

    return NextResponse.json(conversation, { status: 201 });
  } catch (error) {
    console.error("[API /conversations POST] Erreur:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création." },
      { status: 500 }
    );
  }
}
