import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const checkpoint = await prisma.checkpoint.findUnique({
      where: { id },
      include: {
        location: {
          select: { id: true, name: true },
        },
        tourCheckpoints: {
          include: {
            tour: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!checkpoint) {
      return NextResponse.json(
        { error: "Checkpoint not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(checkpoint);
  } catch (error) {
    console.error("Failed to fetch checkpoint:", error);
    return NextResponse.json(
      { error: "Failed to fetch checkpoint" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.checkpoint.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Checkpoint not found" },
        { status: 404 }
      );
    }

    const checkpoint = await prisma.checkpoint.update({
      where: { id },
      data: {
        ...body,
        latitude: body.latitude !== undefined ? parseFloat(body.latitude) : undefined,
        longitude: body.longitude !== undefined ? parseFloat(body.longitude) : undefined,
      },
    });

    return NextResponse.json(checkpoint);
  } catch (error) {
    console.error("Failed to update checkpoint:", error);
    return NextResponse.json(
      { error: "Failed to update checkpoint" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const existing = await prisma.checkpoint.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Checkpoint not found" },
        { status: 404 }
      );
    }

    await prisma.checkpoint.updateMany({ where: { id }, data: { active: false } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete checkpoint:", error);
    return NextResponse.json(
      { error: "Failed to delete checkpoint" },
      { status: 500 }
    );
  }
}
