import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const postOrder = await prisma.postOrder.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    if (!postOrder) {
      return NextResponse.json({ error: "Post order not found" }, { status: 404 });
    }

    return NextResponse.json(postOrder);
  } catch (error) {
    console.error("Failed to fetch post order:", error);
    return NextResponse.json({ error: "Failed to fetch post order" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.postOrder.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post order not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = body.title;
    if (body.content !== undefined) data.content = body.content || null;
    if (body.priority !== undefined) data.priority = body.priority;
    if (body.active !== undefined) data.active = body.active;

    const postOrder = await prisma.postOrder.update({ where: { id }, data });

    return NextResponse.json(postOrder);
  } catch (error) {
    console.error("Failed to update post order:", error);
    return NextResponse.json({ error: "Failed to update post order" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.postOrder.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post order not found" }, { status: 404 });
    }

    await prisma.postOrder.updateMany({
      where: { id },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete post order:", error);
    return NextResponse.json({ error: "Failed to delete post order" }, { status: 500 });
  }
}
