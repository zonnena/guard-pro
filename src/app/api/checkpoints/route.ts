import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const filter = getTenantFilter(session);

    const propertyId = req.nextUrl.searchParams.get("propertyId");

    const where: Record<string, unknown> = { ...filter };
    if (propertyId) {
      where.propertyId = propertyId;
      where.active = true;
    }

    const checkpoints = await prisma.checkpoint.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        location: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(checkpoints);
  } catch (error) {
    console.error("Failed to fetch checkpoints:", error);
    return NextResponse.json(
      { error: "Failed to fetch checkpoints" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { name, locationId, propertyId, instructions, latitude, longitude, scanType } = body;

    if (!name || (!locationId && !propertyId)) {
      return NextResponse.json(
        { error: "Name and locationId or propertyId are required" },
        { status: 400 }
      );
    }

    const checkpoint = await prisma.checkpoint.create({
      data: {
        name,
        locationId: locationId || null,
        propertyId: propertyId || null,
        instructions,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        scanType: scanType || "QR",
      },
      include: {
        location: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(checkpoint, { status: 201 });
  } catch (error) {
    console.error("Failed to create checkpoint:", error);
    return NextResponse.json(
      { error: "Failed to create checkpoint" },
      { status: 500 }
    );
  }
}
