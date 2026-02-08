import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const tour = await prisma.tour.findUnique({
      where: { id },
      include: {
        location: true,
        checkpoints: {
          orderBy: { sortOrder: "asc" },
          include: {
            checkpoint: true,
          },
        },
      },
    });

    if (!tour) {
      return NextResponse.json(
        { error: "Tour not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(tour);
  } catch (error) {
    console.error("Failed to fetch tour:", error);
    return NextResponse.json(
      { error: "Failed to fetch tour" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { checkpointIds, ...tourData } = body;

    const existing = await prisma.tour.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Tour not found" },
        { status: 404 }
      );
    }

    if (tourData.durationMin !== undefined) {
      tourData.durationMin = parseInt(tourData.durationMin);
    }

    const tour = await prisma.$transaction(async (tx) => {
      // Update the tour fields
      await tx.tour.update({
        where: { id },
        data: tourData,
      });

      // If checkpointIds provided, replace all TourCheckpoint records
      if (checkpointIds && Array.isArray(checkpointIds)) {
        await tx.tourCheckpoint.deleteMany({
          where: { tourId: id },
        });

        if (checkpointIds.length > 0) {
          await tx.tourCheckpoint.createMany({
            data: checkpointIds.map((checkpointId: string, index: number) => ({
              tourId: id,
              checkpointId,
              sortOrder: index + 1,
            })),
          });
        }
      }

      // Return the updated tour with all relations
      return tx.tour.findUnique({
        where: { id },
        include: {
          location: true,
          checkpoints: {
            orderBy: { sortOrder: "asc" },
            include: {
              checkpoint: true,
            },
          },
        },
      });
    });

    return NextResponse.json(tour);
  } catch (error) {
    console.error("Failed to update tour:", error);
    return NextResponse.json(
      { error: "Failed to update tour" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.tour.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Tour not found" },
        { status: 404 }
      );
    }

    await prisma.tour.updateMany({ where: { id }, data: { active: false } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete tour:", error);
    return NextResponse.json(
      { error: "Failed to delete tour" },
      { status: 500 }
    );
  }
}
