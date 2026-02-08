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

    // Calculate date range: last 24 hours
    const now = new Date();
    const twentyFourHoursAgo = new Date(now);
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Build a where clause that applies tenant filtering through checkpoint relation
    // Since ScanLog doesn't have propertyId/companyId directly, we filter through checkpoint
    const checkpointFilter: Record<string, unknown> = {};
    if (filter.propertyId) {
      checkpointFilter.checkpoint = { propertyId: filter.propertyId };
    } else if (filter.companyId) {
      checkpointFilter.checkpoint = {
        property: { companyId: filter.companyId },
      };
    }

    const scanLogs = await prisma.scanLog.findMany({
      where: {
        scannedAt: { gte: twentyFourHoursAgo },
        ...checkpointFilter,
      },
      select: {
        scannedAt: true,
      },
    });

    // Group by hour (0-23) and produce 24 entries
    const hourCounts: Record<number, number> = {};
    for (let h = 0; h < 24; h++) {
      hourCounts[h] = 0;
    }

    for (const scan of scanLogs) {
      const hour = new Date(scan.scannedAt).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    }

    const result = Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, "0")}:00`,
      count: hourCounts[i] || 0,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch scans per hour analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch scans per hour analytics" },
      { status: 500 }
    );
  }
}
