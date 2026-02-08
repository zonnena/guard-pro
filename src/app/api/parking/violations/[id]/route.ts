import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const violation = await prisma.parkingViolation.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: { id: true, licensePlate: true, make: true, model: true, color: true, ownerName: true, ownerUnit: true },
        },
        reporter: { select: { id: true, name: true, email: true } },
      },
    });

    if (!violation) {
      return NextResponse.json({ error: "Violation not found" }, { status: 404 });
    }

    return NextResponse.json(violation);
  } catch (error) {
    console.error("Failed to fetch violation:", error);
    return NextResponse.json({ error: "Failed to fetch violation" }, { status: 500 });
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

    const existing = await prisma.parkingViolation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Violation not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.status !== undefined) data.status = body.status;
    if (body.violationType !== undefined) data.violationType = body.violationType;
    if (body.description !== undefined) data.description = body.description;
    if (body.photoUrl !== undefined) data.photoUrl = body.photoUrl;
    if (body.lat !== undefined) data.lat = body.lat != null ? parseFloat(String(body.lat)) : null;
    if (body.lng !== undefined) data.lng = body.lng != null ? parseFloat(String(body.lng)) : null;

    const violation = await prisma.parkingViolation.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: { id: true, licensePlate: true, make: true, model: true, color: true, ownerName: true, ownerUnit: true },
        },
        reporter: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(violation);
  } catch (error) {
    console.error("Failed to update violation:", error);
    return NextResponse.json({ error: "Failed to update violation" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const existing = await prisma.parkingViolation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Violation not found" }, { status: 404 });
    }

    await prisma.parkingViolation.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete violation:", error);
    return NextResponse.json({ error: "Failed to delete violation" }, { status: 500 });
  }
}
