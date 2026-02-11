import { IssueCategory, Severity, Urgency } from "./models";

export interface CreateScanRequest {
  userId: string;
  checkpointId: string;
  tourId?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  shiftId?: string;
  deviceId?: string;
}

export interface CreateIncidentRequest {
  title: string;
  description: string;
  severity: Severity;
  reportedBy: string;
  category?: IssueCategory;
  urgency?: Urgency;
  propertyId?: string;
  unitId?: string;
  latitude?: number;
  longitude?: number;
  photoUrl?: string;
  audioUrl?: string;
}

export interface StartShiftRequest {
  userId: string;
  propertyId: string;
  lat?: number;
  lng?: number;
}

export interface EndShiftRequest {
  lat?: number;
  lng?: number;
}

export interface CreateGpsLogRequest {
  userId: string;
  shiftId?: string;
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface UpdateTaskRequest {
  status?: string;
  completedAt?: string;
}

export interface UploadResponse {
  url: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CsrfResponse {
  csrfToken: string;
}

export interface ApiError {
  error: string;
}
