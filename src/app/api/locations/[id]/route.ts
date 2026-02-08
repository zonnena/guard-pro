import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const location = await prisma.location.findUnique({
      where: { id },
      include: {
        checkpoints: true,
        tours: true,
      },
    });

    if (!location) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(location);
  } catch (error) {
    console.error("Failed to fetch location:", error);
    return NextResponse.json(
      { error: "Failed to fetch location" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.location.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 }
      );
    }

    const location = await prisma.location.update({
      where: { id },
      data: {
        ...body,
        latitude: body.latitude !== undefined ? parseFloat(body.latitude) : undefined,
        longitude: body.longitude !== undefined ? parseFloat(body.longitude) : undefined,
      },
    });

    return NextResponse.json(location);
  } catch (error) {
    console.error("Failed to update location:", error);
    return NextResponse.json(
      { error: "Failed to update location" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.location.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 }
      );
    }

    // Delete related records that lack onDelete:Cascade before removing the location
    await prisma.$transaction(async (tx) => {
      const checkpoints = await tx.checkpoint.findMany({ where: { locationId: id }, select: { id: true } });
      const tours = await tx.tour.findMany({ where: { locationId: id }, select: { id: true } });

      // Delete scan logs referencing checkpoints/tours at this location
      if (checkpoints.length > 0) {
        await tx.scanLog.deleteMany({ where: { checkpointId: { in: checkpoints.map(c => c.id) } } });
      }
      if (tours.length > 0) {
        await tx.scanLog.deleteMany({ where: { tourId: { in: tours.map(t => t.id) } } });
      }

      // Delete incidents at this location
      await tx.incident.deleteMany({ where: { locationId: id } });

      // Delete location (cascades to checkpoints, tours, tourCheckpoints)
      await tx.location.delete({ where: { id } });
    });

    return NextResponse.json({ message: "Location deleted successfully" });
  } catch (error) {
    console.error("Failed to delete location:", error);
    return NextResponse.json(
      { error: "Failed to delete location" },
      { status: 500 }
    );
  }
}
