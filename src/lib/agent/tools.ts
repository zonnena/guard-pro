/**
 * Agent tool definitions and execution engine.
 * Each tool queries Prisma and returns structured data for the AI agent.
 */

import { prisma } from "@/lib/db";
import type Anthropic from "@anthropic-ai/sdk";

// ---------------------------------------------------------------------------
// Tool definitions (Anthropic format)
// ---------------------------------------------------------------------------

export const AGENT_TOOLS: Anthropic.Tool[] = [
  {
    name: "get_dashboard_stats",
    description:
      "Get an overview of the system: counts of locations, properties, tours, open incidents, active guards, recent scans, pending tasks, and active shifts.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
  {
    name: "search_incidents",
    description:
      "Search and filter incidents. Can filter by status, severity, category, and limit results.",
    input_schema: {
      type: "object" as const,
      properties: {
        status: {
          type: "string",
          enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
          description: "Filter by incident status.",
        },
        severity: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
          description: "Filter by severity level.",
        },
        category: {
          type: "string",
          enum: ["SECURITY", "MAINTENANCE", "PARKING"],
          description: "Filter by category.",
        },
        limit: {
          type: "number",
          description: "Max results to return (default 20).",
        },
      },
      required: [],
    },
  },
  {
    name: "list_guards",
    description:
      "List active guard users with their role, email, phone, and current shift status.",
    input_schema: {
      type: "object" as const,
      properties: {
        onDutyOnly: {
          type: "boolean",
          description: "If true, only return guards with an active shift.",
        },
      },
      required: [],
    },
  },
  {
    name: "list_properties",
    description:
      "List active properties with checkpoint and tour counts.",
    input_schema: {
      type: "object" as const,
      properties: {
        search: {
          type: "string",
          description: "Search by property name.",
        },
      },
      required: [],
    },
  },
  {
    name: "list_tours",
    description:
      "List active tours with their checkpoint counts and associated property/location.",
    input_schema: {
      type: "object" as const,
      properties: {
        propertyId: {
          type: "string",
          description: "Filter by property ID.",
        },
      },
      required: [],
    },
  },
  {
    name: "list_tasks",
    description:
      "List tasks filtered by status, priority, or assignee.",
    input_schema: {
      type: "object" as const,
      properties: {
        status: {
          type: "string",
          enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
          description: "Filter by task status.",
        },
        priority: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
          description: "Filter by priority.",
        },
        limit: {
          type: "number",
          description: "Max results (default 20).",
        },
      },
      required: [],
    },
  },
  {
    name: "get_recent_scans",
    description:
      "Get the most recent checkpoint scan logs, with guard name, checkpoint, tour, and timestamp.",
    input_schema: {
      type: "object" as const,
      properties: {
        limit: {
          type: "number",
          description: "Number of scans to return (default 25).",
        },
      },
      required: [],
    },
  },
  {
    name: "get_active_shifts",
    description:
      "Get all currently active guard shifts, including guard name, property, and start time.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
  {
    name: "create_task",
    description:
      "Create a new task and assign it to a guard. Requires title, assignedTo (user ID), and priority.",
    input_schema: {
      type: "object" as const,
      properties: {
        title: {
          type: "string",
          description: "Task title.",
        },
        description: {
          type: "string",
          description: "Task description.",
        },
        assignedTo: {
          type: "string",
          description: "User ID of the assignee.",
        },
        priority: {
          type: "string",
          enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
          description: "Task priority (default MEDIUM).",
        },
        propertyId: {
          type: "string",
          description: "Optional property ID.",
        },
      },
      required: ["title", "assignedTo"],
    },
  },
  {
    name: "update_incident_status",
    description:
      "Update the status of an incident. Valid transitions: OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED.",
    input_schema: {
      type: "object" as const,
      properties: {
        incidentId: {
          type: "string",
          description: "The incident ID to update.",
        },
        status: {
          type: "string",
          enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
          description: "The new status.",
        },
        closingNotes: {
          type: "string",
          description: "Notes when resolving/closing an incident.",
        },
      },
      required: ["incidentId", "status"],
    },
  },
  {
    name: "get_parking_summary",
    description:
      "Get a summary of parking violations, permits, and vehicles.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
  {
    name: "analyze_patrol_coverage",
    description:
      "Analyze patrol coverage for a property: missed checkpoints, incomplete tours, scan gaps over 30 minutes, and coverage percentage for a given time window.",
    input_schema: {
      type: "object" as const,
      properties: {
        propertyId: {
          type: "string",
          description: "Property ID to analyze. If omitted, analyzes all properties.",
        },
        hoursBack: {
          type: "number",
          description: "Hours to look back (default 24).",
        },
      },
      required: [],
    },
  },
  {
    name: "get_guard_performance",
    description:
      "Get performance metrics for guards: total scans, avg scans per shift, incidents reported, tasks completed, patrol hours, and attendance rate.",
    input_schema: {
      type: "object" as const,
      properties: {
        guardId: {
          type: "string",
          description: "Specific guard user ID. If omitted, returns metrics for all guards.",
        },
        daysBack: {
          type: "number",
          description: "Days to look back (default 7).",
        },
      },
      required: [],
    },
  },
  {
    name: "get_shift_timeline",
    description:
      "Get a detailed timeline of events for a specific shift: scans, GPS logs, and incidents, ordered chronologically.",
    input_schema: {
      type: "object" as const,
      properties: {
        shiftId: {
          type: "string",
          description: "The shift ID to get the timeline for.",
        },
      },
      required: ["shiftId"],
    },
  },
  {
    name: "detect_anomalies",
    description:
      "Detect security anomalies: long patrol gaps (>30min), off-hours activity, rapid sequential scans (<30s apart), abandoned shifts, and unverified scans near geofence boundary.",
    input_schema: {
      type: "object" as const,
      properties: {
        hoursBack: {
          type: "number",
          description: "Hours to look back (default 24).",
        },
      },
      required: [],
    },
  },
];

// ---------------------------------------------------------------------------
// Tool executor
// ---------------------------------------------------------------------------

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function executeTool(
  name: string,
  input: Record<string, any>,
): Promise<string> {
  switch (name) {
    case "get_dashboard_stats":
      return await getDashboardStats();
    case "search_incidents":
      return await searchIncidents(input);
    case "list_guards":
      return await listGuards(input);
    case "list_properties":
      return await listProperties(input);
    case "list_tours":
      return await listTours(input);
    case "list_tasks":
      return await listTasks(input);
    case "get_recent_scans":
      return await getRecentScans(input);
    case "get_active_shifts":
      return await getActiveShifts();
    case "create_task":
      return await createTask(input);
    case "update_incident_status":
      return await updateIncidentStatus(input);
    case "get_parking_summary":
      return await getParkingSummary();
    case "analyze_patrol_coverage":
      return await analyzePatrolCoverage(input);
    case "get_guard_performance":
      return await getGuardPerformance(input);
    case "get_shift_timeline":
      return await getShiftTimeline(input);
    case "detect_anomalies":
      return await detectAnomalies(input);
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}

// ---------------------------------------------------------------------------
// Tool implementations
// ---------------------------------------------------------------------------

async function getDashboardStats(): Promise<string> {
  const [
    locationCount,
    propertyCount,
    tourCount,
    openIncidents,
    activeGuards,
    recentScanCount,
    pendingTasks,
    activeShifts,
    totalIncidents,
    highCriticalIncidents,
  ] = await Promise.all([
    prisma.location.count({ where: { active: true } }),
    prisma.property.count({ where: { active: true } }),
    prisma.tour.count({ where: { active: true } }),
    prisma.incident.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.user.count({ where: { role: "GUARD", active: true } }),
    prisma.scanLog.count({
      where: { scannedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    }),
    prisma.task.count({ where: { status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    prisma.shift.count({ where: { status: "ACTIVE" } }),
    prisma.incident.count(),
    prisma.incident.count({ where: { severity: { in: ["HIGH", "CRITICAL"] }, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
  ]);

  return JSON.stringify({
    locations: locationCount,
    properties: propertyCount,
    activeTours: tourCount,
    openIncidents,
    highCriticalIncidents,
    totalIncidents,
    activeGuards,
    scansLast24h: recentScanCount,
    pendingTasks,
    activeShifts,
  });
}

async function searchIncidents(input: Record<string, any>): Promise<string> {
  const where: any = {};
  if (input.status) where.status = input.status;
  if (input.severity) where.severity = input.severity;
  if (input.category) where.category = input.category;

  const incidents = await prisma.incident.findMany({
    where,
    take: input.limit || 20,
    orderBy: { createdAt: "desc" },
    include: {
      location: { select: { name: true } },
      property: { select: { name: true } },
      reporter: { select: { name: true, email: true } },
    },
  });

  return JSON.stringify(
    incidents.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description.slice(0, 200),
      severity: i.severity,
      status: i.status,
      category: i.category,
      urgency: i.urgency,
      location: i.location?.name || i.property?.name || "N/A",
      reporter: i.reporter.name,
      createdAt: i.createdAt.toISOString(),
    })),
  );
}

async function listGuards(input: Record<string, any>): Promise<string> {
  const guards = await prisma.user.findMany({
    where: { role: "GUARD", active: true },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      property: { select: { name: true } },
      shifts: {
        where: { status: "ACTIVE" },
        take: 1,
        select: { id: true, startedAt: true, property: { select: { name: true } } },
      },
    },
    orderBy: { name: "asc" },
  });

  const result = guards
    .filter((g) => !input.onDutyOnly || g.shifts.length > 0)
    .map((g) => ({
      id: g.id,
      name: g.name,
      email: g.email,
      phone: g.phone,
      property: g.property?.name || "Unassigned",
      onDuty: g.shifts.length > 0,
      currentShift: g.shifts[0]
        ? {
            startedAt: g.shifts[0].startedAt.toISOString(),
            property: g.shifts[0].property.name,
          }
        : null,
    }));

  return JSON.stringify(result);
}

async function listProperties(input: Record<string, any>): Promise<string> {
  const where: any = { active: true };
  if (input.search) {
    where.name = { contains: input.search };
  }

  const properties = await prisma.property.findMany({
    where,
    include: {
      _count: { select: { checkpoints: true, tours: true, incidents: true, shifts: true } },
      company: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  return JSON.stringify(
    properties.map((p) => ({
      id: p.id,
      name: p.name,
      address: p.address,
      company: p.company.name,
      checkpoints: p._count.checkpoints,
      tours: p._count.tours,
      incidents: p._count.incidents,
      activeShifts: p._count.shifts,
    })),
  );
}

async function listTours(input: Record<string, any>): Promise<string> {
  const where: any = { active: true };
  if (input.propertyId) where.propertyId = input.propertyId;

  const tours = await prisma.tour.findMany({
    where,
    include: {
      _count: { select: { checkpoints: true, scanLogs: true } },
      property: { select: { name: true } },
      location: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  return JSON.stringify(
    tours.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      durationMin: t.durationMin,
      location: t.property?.name || t.location?.name || "N/A",
      checkpoints: t._count.checkpoints,
      totalScans: t._count.scanLogs,
    })),
  );
}

async function listTasks(input: Record<string, any>): Promise<string> {
  const where: any = {};
  if (input.status) where.status = input.status;
  if (input.priority) where.priority = input.priority;

  const tasks = await prisma.task.findMany({
    where,
    take: input.limit || 20,
    orderBy: { createdAt: "desc" },
    include: {
      assignee: { select: { name: true, email: true } },
      property: { select: { name: true } },
    },
  });

  return JSON.stringify(
    tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description?.slice(0, 150),
      status: t.status,
      priority: t.priority,
      assignee: t.assignee.name,
      property: t.property?.name || "N/A",
      dueAt: t.dueAt?.toISOString() || null,
      completedAt: t.completedAt?.toISOString() || null,
      createdAt: t.createdAt.toISOString(),
    })),
  );
}

async function getRecentScans(input: Record<string, any>): Promise<string> {
  const scans = await prisma.scanLog.findMany({
    take: input.limit || 25,
    orderBy: { scannedAt: "desc" },
    include: {
      user: { select: { name: true } },
      checkpoint: { select: { name: true } },
      tour: { select: { name: true } },
    },
  });

  return JSON.stringify(
    scans.map((s) => ({
      id: s.id,
      guard: s.user.name,
      checkpoint: s.checkpoint.name,
      tour: s.tour?.name || "Manual scan",
      verified: s.isVerified,
      notes: s.notes,
      scannedAt: s.scannedAt.toISOString(),
    })),
  );
}

async function getActiveShifts(): Promise<string> {
  const shifts = await prisma.shift.findMany({
    where: { status: "ACTIVE" },
    include: {
      user: { select: { name: true, email: true } },
      property: { select: { name: true } },
      _count: { select: { scanLogs: true, gpsLogs: true } },
    },
    orderBy: { startedAt: "desc" },
  });

  return JSON.stringify(
    shifts.map((s) => ({
      id: s.id,
      guard: s.user.name,
      guardEmail: s.user.email,
      property: s.property.name,
      startedAt: s.startedAt.toISOString(),
      scans: s._count.scanLogs,
      gpsLogs: s._count.gpsLogs,
    })),
  );
}

async function createTask(input: Record<string, any>): Promise<string> {
  if (!input.title || !input.assignedTo) {
    return JSON.stringify({ error: "title and assignedTo are required" });
  }

  const user = await prisma.user.findUnique({ where: { id: input.assignedTo } });
  if (!user) {
    return JSON.stringify({ error: `User not found: ${input.assignedTo}` });
  }

  const task = await prisma.task.create({
    data: {
      title: input.title,
      description: input.description || null,
      priority: input.priority || "MEDIUM",
      assignee: { connect: { id: input.assignedTo } },
      ...(input.propertyId ? { property: { connect: { id: input.propertyId } } } : {}),
    },
    include: {
      assignee: { select: { name: true } },
    },
  });

  return JSON.stringify({
    success: true,
    task: {
      id: task.id,
      title: task.title,
      priority: task.priority,
      assignee: task.assignee.name,
      status: task.status,
    },
  });
}

async function updateIncidentStatus(input: Record<string, any>): Promise<string> {
  if (!input.incidentId || !input.status) {
    return JSON.stringify({ error: "incidentId and status are required" });
  }

  const incident = await prisma.incident.findUnique({ where: { id: input.incidentId } });
  if (!incident) {
    return JSON.stringify({ error: `Incident not found: ${input.incidentId}` });
  }

  const updated = await prisma.incident.update({
    where: { id: input.incidentId },
    data: {
      status: input.status,
      ...(input.closingNotes ? { closingNotes: input.closingNotes } : {}),
      ...((input.status === "RESOLVED" || input.status === "CLOSED")
        ? { closedAt: new Date() }
        : {}),
    },
  });

  return JSON.stringify({
    success: true,
    incident: {
      id: updated.id,
      title: updated.title,
      previousStatus: incident.status,
      newStatus: updated.status,
    },
  });
}

// ---------------------------------------------------------------------------
// Advanced analytical tools
// ---------------------------------------------------------------------------

async function analyzePatrolCoverage(input: Record<string, any>): Promise<string> {
  const hoursBack = input.hoursBack || 24;
  const since = new Date(Date.now() - hoursBack * 60 * 60 * 1000);

  const propertyWhere: any = { active: true };
  if (input.propertyId) propertyWhere.id = input.propertyId;

  const properties = await prisma.property.findMany({
    where: propertyWhere,
    include: {
      checkpoints: { where: { active: true }, select: { id: true, name: true } },
      tours: {
        where: { active: true },
        include: {
          checkpoints: {
            include: { checkpoint: { select: { id: true, name: true } } },
            orderBy: { sortOrder: "asc" },
          },
        },
      },
    },
  });

  const results = [];

  for (const property of properties) {
    const totalCheckpoints = property.checkpoints.length;
    const checkpointIds = property.checkpoints.map((c) => c.id);

    // Get scans in the time window for this property's checkpoints
    const scans = await prisma.scanLog.findMany({
      where: {
        checkpointId: { in: checkpointIds },
        scannedAt: { gte: since },
      },
      orderBy: { scannedAt: "asc" },
      select: { checkpointId: true, scannedAt: true, tourId: true, userId: true },
    });

    // Which checkpoints were scanned
    const scannedCheckpointIds = new Set(scans.map((s) => s.checkpointId));
    const missedCheckpoints = property.checkpoints.filter(
      (c) => !scannedCheckpointIds.has(c.id),
    );

    // Detect scan gaps > 30 minutes
    const gaps: { from: string; to: string; durationMin: number }[] = [];
    for (let i = 1; i < scans.length; i++) {
      const diff = scans[i].scannedAt.getTime() - scans[i - 1].scannedAt.getTime();
      const diffMin = diff / (1000 * 60);
      if (diffMin > 30) {
        gaps.push({
          from: scans[i - 1].scannedAt.toISOString(),
          to: scans[i].scannedAt.toISOString(),
          durationMin: Math.round(diffMin),
        });
      }
    }

    // Tour completions
    const tourAnalysis = property.tours.map((tour) => {
      const tourCheckpointIds = tour.checkpoints.map((tc) => tc.checkpoint.id);
      const tourScans = scans.filter((s) => s.tourId === tour.id);
      const scannedInTour = new Set(tourScans.map((s) => s.checkpointId));
      const completedCheckpoints = tourCheckpointIds.filter((id) => scannedInTour.has(id));
      return {
        tourName: tour.name,
        totalCheckpoints: tourCheckpointIds.length,
        completedCheckpoints: completedCheckpoints.length,
        completionPct: tourCheckpointIds.length
          ? Math.round((completedCheckpoints.length / tourCheckpointIds.length) * 100)
          : 0,
      };
    });

    results.push({
      property: property.name,
      propertyId: property.id,
      totalCheckpoints,
      scannedCheckpoints: scannedCheckpointIds.size,
      coveragePct: totalCheckpoints
        ? Math.round((scannedCheckpointIds.size / totalCheckpoints) * 100)
        : 0,
      missedCheckpoints: missedCheckpoints.map((c) => c.name),
      scanGaps: gaps.slice(0, 10),
      totalScans: scans.length,
      tourAnalysis,
    });
  }

  return JSON.stringify(results);
}

async function getGuardPerformance(input: Record<string, any>): Promise<string> {
  const daysBack = input.daysBack || 7;
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);

  const guardWhere: any = { role: "GUARD", active: true };
  if (input.guardId) guardWhere.id = input.guardId;

  const guards = await prisma.user.findMany({
    where: guardWhere,
    select: {
      id: true,
      name: true,
      email: true,
      shifts: {
        where: { startedAt: { gte: since } },
        select: { id: true, startedAt: true, endedAt: true, status: true },
      },
      scanLogs: {
        where: { scannedAt: { gte: since } },
        select: { id: true },
      },
      incidents: {
        where: { createdAt: { gte: since } },
        select: { id: true, severity: true },
      },
      tasks: {
        where: { updatedAt: { gte: since } },
        select: { id: true, status: true },
      },
    },
  });

  const metrics = guards.map((guard) => {
    const totalShifts = guard.shifts.length;
    const completedShifts = guard.shifts.filter((s) => s.status === "COMPLETED").length;
    const abandonedShifts = guard.shifts.filter((s) => s.status === "ABANDONED").length;

    // Calculate total patrol hours
    let totalPatrolMs = 0;
    for (const shift of guard.shifts) {
      const end = shift.endedAt || new Date();
      totalPatrolMs += end.getTime() - shift.startedAt.getTime();
    }
    const patrolHours = Math.round((totalPatrolMs / (1000 * 60 * 60)) * 10) / 10;

    const totalScans = guard.scanLogs.length;
    const avgScansPerShift = totalShifts ? Math.round(totalScans / totalShifts) : 0;

    const tasksCompleted = guard.tasks.filter((t) => t.status === "COMPLETED").length;
    const tasksPending = guard.tasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS").length;

    return {
      guardId: guard.id,
      name: guard.name,
      email: guard.email,
      totalShifts,
      completedShifts,
      abandonedShifts,
      attendanceRate: totalShifts
        ? Math.round((completedShifts / totalShifts) * 100)
        : 0,
      totalScans,
      avgScansPerShift,
      patrolHours,
      incidentsReported: guard.incidents.length,
      highCriticalIncidents: guard.incidents.filter(
        (i) => i.severity === "HIGH" || i.severity === "CRITICAL",
      ).length,
      tasksCompleted,
      tasksPending,
    };
  });

  return JSON.stringify(metrics);
}

async function getShiftTimeline(input: Record<string, any>): Promise<string> {
  if (!input.shiftId) {
    return JSON.stringify({ error: "shiftId is required" });
  }

  const shift = await prisma.shift.findUnique({
    where: { id: input.shiftId },
    include: {
      user: { select: { name: true, email: true } },
      property: { select: { name: true } },
      scanLogs: {
        orderBy: { scannedAt: "asc" },
        include: {
          checkpoint: { select: { name: true } },
          tour: { select: { name: true } },
        },
      },
      gpsLogs: {
        orderBy: { timestamp: "asc" },
        select: { lat: true, lng: true, accuracy: true, timestamp: true },
      },
    },
  });

  if (!shift) {
    return JSON.stringify({ error: `Shift not found: ${input.shiftId}` });
  }

  // Get incidents reported during this shift's time window
  const incidents = await prisma.incident.findMany({
    where: {
      reportedBy: shift.userId,
      createdAt: {
        gte: shift.startedAt,
        ...(shift.endedAt ? { lte: shift.endedAt } : {}),
      },
    },
    select: {
      id: true,
      title: true,
      severity: true,
      status: true,
      createdAt: true,
    },
  });

  // Build unified timeline
  type TimelineEvent = { time: string; type: string; detail: string };
  const timeline: TimelineEvent[] = [];

  timeline.push({
    time: shift.startedAt.toISOString(),
    type: "shift_start",
    detail: `Shift started at ${shift.property.name}`,
  });

  for (const scan of shift.scanLogs) {
    timeline.push({
      time: scan.scannedAt.toISOString(),
      type: "scan",
      detail: `Scanned ${scan.checkpoint.name}${scan.tour ? ` (Tour: ${scan.tour.name})` : ""}${scan.isVerified ? " [verified]" : " [unverified]"}`,
    });
  }

  for (const incident of incidents) {
    timeline.push({
      time: incident.createdAt.toISOString(),
      type: "incident",
      detail: `Reported: ${incident.title} [${incident.severity}]`,
    });
  }

  if (shift.endedAt) {
    timeline.push({
      time: shift.endedAt.toISOString(),
      type: "shift_end",
      detail: `Shift ended (${shift.status})`,
    });
  }

  // Sort by time
  timeline.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  const durationMs = (shift.endedAt || new Date()).getTime() - shift.startedAt.getTime();
  const durationHrs = Math.round((durationMs / (1000 * 60 * 60)) * 10) / 10;

  return JSON.stringify({
    shiftId: shift.id,
    guard: shift.user.name,
    property: shift.property.name,
    status: shift.status,
    startedAt: shift.startedAt.toISOString(),
    endedAt: shift.endedAt?.toISOString() || null,
    durationHours: durationHrs,
    totalScans: shift.scanLogs.length,
    totalGpsLogs: shift.gpsLogs.length,
    incidentsDuringShift: incidents.length,
    timeline,
  });
}

async function detectAnomalies(input: Record<string, any>): Promise<string> {
  const hoursBack = input.hoursBack || 24;
  const since = new Date(Date.now() - hoursBack * 60 * 60 * 1000);

  type Anomaly = { type: string; severity: string; detail: string; timestamp: string };
  const anomalies: Anomaly[] = [];

  // 1. Long patrol gaps (>30 min between scans for same user)
  const recentScans = await prisma.scanLog.findMany({
    where: { scannedAt: { gte: since } },
    orderBy: { scannedAt: "asc" },
    include: { user: { select: { name: true } } },
  });

  const scansByUser = new Map<string, typeof recentScans>();
  for (const scan of recentScans) {
    const list = scansByUser.get(scan.userId) || [];
    list.push(scan);
    scansByUser.set(scan.userId, list);
  }

  for (const [, userScans] of scansByUser) {
    for (let i = 1; i < userScans.length; i++) {
      const gapMs = userScans[i].scannedAt.getTime() - userScans[i - 1].scannedAt.getTime();
      const gapMin = gapMs / (1000 * 60);
      if (gapMin > 30) {
        anomalies.push({
          type: "long_patrol_gap",
          severity: gapMin > 60 ? "HIGH" : "MEDIUM",
          detail: `${userScans[i].user.name}: ${Math.round(gapMin)} min gap between scans`,
          timestamp: userScans[i - 1].scannedAt.toISOString(),
        });
      }
    }
  }

  // 2. Rapid sequential scans (<30 seconds apart — possible scan rushing)
  for (const [, userScans] of scansByUser) {
    for (let i = 1; i < userScans.length; i++) {
      const gapMs = userScans[i].scannedAt.getTime() - userScans[i - 1].scannedAt.getTime();
      const gapSec = gapMs / 1000;
      if (gapSec < 30 && gapSec > 0) {
        anomalies.push({
          type: "rapid_scan",
          severity: "MEDIUM",
          detail: `${userScans[i].user.name}: Scanned 2 checkpoints ${Math.round(gapSec)}s apart (possible rush)`,
          timestamp: userScans[i].scannedAt.toISOString(),
        });
      }
    }
  }

  // 3. Abandoned shifts
  const abandonedShifts = await prisma.shift.findMany({
    where: {
      status: "ABANDONED",
      startedAt: { gte: since },
    },
    include: {
      user: { select: { name: true } },
      property: { select: { name: true } },
    },
  });

  for (const shift of abandonedShifts) {
    anomalies.push({
      type: "abandoned_shift",
      severity: "HIGH",
      detail: `${shift.user.name} abandoned shift at ${shift.property.name}`,
      timestamp: shift.startedAt.toISOString(),
    });
  }

  // 4. Off-hours scans (between 00:00 and 05:00 — configurable)
  const offHourScans = recentScans.filter((s) => {
    const hour = s.scannedAt.getHours();
    return hour >= 0 && hour < 5;
  });
  if (offHourScans.length > 0) {
    const guardNames = [...new Set(offHourScans.map((s) => s.user.name))];
    anomalies.push({
      type: "off_hours_activity",
      severity: "LOW",
      detail: `${offHourScans.length} scans during off-hours (00:00-05:00) by ${guardNames.join(", ")}`,
      timestamp: offHourScans[0].scannedAt.toISOString(),
    });
  }

  // 5. Unresolved HIGH/CRITICAL incidents older than 2 hours
  const staleIncidents = await prisma.incident.findMany({
    where: {
      severity: { in: ["HIGH", "CRITICAL"] },
      status: { in: ["OPEN", "IN_PROGRESS"] },
      createdAt: { lte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    },
    select: { id: true, title: true, severity: true, createdAt: true },
  });

  for (const incident of staleIncidents) {
    const ageHrs = Math.round(
      (Date.now() - incident.createdAt.getTime()) / (1000 * 60 * 60),
    );
    anomalies.push({
      type: "stale_critical_incident",
      severity: "CRITICAL",
      detail: `${incident.severity} incident "${incident.title}" unresolved for ${ageHrs}h`,
      timestamp: incident.createdAt.toISOString(),
    });
  }

  // Sort by severity priority
  const severityOrder: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  anomalies.sort((a, b) => (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4));

  return JSON.stringify({
    totalAnomalies: anomalies.length,
    critical: anomalies.filter((a) => a.severity === "CRITICAL").length,
    high: anomalies.filter((a) => a.severity === "HIGH").length,
    medium: anomalies.filter((a) => a.severity === "MEDIUM").length,
    low: anomalies.filter((a) => a.severity === "LOW").length,
    anomalies: anomalies.slice(0, 30),
  });
}

async function getParkingSummary(): Promise<string> {
  const [
    openViolations,
    totalViolations,
    activePermits,
    totalVehicles,
    recentViolations,
  ] = await Promise.all([
    prisma.parkingViolation.count({ where: { status: { in: ["OPEN", "WARNING"] } } }),
    prisma.parkingViolation.count(),
    prisma.parkingPermit.count({ where: { active: true } }),
    prisma.vehicle.count({ where: { active: true } }),
    prisma.parkingViolation.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        property: { select: { name: true } },
        reporter: { select: { name: true } },
      },
    }),
  ]);

  return JSON.stringify({
    openViolations,
    totalViolations,
    activePermits,
    registeredVehicles: totalVehicles,
    recentViolations: recentViolations.map((v) => ({
      id: v.id,
      plate: v.licensePlate,
      type: v.violationType,
      status: v.status,
      property: v.property.name,
      reporter: v.reporter.name,
      createdAt: v.createdAt.toISOString(),
    })),
  });
}
