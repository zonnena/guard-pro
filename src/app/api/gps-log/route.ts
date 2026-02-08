import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const shiftId = searchParams.get("shiftId");
    const limit = parseInt(searchParams.get("limit") || "100");

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (shiftId) where.shiftId = shiftId;

    const logs = await prisma.gpsLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true } },
      },
      orderBy: { timestamp: "desc" },
      take: Math.min(limit, 500),
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error("Failed to fetch GPS logs:", error);
    return NextResponse.json(
      { error: "Failed to fetch GPS logs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Support batch sync (array of GPS logs)
  const logs = Array.isArray(body) ? body : [body];

  const created = [];
  for (const log of logs) {
    const { userId, shiftId, lat, lng, accuracy } = log;
    if (!userId || lat == null || lng == null) continue;

    const entry = await prisma.gpsLog.create({
      data: {
        user: { connect: { id: userId } },
        ...(shiftId ? { shift: { connect: { id: shiftId } } } : {}),
        lat,
        lng,
        accuracy: accuracy || null,
      },
    });
    created.push(entry);
  }

  return NextResponse.json(created, { status: 201 });
}
