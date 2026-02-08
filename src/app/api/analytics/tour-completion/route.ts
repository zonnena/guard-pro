import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const filter = getTenantFilter(session);

    // Calculate date range: last 7 days
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Get all active tours (with tenant filter)
    const activeTours = await prisma.tour.findMany({
      where: { active: true, ...filter },
      select: { id: true },
    });

    const totalActiveTours = activeTours.length;
    const activeTourIds = activeTours.map((t) => t.id);

    // Get scan logs from last 7 days for these tours
    const scanLogs = await prisma.scanLog.findMany({
      where: {
        scannedAt: { gte: sevenDaysAgo },
        tourId: { in: activeTourIds.length > 0 ? activeTourIds : ["__none__"] },
      },
      select: {
        scannedAt: true,
        tourId: true,
      },
    });

    // Group scans by day and count distinct tours with at least 1 scan
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result: { date: string; completed: number; total: number }[] = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date(sevenDaysAgo);
      day.setDate(day.getDate() + i);
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const dayScans = scanLogs.filter((s) => {
        const t = new Date(s.scannedAt);
        return t >= dayStart && t <= dayEnd;
      });

      // Count distinct tours that had at least 1 scan this day
      const uniqueTourIds = new Set(
        dayScans.filter((s) => s.tourId).map((s) => s.tourId)
      );

      result.push({
        date: dayNames[dayStart.getDay()],
        completed: uniqueTourIds.size,
        total: totalActiveTours,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch tour completion analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch tour completion analytics" },
      { status: 500 }
    );
  }
}
