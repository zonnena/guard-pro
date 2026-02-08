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
    const plate = searchParams.get("plate");

    if (!plate) {
      return NextResponse.json({ error: "plate query parameter is required" }, { status: 400 });
    }

    const vehicles = await prisma.vehicle.findMany({
      where: {
        active: true,
        licensePlate: { contains: plate },
        ...filter,
      },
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

    const vehicleIds = vehicles.map((v) => v.id);
    const unregisteredViolations = await prisma.parkingViolation.findMany({
      where: {
        licensePlate: { contains: plate },
        vehicleId: vehicleIds.length > 0 ? { notIn: vehicleIds } : undefined,
        ...filter,
      },
      include: {
        property: { select: { id: true, name: true } },
        reporter: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ vehicles, unregisteredViolations });
  } catch (error) {
    console.error("Failed to lookup plate:", error);
    return NextResponse.json({ error: "Failed to lookup plate" }, { status: 500 });
  }
}
