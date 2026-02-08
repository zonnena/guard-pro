import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const filter = getTenantFilter(session);

    const tours = await prisma.tour.findMany({
      where: { active: true, ...filter },
      orderBy: { createdAt: "desc" },
      include: {
        location: {
          select: { id: true, name: true },
        },
        _count: {
          select: { checkpoints: true },
        },
      },
    });

    return NextResponse.json(tours);
  } catch (error) {
    console.error("Failed to fetch tours:", error);
    return NextResponse.json(
      { error: "Failed to fetch tours" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, locationId, durationMin, checkpointIds } = body;

    if (!name || !locationId) {
      return NextResponse.json(
        { error: "Name and locationId are required" },
        { status: 400 }
      );
    }

    const location = await prisma.location.findUnique({
      where: { id: locationId },
    });
    if (!location) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 }
      );
    }

    const tour = await prisma.tour.create({
      data: {
        name,
        description,
        location: { connect: { id: locationId } },
        durationMin: durationMin ? parseInt(durationMin) : 60,
        checkpoints: {
          create:
            checkpointIds && checkpointIds.length > 0
              ? checkpointIds.map((checkpointId: string, index: number) => ({
                  checkpointId,
                  sortOrder: index + 1,
                }))
              : [],
        },
      },
      include: {
        location: {
          select: { id: true, name: true },
        },
        checkpoints: {
          orderBy: { sortOrder: "asc" },
          include: {
            checkpoint: true,
          },
        },
      },
    });

    return NextResponse.json(tour, { status: 201 });
  } catch (error) {
    console.error("Failed to create tour:", error);
    return NextResponse.json(
      { error: "Failed to create tour" },
      { status: 500 }
    );
  }
}
