import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { isWithinRadius } from "@/lib/gps-utils";
import { eventBus } from "@/lib/event-emitter";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const scans = await prisma.scanLog.findMany({
      take: 50,
      orderBy: { scannedAt: "desc" },
      include: {
        user: { select: { id: true, name: true } },
        checkpoint: { select: { id: true, name: true } },
        tour: { select: { id: true, name: true } },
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
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    // Support batch sync (array of scans)
    const items = Array.isArray(body) ? body : [body];
    const results = [];

    for (const item of items) {
      const { userId, tourId, checkpointId, latitude, longitude, notes, shiftId, deviceId } = item;

      if (!userId || !checkpointId) {
        if (!Array.isArray(body)) {
          return NextResponse.json(
            { error: "Missing required fields: userId, checkpointId" },
            { status: 400 }
          );
        }
        continue;
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) continue;

      const checkpoint = await prisma.checkpoint.findUnique({
        where: { id: checkpointId },
        include: { property: { select: { gpsRadius: true } } },
      });
      if (!checkpoint) continue;

      if (tourId) {
        const tour = await prisma.tour.findUnique({ where: { id: tourId } });
        if (!tour) continue;
      }

      // GPS verification
      let isVerified = false;
      const scanLat = latitude ? parseFloat(String(latitude)) : null;
      const scanLng = longitude ? parseFloat(String(longitude)) : null;

      if (
        scanLat != null &&
        scanLng != null &&
        checkpoint.latitude != null &&
        checkpoint.longitude != null
      ) {
        const radius =
          checkpoint.gpsRadius ??
          checkpoint.property?.gpsRadius ??
          50;
        isVerified = isWithinRadius(
          scanLat,
          scanLng,
          checkpoint.latitude,
          checkpoint.longitude,
          radius
        );
      }

      const scan = await prisma.scanLog.create({
        data: {
          user: { connect: { id: userId } },
          ...(tourId ? { tour: { connect: { id: tourId } } } : {}),
          checkpoint: { connect: { id: checkpointId } },
          latitude: scanLat,
          longitude: scanLng,
          notes: notes || null,
          isVerified,
          deviceId: deviceId || null,
          ...(shiftId ? { shift: { connect: { id: shiftId } } } : {}),
        },
        include: {
          user: { select: { id: true, name: true } },
          checkpoint: { select: { id: true, name: true } },
          tour: { select: { id: true, name: true } },
        },
      });

      results.push(scan);
      eventBus.emit("scan", scan);
    }

    if (results.length === 1) {
      return NextResponse.json(results[0], { status: 201 });
    }
    return NextResponse.json(results, { status: 201 });
  } catch (error) {
    console.error("Failed to record scan:", error);
    return NextResponse.json(
      { error: "Failed to record scan" },
      { status: 500 }
    );
  }
}
