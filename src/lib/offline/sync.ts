import { getAll, clearStore } from "./db";

interface ScanRecord {
  clientId: string;
  [key: string]: unknown;
}

interface IncidentRecord {
  clientId: string;
  [key: string]: unknown;
}

interface GpsLogRecord {
  clientId: string;
  [key: string]: unknown;
}

export async function syncAll(): Promise<{ scans: number; incidents: number; gpsLogs: number; errors: string[] }> {
  const errors: string[] = [];
  let syncedScans = 0;
  let syncedIncidents = 0;
  let syncedGpsLogs = 0;

  // Sync scans
  try {
    const scans = await getAll<ScanRecord>("scans");
    if (scans.length > 0) {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scans),
      });
      if (res.ok) {
        syncedScans = scans.length;
        await clearStore("scans");
      } else {
        errors.push(`Scan sync failed: ${res.status}`);
      }
    }
  } catch (e) {
    errors.push(`Scan sync error: ${e instanceof Error ? e.message : "unknown"}`);
  }

  // Sync incidents
  try {
    const incidents = await getAll<IncidentRecord>("incidents");
    if (incidents.length > 0) {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(incidents),
      });
      if (res.ok) {
        syncedIncidents = incidents.length;
        await clearStore("incidents");
      } else {
        errors.push(`Incident sync failed: ${res.status}`);
      }
    }
  } catch (e) {
    errors.push(`Incident sync error: ${e instanceof Error ? e.message : "unknown"}`);
  }

  // Sync GPS logs
  try {
    const gpsLogs = await getAll<GpsLogRecord>("gpsLogs");
    if (gpsLogs.length > 0) {
      const res = await fetch("/api/gps-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gpsLogs),
      });
      if (res.ok) {
        syncedGpsLogs = gpsLogs.length;
        await clearStore("gpsLogs");
      } else {
        errors.push(`GPS log sync failed: ${res.status}`);
      }
    }
  } catch (e) {
    errors.push(`GPS log sync error: ${e instanceof Error ? e.message : "unknown"}`);
  }

  return { scans: syncedScans, incidents: syncedIncidents, gpsLogs: syncedGpsLogs, errors };
}
