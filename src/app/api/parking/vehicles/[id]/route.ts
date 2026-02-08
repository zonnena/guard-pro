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

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true } },
        violations: {
          include: {
            reporter: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        permits: {
          include: {
            issuer: { select: { id: true, name: true, email: true } },
          },
          orderBy: { startDate: "desc" },
        },
      },
    });

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    return NextResponse.json(vehicle);
  } catch (error) {
    console.error("Failed to fetch vehicle:", error);
    return NextResponse.json({ error: "Failed to fetch vehicle" }, { status: 500 });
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

    const existing = await prisma.vehicle.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.licensePlate !== undefined) data.licensePlate = body.licensePlate;
    if (body.make !== undefined) data.make = body.make;
    if (body.model !== undefined) data.model = body.model;
    if (body.color !== undefined) data.color = body.color;
    if (body.ownerName !== undefined) data.ownerName = body.ownerName;
    if (body.ownerUnit !== undefined) data.ownerUnit = body.ownerUnit;
    if (body.permitNumber !== undefined) data.permitNumber = body.permitNumber;
    if (body.permitExpiry !== undefined) {
      data.permitExpiry = body.permitExpiry ? new Date(body.permitExpiry) : null;
    }
    if (body.active !== undefined) data.active = body.active;

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(vehicle);
  } catch (error) {
    console.error("Failed to update vehicle:", error);
    return NextResponse.json({ error: "Failed to update vehicle" }, { status: 500 });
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

    const existing = await prisma.vehicle.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    await prisma.vehicle.updateMany({ where: { id }, data: { active: false } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete vehicle:", error);
    return NextResponse.json({ error: "Failed to delete vehicle" }, { status: 500 });
  }
}
