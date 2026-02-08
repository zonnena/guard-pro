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

    // Incidents have propertyId directly, so the tenant filter applies directly
    const incidents = await prisma.incident.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        ...filter,
      },
      select: {
        createdAt: true,
        severity: true,
      },
    });

    // Group by day and severity
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

    const result: {
      date: string;
      LOW: number;
      MEDIUM: number;
      HIGH: number;
      CRITICAL: number;
    }[] = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date(sevenDaysAgo);
      day.setDate(day.getDate() + i);
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const dayIncidents = incidents.filter((inc) => {
        const t = new Date(inc.createdAt);
        return t >= dayStart && t <= dayEnd;
      });

      const entry: {
        date: string;
        LOW: number;
        MEDIUM: number;
        HIGH: number;
        CRITICAL: number;
      } = {
        date: dayNames[dayStart.getDay()],
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0,
      };

      for (const inc of dayIncidents) {
        if (severities.includes(inc.severity as (typeof severities)[number])) {
          entry[inc.severity as (typeof severities)[number]]++;
        }
      }

      result.push(entry);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch incident trends analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch incident trends analytics" },
      { status: 500 }
    );
  }
}
