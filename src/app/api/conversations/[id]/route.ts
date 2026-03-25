import { NextRequest, NextResponse } from "next/server";
import { memoryRepo } from "@/lib/repositories/memory-repo";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const conversation = await memoryRepo.getById(id);

  if (!conversation) {
    return NextResponse.json(
      { error: "Conversation introuvable." },
      { status: 404 }
    );
  }

  return NextResponse.json(conversation);
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const conversation = await memoryRepo.getById(id);
  if (!conversation) {
    return NextResponse.json(
      { error: "Conversation introuvable." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      summary?: string;
    };

    const updated = {
      ...conversation,
      updatedAt: new Date().toISOString(),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.summary !== undefined && { summary: body.summary }),
    };

    await memoryRepo.save(updated);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[API /conversations/[id] PATCH] Erreur:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const conversation = await memoryRepo.getById(id);
  if (!conversation) {
    return NextResponse.json(
      { error: "Conversation introuvable." },
      { status: 404 }
    );
  }

  await memoryRepo.delete(id);

  return NextResponse.json({ success: true });
}
