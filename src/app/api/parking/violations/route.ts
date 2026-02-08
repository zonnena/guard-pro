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
    const status = searchParams.get("status");
    const licensePlate = searchParams.get("licensePlate");

    const where: Record<string, unknown> = { ...filter };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    if (status) {
      where.status = status;
    }

    if (licensePlate) {
      where.licensePlate = { contains: licensePlate, mode: "insensitive" };
    }

    const violations = await prisma.parkingViolation.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: {
            id: true,
            licensePlate: true,
            make: true,
            model: true,
            color: true,
            ownerName: true,
            ownerUnit: true,
          },
        },
        reporter: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(violations);
  } catch (error) {
    console.error("Failed to fetch violations:", error);
    return NextResponse.json({ error: "Failed to fetch violations" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { propertyId, vehicleId, licensePlate, violationType, description, photoUrl, lat, lng, reportedBy, status: initialStatus } = body;

    if (!propertyId || !licensePlate || !violationType || !reportedBy) {
      return NextResponse.json(
        { error: "propertyId, licensePlate, violationType, and reportedBy are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["OPEN", "WARNING", "TOW", "RESOLVED"];
    const violation = await prisma.parkingViolation.create({
      data: {
        property: { connect: { id: propertyId } },
        ...(vehicleId ? { vehicle: { connect: { id: vehicleId } } } : {}),
        licensePlate,
        violationType,
        description: description || null,
        photoUrl: photoUrl || null,
        lat: lat != null ? parseFloat(String(lat)) : null,
        lng: lng != null ? parseFloat(String(lng)) : null,
        reporter: { connect: { id: reportedBy } },
        ...(initialStatus && validStatuses.includes(initialStatus) ? { status: initialStatus } : {}),
      },
      include: {
        property: { select: { id: true, name: true } },
        vehicle: {
          select: { id: true, licensePlate: true, make: true, model: true, color: true, ownerName: true, ownerUnit: true },
        },
        reporter: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(violation, { status: 201 });
  } catch (error) {
    console.error("Failed to create violation:", error);
    return NextResponse.json({ error: "Failed to create violation" }, { status: 500 });
  }
}
