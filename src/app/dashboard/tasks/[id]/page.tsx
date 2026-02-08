import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  ClipboardList,
  User,
  Clock,
  Calendar,
  MapPin,
} from "lucide-react";

export const metadata = {
  title: "Task Details | GuardPro",
};

const priorityConfig: Record<string, { label: string; className: string }> = {
  LOW: { label: "Low", className: "bg-gray-100 text-gray-600" },
  MEDIUM: { label: "Medium", className: "bg-blue-100 text-blue-800" },
  HIGH: { label: "High", className: "bg-orange-100 text-orange-800" },
  URGENT: { label: "Urgent", className: "bg-red-100 text-red-800" },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-gray-100 text-gray-600" },
  IN_PROGRESS: { label: "In Progress", className: "bg-blue-100 text-blue-800" },
  COMPLETED: { label: "Completed", className: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Cancelled", className: "bg-red-100 text-red-800" },
  OVERDUE: { label: "Overdue", className: "bg-orange-100 text-orange-800" },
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

function formatDateShort(date: Date | null): string {
  if (!date) return "\u2014";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function isOverdue(dueDate: Date | null, status: string): boolean {
  if (!dueDate || status === "COMPLETED" || status === "CANCELLED") return false;
  return new Date(dueDate) < new Date();
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      assignee: { select: { name: true } },
      property: { select: { name: true } },
    },
  });

  if (!task) notFound();

  const priority = priorityConfig[task.priority] ?? priorityConfig.MEDIUM;
  const status = statusConfig[task.status] ?? statusConfig.PENDING;
  const overdue = isOverdue(task.dueAt, task.status);

  return (
    <div>
      <Link
        href="/dashboard/tasks"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tasks
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
            <ClipboardList className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{task.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.className}`}>
                {priority.label}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
                {status.label}
              </span>
              {overdue && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  Overdue
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          href={`/dashboard/tasks/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <Pencil className="w-4 h-4" />
          Edit
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <User className="w-4 h-4" />
            Assigned To
          </div>
          <p className="text-slate-800 font-medium">{task.assignee?.name ?? "Unassigned"}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Calendar className={`w-4 h-4 ${overdue ? "text-red-500" : ""}`} />
            Due Date
          </div>
          <p className={`font-medium ${overdue ? "text-red-600" : "text-slate-800"}`}>
            {formatDateShort(task.dueAt)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Clock className="w-4 h-4" />
            Created
          </div>
          <p className="text-slate-800 font-medium">{formatDate(task.createdAt)}</p>
        </div>
      </div>

      {task.property && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <MapPin className="w-4 h-4" />
            Property
          </div>
          <p className="text-slate-800 font-medium">{task.property.name}</p>
        </div>
      )}

      {task.description && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Description</h2>
          <p className="text-slate-700 whitespace-pre-wrap">{task.description}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Timeline</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-slate-500">Created</dt>
            <dd className="text-slate-800">{formatDate(task.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Last Updated</dt>
            <dd className="text-slate-800">{formatDate(task.updatedAt)}</dd>
          </div>
          {task.completedAt && (
            <div>
              <dt className="text-sm text-slate-500">Completed</dt>
              <dd className="text-slate-800">{formatDate(task.completedAt)}</dd>
            </div>
          )}
          {task.scheduledReminder && (
            <div>
              <dt className="text-sm text-slate-500">Reminder</dt>
              <dd className="text-slate-800">
                {formatDate(task.scheduledReminder)}
                {task.reminderIntervalMin && (
                  <span className="text-sm text-slate-500 ms-2">
                    (every {task.reminderIntervalMin} min)
                  </span>
                )}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
