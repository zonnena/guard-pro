import { format } from "date-fns";

// ---------------------------------------------------------------------------
// Date formatting helpers
// ---------------------------------------------------------------------------

export function formatDate(date: Date): string {
  return format(date, "MMM dd, yyyy HH:mm");
}

export function formatDateShort(date: Date): string {
  return format(date, "MMM dd, yyyy");
}

export function formatTime(date: Date): string {
  return format(date, "HH:mm");
}

// ---------------------------------------------------------------------------
// Status / severity color mappings
// ---------------------------------------------------------------------------

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#22c55e",
  COMPLETED: "#3b82f6",
  ABANDONED: "#ef4444",
  OPEN: "#f59e0b",
  IN_PROGRESS: "#3b82f6",
  IN_REVIEW: "#8b5cf6",
  RESOLVED: "#22c55e",
  CLOSED: "#6b7280",
  PENDING: "#f59e0b",
  CANCELLED: "#6b7280",
  WARNING: "#f59e0b",
  TOW: "#ef4444",
};

const SEVERITY_COLORS: Record<string, string> = {
  LOW: "#22c55e",
  MEDIUM: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

export function getStatusColor(status: string): string {
  return STATUS_COLORS[status.toUpperCase()] ?? "#6b7280";
}

export function getSeverityColor(severity: string): string {
  return SEVERITY_COLORS[severity.toUpperCase()] ?? "#6b7280";
}

// ---------------------------------------------------------------------------
// Report data interfaces
// ---------------------------------------------------------------------------

export interface DarData {
  propertyName: string;
  propertyAddress: string;
  date: string;
  generatedAt: string;
  shifts: {
    officerName: string;
    startedAt: string;
    endedAt: string | null;
    status: string;
  }[];
  scans: {
    checkpointName: string;
    officerName: string;
    scannedAt: string;
    isVerified: boolean;
  }[];
  incidents: {
    title: string;
    description: string;
    severity: string;
    status: string;
    category: string;
    urgency: string;
    reportedBy: string;
    createdAt: string;
    closedAt: string | null;
  }[];
  totalScans: number;
  totalIncidents: number;
  totalShifts: number;
}

export interface CheckpointTimelineData {
  propertyName: string;
  date: string;
  checkpoints: {
    name: string;
    expected: number;
    actual: number;
    scans: {
      time: string;
      officerName: string;
      isVerified: boolean;
    }[];
  }[];
  gaps: {
    checkpointName: string;
    lastScan: string;
    nextScan: string;
    gapMinutes: number;
  }[];
  totalExpected: number;
  totalActual: number;
}

export interface DamageReportData {
  propertyName: string;
  title: string;
  description: string;
  reportedBy: string;
  reportedAt: string;
  itemsDamaged: string;
  location: string;
  witnessName: string;
  witnessContact: string;
  emergencyServicesCalled: boolean;
  emergencyServicesDetails: string;
  actionsTaken: string;
  photoUrls: string[];
  status: string;
}
