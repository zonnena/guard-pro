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
