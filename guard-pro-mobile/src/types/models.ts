// Enums matching backend Prisma schema
export enum Role {
  ADMIN = "ADMIN",
  SUPERVISOR = "SUPERVISOR",
  PROPERTY_ADMIN = "PROPERTY_ADMIN",
  GUARD = "GUARD",
}

export enum Severity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum IncidentStatus {
  OPEN = "OPEN",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED",
}

export enum Priority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  URGENT = "URGENT",
}

export enum IssueCategory {
  SECURITY = "SECURITY",
  MAINTENANCE = "MAINTENANCE",
  PARKING = "PARKING",
}

export enum Urgency {
  ROUTINE = "ROUTINE",
  ELEVATED = "ELEVATED",
  URGENT = "URGENT",
}

export enum ShiftStatus {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  ABANDONED = "ABANDONED",
}

export enum TaskStatus {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum ScanType {
  QR = "QR",
  NFC = "NFC",
  BARCODE = "BARCODE",
}

// Models
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyId: string | null;
  propertyId: string | null;
  locale: string;
}

export interface Property {
  id: string;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  gpsRadius: number;
  companyId: string;
}

export interface Checkpoint {
  id: string;
  name: string;
  qrCode: string;
  latitude: number | null;
  longitude: number | null;
  propertyId: string;
  scanType: ScanType;
  gpsRadius: number | null;
  active: boolean;
  property?: { gpsRadius: number };
}

export interface Tour {
  id: string;
  name: string;
  propertyId: string;
  durationMin: number | null;
  active: boolean;
}

export interface Shift {
  id: string;
  userId: string;
  propertyId: string;
  startedAt: string;
  endedAt: string | null;
  startLat: number | null;
  startLng: number | null;
  endLat: number | null;
  endLng: number | null;
  status: ShiftStatus;
  user?: { id: string; name: string };
  property?: { id: string; name: string; address: string | null };
}

export interface ScanLog {
  id: string;
  userId: string;
  checkpointId: string;
  scannedAt: string;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  isVerified: boolean;
  deviceId: string | null;
  shiftId: string | null;
  user?: { id: string; name: string };
  checkpoint?: { id: string; name: string };
  tour?: { id: string; name: string } | null;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  category: IssueCategory;
  urgency: Urgency;
  propertyId: string | null;
  unitId: string | null;
  reportedBy: string;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  audioUrl: string | null;
  closingNotes: string | null;
  closedBy: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  reporter?: { id: string; name: string; email: string };
  property?: { id: string; name: string };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  assignedTo: string;
  propertyId: string | null;
  dueAt: string | null;
  completedAt: string | null;
  scheduledReminder: string | null;
  reminderIntervalMin: number | null;
  createdAt: string;
  updatedAt: string;
  assignee?: { id: string; name: string; email: string };
}

export interface GpsLog {
  id: string;
  userId: string;
  shiftId: string | null;
  lat: number;
  lng: number;
  accuracy: number | null;
  timestamp: string;
}

export interface PostOrder {
  id: string;
  title: string;
  content: string;
  propertyId: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QrCodeData {
  checkpointId: string;
  qrCode: string;
  name: string;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyId: string | null;
  propertyId: string | null;
  locale: string;
}

export interface Session {
  user: SessionUser;
  expires: string;
}
