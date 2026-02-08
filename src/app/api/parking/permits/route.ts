import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const filter = getTenantFilter(session);

    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const vehicleId = searchParams.get("vehicleId");
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {
      active: active !== null ? active === "true" : true,
      ...filter,
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    if (vehicleId) {
      where.vehicleId = vehicleId;
    }

    const permits = await prisma.parkingPermit.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: { id: true, licensePlate: true, make: true, model: true, color: true, ownerName: true, ownerUnit: true },
        },
        issuer: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startDate: "desc" },
    });

    return NextResponse.json(permits);
  } catch (error) {
    console.error("Failed to fetch permits:", error);
    return NextResponse.json({ error: "Failed to fetch permits" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { propertyId, vehicleId, type, startDate, endDate, issuedBy } = body;

    if (!propertyId || !vehicleId || !type || !startDate || !issuedBy) {
      return NextResponse.json(
        { error: "propertyId, vehicleId, type, startDate, and issuedBy are required" },
        { status: 400 }
      );
    }

    const permit = await prisma.parkingPermit.create({
      data: {
        property: { connect: { id: propertyId } },
        vehicle: { connect: { id: vehicleId } },
        type,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        issuer: { connect: { id: issuedBy } },
      },
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: { id: true, licensePlate: true, make: true, model: true, color: true, ownerName: true, ownerUnit: true },
        },
        issuer: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(permit, { status: 201 });
  } catch (error) {
    console.error("Failed to create permit:", error);
    return NextResponse.json({ error: "Failed to create permit" }, { status: 500 });
  }
}
