import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const scans = await prisma.scanLog.findMany({
      take: 50,
      orderBy: { scannedAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true },
        },
        checkpoint: {
          select: { id: true, name: true },
        },
        tour: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(scans);
  } catch (error) {
    console.error("Failed to fetch scans:", error);
    return NextResponse.json(
      { error: "Failed to fetch scans" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, tourId, checkpointId, latitude, longitude, notes } = body;

    if (!userId || !checkpointId) {
      return NextResponse.json(
        { error: "userId and checkpointId are required" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Verify checkpoint exists
    const checkpoint = await prisma.checkpoint.findUnique({
      where: { id: checkpointId },
    });
    if (!checkpoint) {
      return NextResponse.json(
        { error: "Checkpoint not found" },
        { status: 404 }
      );
    }

    // Verify tour exists if provided
    if (tourId) {
      const tour = await prisma.tour.findUnique({ where: { id: tourId } });
      if (!tour) {
        return NextResponse.json(
          { error: "Tour not found" },
          { status: 404 }
        );
      }
    }

    const scan = await prisma.scanLog.create({
      data: {
        userId,
        tourId: tourId || null,
        checkpointId,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        notes,
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
        checkpoint: {
          select: { id: true, name: true },
        },
        tour: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(scan, { status: 201 });
  } catch (error) {
    console.error("Failed to record scan:", error);
    return NextResponse.json(
      { error: "Failed to record scan" },
      { status: 500 }
    );
  }
}
