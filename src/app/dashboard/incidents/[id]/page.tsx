import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  AlertTriangle,
  MapPin,
  User,
  Clock,
  Camera,
  Mic,
} from "lucide-react";

export const metadata = {
  title: "Incident Details | GuardPro",
};

const severityConfig: Record<string, { label: string; className: string }> = {
  LOW: { label: "Low", className: "bg-green-100 text-green-800" },
  MEDIUM: { label: "Medium", className: "bg-yellow-100 text-yellow-800" },
  HIGH: { label: "High", className: "bg-orange-100 text-orange-800" },
  CRITICAL: { label: "Critical", className: "bg-red-100 text-red-800" },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  OPEN: { label: "Open", className: "bg-red-100 text-red-800" },
  IN_PROGRESS: { label: "In Progress", className: "bg-yellow-100 text-yellow-800" },
  RESOLVED: { label: "Resolved", className: "bg-green-100 text-green-800" },
  CLOSED: { label: "Closed", className: "bg-gray-100 text-gray-600" },
};

const categoryConfig: Record<string, string> = {
  SECURITY: "Security",
  MAINTENANCE: "Maintenance",
  PARKING: "Parking",
};

const urgencyConfig: Record<string, { label: string; className: string }> = {
  ROUTINE: { label: "Routine", className: "bg-gray-100 text-gray-600" },
  ELEVATED: { label: "Elevated", className: "bg-orange-100 text-orange-800" },
  URGENT: { label: "Urgent", className: "bg-red-100 text-red-800" },
};

function formatDate(date: Date | null): string {
  if (!date) return "\u2014";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const incident = await prisma.incident.findUnique({
    where: { id },
    include: {
      location: { select: { name: true } },
      property: { select: { name: true } },
      reporter: { select: { name: true } },
      closer: { select: { name: true } },
      unit: { select: { identifier: true } },
    },
  });

  if (!incident) notFound();

  const severity = severityConfig[incident.severity] ?? severityConfig.LOW;
  const status = statusConfig[incident.status] ?? statusConfig.OPEN;
  const urgency = urgencyConfig[incident.urgency] ?? urgencyConfig.ROUTINE;

  return (
    <div>
      <Link
        href="/dashboard/incidents"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Incidents
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{incident.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${severity.className}`}>
                {severity.label}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
                {status.label}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${urgency.className}`}>
                {urgency.label}
              </span>
            </div>
          </div>
        </div>
        <Link
          href={`/dashboard/incidents/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <Pencil className="w-4 h-4" />
          Edit
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <MapPin className="w-4 h-4" />
            Location
          </div>
          <p className="text-slate-800 font-medium">
            {incident.property?.name || incident.location?.name || "\u2014"}
          </p>
          {incident.unit && (
            <p className="text-sm text-slate-500 mt-1">Unit: {incident.unit.identifier}</p>
          )}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <User className="w-4 h-4" />
            Reported By
          </div>
          <p className="text-slate-800 font-medium">{incident.reporter?.name ?? "Unknown"}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Clock className="w-4 h-4" />
            Created
          </div>
          <p className="text-slate-800 font-medium">{formatDate(incident.createdAt)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Details</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-slate-500">Category</dt>
            <dd className="text-slate-800">{categoryConfig[incident.category] || incident.category}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Urgency</dt>
            <dd className="text-slate-800">{urgency.label}</dd>
          </div>
          {incident.latitude && incident.longitude && (
            <div>
              <dt className="text-sm text-slate-500">GPS Coordinates</dt>
              <dd className="text-slate-800">{incident.latitude.toFixed(6)}, {incident.longitude.toFixed(6)}</dd>
            </div>
          )}
          {incident.closedAt && (
            <>
              <div>
                <dt className="text-sm text-slate-500">Closed At</dt>
                <dd className="text-slate-800">{formatDate(incident.closedAt)}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Closed By</dt>
                <dd className="text-slate-800">{incident.closer?.name ?? "\u2014"}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Description</h2>
        <p className="text-slate-700 whitespace-pre-wrap">{incident.description}</p>
      </div>

      {incident.closingNotes && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Closing Notes</h2>
          <p className="text-slate-700 whitespace-pre-wrap">{incident.closingNotes}</p>
        </div>
      )}

      {(incident.photoUrl || incident.audioUrl) && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Evidence</h2>
          <div className="space-y-4">
            {incident.photoUrl && (
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                  <Camera className="w-4 h-4" />
                  Photo
                </div>
                <img
                  src={incident.photoUrl}
                  alt="Incident photo"
                  className="rounded-lg max-w-md border border-slate-200"
                />
              </div>
            )}
            {incident.audioUrl && (
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                  <Mic className="w-4 h-4" />
                  Audio Recording
                </div>
                <audio controls src={incident.audioUrl} className="w-full max-w-md" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
