import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET /api/agent/conversations — list user's conversations
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.agentConversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { messages: true } },
    },
  });

  return NextResponse.json(conversations);
}

// POST /api/agent/conversations — create a new conversation
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN" && role !== "SUPERVISOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { title?: string; messages?: { role: string; content: string; toolCalls?: unknown[] }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const conversation = await prisma.agentConversation.create({
    data: {
      user: { connect: { id: session.user.id } },
      title: body.title || "New conversation",
      ...(body.messages?.length
        ? {
            messages: {
              create: body.messages.map((m) => ({
                role: m.role,
                content: m.content,
                toolCalls: m.toolCalls ? JSON.stringify(m.toolCalls) : null,
              })),
            },
          }
        : {}),
    },
    select: { id: true, title: true, createdAt: true },
  });

  return NextResponse.json(conversation, { status: 201 });
}
