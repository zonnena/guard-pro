import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * GET /api/agent/insights
 * Returns a pre-computed security briefing without calling the LLM.
 * Fast endpoint that aggregates key metrics for the dashboard widget.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last2h = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  const [
    openIncidents,
    criticalIncidents,
    staleCritical,
    activeShifts,
    scans24h,
    abandonedShifts,
    pendingTasks,
    urgentTasks,
    totalCheckpoints,
    scannedCheckpoints,
  ] = await Promise.all([
    prisma.incident.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.incident.count({
      where: { severity: { in: ["HIGH", "CRITICAL"] }, status: { in: ["OPEN", "IN_PROGRESS"] } },
    }),
    prisma.incident.count({
      where: {
        severity: { in: ["HIGH", "CRITICAL"] },
        status: { in: ["OPEN", "IN_PROGRESS"] },
        createdAt: { lte: last2h },
      },
    }),
    prisma.shift.count({ where: { status: "ACTIVE" } }),
    prisma.scanLog.count({ where: { scannedAt: { gte: last24h } } }),
    prisma.shift.count({ where: { status: "ABANDONED", startedAt: { gte: last24h } } }),
    prisma.task.count({ where: { status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    prisma.task.count({ where: { priority: "URGENT", status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    prisma.checkpoint.count({ where: { active: true } }),
    prisma.scanLog.findMany({
      where: { scannedAt: { gte: last24h } },
      select: { checkpointId: true },
      distinct: ["checkpointId"],
    }),
  ]);

  const coveragePct = totalCheckpoints > 0
    ? Math.round((scannedCheckpoints.length / totalCheckpoints) * 100)
    : 0;

  // Build insights array
  const insights: { type: string; severity: string; message: string }[] = [];

  if (staleCritical > 0) {
    insights.push({
      type: "critical",
      severity: "CRITICAL",
      message: `${staleCritical} HIGH/CRITICAL incident${staleCritical > 1 ? "s" : ""} unresolved for 2+ hours`,
    });
  }

  if (abandonedShifts > 0) {
    insights.push({
      type: "warning",
      severity: "HIGH",
      message: `${abandonedShifts} abandoned shift${abandonedShifts > 1 ? "s" : ""} in the last 24h`,
    });
  }

  if (coveragePct < 50 && totalCheckpoints > 0) {
    insights.push({
      type: "warning",
      severity: "MEDIUM",
      message: `Patrol coverage is ${coveragePct}% — ${totalCheckpoints - scannedCheckpoints.length} checkpoints not scanned today`,
    });
  }

  if (urgentTasks > 0) {
    insights.push({
      type: "warning",
      severity: "HIGH",
      message: `${urgentTasks} URGENT task${urgentTasks > 1 ? "s" : ""} pending`,
    });
  }

  if (activeShifts === 0) {
    insights.push({
      type: "warning",
      severity: "MEDIUM",
      message: "No guards currently on active shift",
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: "ok",
      severity: "LOW",
      message: "All systems operational — no issues detected",
    });
  }

  return NextResponse.json({
    timestamp: now.toISOString(),
    stats: {
      openIncidents,
      criticalIncidents,
      staleCritical,
      activeShifts,
      scans24h,
      abandonedShifts,
      pendingTasks,
      urgentTasks,
      coveragePct,
    },
    insights,
  });
}
