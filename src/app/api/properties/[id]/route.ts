import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { canManageResource } from "@/lib/tenant";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        company: { select: { id: true, name: true } },
        checkpoints: { where: { active: true }, select: { id: true, name: true } },
        postOrders: { where: { active: true }, select: { id: true, title: true, priority: true } },
        units: { where: { active: true }, select: { id: true, identifier: true, floor: true } },
      },
    });

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json(property);
  } catch (error) {
    console.error("Failed to fetch property:", error);
    return NextResponse.json({ error: "Failed to fetch property" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.address !== undefined) data.address = body.address || null;
    if (body.lat !== undefined) data.lat = body.lat != null ? parseFloat(String(body.lat)) : null;
    if (body.lng !== undefined) data.lng = body.lng != null ? parseFloat(String(body.lng)) : null;
    if (body.description !== undefined) data.description = body.description || null;
    if (body.gpsRadius !== undefined) data.gpsRadius = body.gpsRadius != null ? parseFloat(String(body.gpsRadius)) : 50;
    if (body.timezone !== undefined) data.timezone = body.timezone || null;
    if (body.active !== undefined) data.active = body.active;

    const property = await prisma.property.update({ where: { id }, data });

    return NextResponse.json(property);
  } catch (error) {
    console.error("Failed to update property:", error);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    // Soft delete
    await prisma.property.updateMany({
      where: { id },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete property:", error);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
