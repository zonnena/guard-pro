import { prisma } from "@/lib/db";
import { startOfDay, endOfDay, differenceInMinutes } from "date-fns";
import {
  formatDateShort,
  formatTime,
  type CheckpointTimelineData,
} from "./pdf-utils";

/** Minimum gap (in minutes) between consecutive scans before it counts. */
const GAP_THRESHOLD_MINUTES = 30;

/**
 * Generate checkpoint-timeline report data for a property on a given date.
 *
 * For each checkpoint the report includes:
 *  - Expected scans: number of tours that include the checkpoint multiplied by
 *    the number of active shifts on that day (each tour is assumed to run once
 *    per shift).
 *  - Actual scans recorded that day.
 *  - Time gaps > 30 minutes between consecutive scans.
 */
export async function generateCheckpointTimelineData(
  propertyId: string,
  date: Date,
): Promise<CheckpointTimelineData> {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  // ------------------------------------------------------------------
  // 1. Property
  // ------------------------------------------------------------------
  const property = await prisma.property.findUniqueOrThrow({
    where: { id: propertyId },
  });

  // ------------------------------------------------------------------
  // 2. All checkpoints that belong to this property
  // ------------------------------------------------------------------
  const checkpoints = await prisma.checkpoint.findMany({
    where: { propertyId, active: true },
    include: {
      tourCheckpoints: true,
      scanLogs: {
        where: {
          scannedAt: { gte: dayStart, lte: dayEnd },
        },
        include: { user: true },
        orderBy: { scannedAt: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  // ------------------------------------------------------------------
  // 3. Count active shifts for the day (used for expected-scan calc)
  // ------------------------------------------------------------------
  const activeShiftCount = await prisma.shift.count({
    where: {
      propertyId,
      startedAt: { gte: dayStart, lte: dayEnd },
    },
  });

  // ------------------------------------------------------------------
  // 4. Build per-checkpoint data and detect gaps
  // ------------------------------------------------------------------
  const gaps: CheckpointTimelineData["gaps"] = [];
  let totalExpected = 0;
  let totalActual = 0;

  const checkpointData = checkpoints.map((cp) => {
    // Number of tours this checkpoint is part of
    const tourCount = cp.tourCheckpoints.length;
    // Each tour is assumed to run once per active shift
    const expected = tourCount * activeShiftCount;
    const actual = cp.scanLogs.length;

    totalExpected += expected;
    totalActual += actual;

    // Build scan entries
    const scans = cp.scanLogs.map((sl) => ({
      time: formatTime(sl.scannedAt),
      officerName: sl.user.name,
      isVerified: sl.isVerified,
    }));

    // Detect gaps between consecutive scans
    for (let i = 1; i < cp.scanLogs.length; i++) {
      const prev = cp.scanLogs[i - 1];
      const curr = cp.scanLogs[i];
      const gapMinutes = differenceInMinutes(curr.scannedAt, prev.scannedAt);

      if (gapMinutes >= GAP_THRESHOLD_MINUTES) {
        gaps.push({
          checkpointName: cp.name,
          lastScan: formatTime(prev.scannedAt),
          nextScan: formatTime(curr.scannedAt),
          gapMinutes,
        });
      }
    }

    return {
      name: cp.name,
      expected,
      actual,
      scans,
    };
  });

  // Sort gaps by duration descending so the worst appear first
  gaps.sort((a, b) => b.gapMinutes - a.gapMinutes);

  return {
    propertyName: property.name,
    date: formatDateShort(date),
    checkpoints: checkpointData,
    gaps,
    totalExpected,
    totalActual,
  };
}
