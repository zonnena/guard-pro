import { prisma } from "@/lib/db";
import { startOfDay, endOfDay } from "date-fns";
import {
  formatDate,
  formatDateShort,
  type DarData,
} from "./pdf-utils";

/**
 * Generate a Daily Activity Report data structure for a given property and
 * date.  The returned plain object can be serialised to JSON or handed to a
 * PDF renderer on the client side.
 */
export async function generateDarData(
  propertyId: string,
  date: Date,
): Promise<DarData> {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  // ------------------------------------------------------------------
  // 1. Property
  // ------------------------------------------------------------------
  const property = await prisma.property.findUniqueOrThrow({
    where: { id: propertyId },
  });

  // ------------------------------------------------------------------
  // 2. Shifts that started on this day at this property
  // ------------------------------------------------------------------
  const shifts = await prisma.shift.findMany({
    where: {
      propertyId,
      startedAt: { gte: dayStart, lte: dayEnd },
    },
    include: { user: true },
    orderBy: { startedAt: "asc" },
  });

  const shiftIds = shifts.map((s) => s.id);

  // ------------------------------------------------------------------
  // 3. Scan logs linked to those shifts
  // ------------------------------------------------------------------
  const scans = await prisma.scanLog.findMany({
    where: { shiftId: { in: shiftIds } },
    include: {
      checkpoint: true,
      user: true,
    },
    orderBy: { scannedAt: "asc" },
  });

  // ------------------------------------------------------------------
  // 4. Incidents created on this day at this property
  // ------------------------------------------------------------------
  const incidents = await prisma.incident.findMany({
    where: {
      propertyId,
      createdAt: { gte: dayStart, lte: dayEnd },
    },
    include: { reporter: true },
    orderBy: { createdAt: "asc" },
  });

  // ------------------------------------------------------------------
  // 5. Build DarData
  // ------------------------------------------------------------------
  const darData: DarData = {
    propertyName: property.name,
    propertyAddress: property.address,
    date: formatDateShort(date),
    generatedAt: formatDate(new Date()),

    shifts: shifts.map((s) => ({
      officerName: s.user.name,
      startedAt: formatDate(s.startedAt),
      endedAt: s.endedAt ? formatDate(s.endedAt) : null,
      status: s.status,
    })),

    scans: scans.map((s) => ({
      checkpointName: s.checkpoint.name,
      officerName: s.user.name,
      scannedAt: formatDate(s.scannedAt),
      isVerified: s.isVerified,
    })),

    incidents: incidents.map((i) => ({
      title: i.title,
      description: i.description,
      severity: i.severity,
      status: i.status,
      category: i.category,
      urgency: i.urgency,
      reportedBy: i.reporter.name,
      createdAt: formatDate(i.createdAt),
      closedAt: i.closedAt ? formatDate(i.closedAt) : null,
    })),

    totalScans: scans.length,
    totalIncidents: incidents.length,
    totalShifts: shifts.length,
  };

  return darData;
}
