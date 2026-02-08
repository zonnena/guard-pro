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
    const search = searchParams.get("search");
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {
      active: active !== null ? active === "true" : true,
      ...filter,
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    if (search) {
      where.OR = [
        { licensePlate: { contains: search, mode: "insensitive" } },
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { ownerName: { contains: search, mode: "insensitive" } },
      ];
    }

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(vehicles);
  } catch (error) {
    console.error("Failed to fetch vehicles:", error);
    return NextResponse.json({ error: "Failed to fetch vehicles" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { propertyId, licensePlate, make, model, color, ownerName, ownerUnit, permitNumber, permitExpiry } = body;

    if (!propertyId || !licensePlate) {
      return NextResponse.json({ error: "propertyId and licensePlate are required" }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        property: { connect: { id: propertyId } },
        licensePlate,
        make: make || null,
        model: model || null,
        color: color || null,
        ownerName: ownerName || null,
        ownerUnit: ownerUnit || null,
        permitNumber: permitNumber || null,
        permitExpiry: permitExpiry ? new Date(permitExpiry) : null,
      },
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    console.error("Failed to create vehicle:", error);
    return NextResponse.json({ error: "Failed to create vehicle" }, { status: 500 });
  }
}
