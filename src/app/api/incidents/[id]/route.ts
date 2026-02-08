import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { eventBus } from "@/lib/event-emitter";
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true } },
        location: true,
        reporter: {
          select: { id: true, name: true, email: true, phone: true },
        },
        unit: { select: { id: true, identifier: true } },
      },
    });

    if (!incident) {
      return NextResponse.json(
        { error: "Incident not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(incident);
  } catch (error) {
    console.error("Failed to fetch incident:", error);
    return NextResponse.json(
      { error: "Failed to fetch incident" },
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
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.incident.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Incident not found" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = body.title;
    if (body.description !== undefined) data.description = body.description;
    if (body.severity !== undefined) data.severity = body.severity;
    if (body.status !== undefined) data.status = body.status;
    if (body.category !== undefined) data.category = body.category;
    if (body.urgency !== undefined) data.urgency = body.urgency;
    if (body.closingNotes !== undefined) data.closingNotes = body.closingNotes;
    if (body.closedBy !== undefined) data.closedBy = body.closedBy;
    if (body.closedAt !== undefined) data.closedAt = new Date(body.closedAt);
    if (body.audioUrl !== undefined) data.audioUrl = body.audioUrl;
    if (body.unitId !== undefined) data.unitId = body.unitId;
    if (body.latitude !== undefined) data.latitude = parseFloat(body.latitude);
    if (body.longitude !== undefined) data.longitude = parseFloat(body.longitude);

    const incident = await prisma.incident.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, name: true } },
        location: true,
        reporter: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    eventBus.emit("incident:updated", incident);

    return NextResponse.json(incident);
  } catch (error) {
    console.error("Failed to update incident:", error);
    return NextResponse.json(
      { error: "Failed to update incident" },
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
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.incident.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Incident not found" },
        { status: 404 }
      );
    }

    await prisma.incident.delete({ where: { id } });

    return NextResponse.json({ message: "Incident deleted successfully" });
  } catch (error) {
    console.error("Failed to delete incident:", error);
    return NextResponse.json(
      { error: "Failed to delete incident" },
      { status: 500 }
    );
  }
}
