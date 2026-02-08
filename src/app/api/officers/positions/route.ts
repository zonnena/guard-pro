import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  // Get latest GPS position for each active officer
  const activeShifts = await prisma.shift.findMany({
    where: { status: "ACTIVE" },
    include: {
      user: { select: { id: true, name: true } },
      property: { select: { name: true } },
      gpsLogs: {
        orderBy: { timestamp: "desc" },
        take: 1,
      },
    },
  });

  const positions = activeShifts.map((shift) => ({
    userId: shift.userId,
    userName: shift.user.name,
    propertyName: shift.property.name,
    shiftId: shift.id,
    lat: shift.gpsLogs[0]?.lat ?? shift.startLat,
    lng: shift.gpsLogs[0]?.lng ?? shift.startLng,
    lastUpdate: shift.gpsLogs[0]?.timestamp ?? shift.startedAt,
  }));

  return NextResponse.json(positions);
}
