import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const checkpoints = await prisma.checkpoint.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        location: {
          select: { id: true, name: true },
        },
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
    const body = await request.json();
    const { name, locationId, instructions, latitude, longitude } = body;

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

    const checkpoint = await prisma.checkpoint.create({
      data: {
        name,
        locationId,
        instructions,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
      include: {
        location: {
          select: { id: true, name: true },
        },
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
