import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import Link from "next/link";
import {
  ClipboardList,
  Plus,
  Eye,
  Edit,
  FolderOpen,
  Calendar,
} from "lucide-react";
import DeleteButton from "@/components/DeleteButton";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import { deleteTask } from "@/lib/actions";

export const metadata = {
  title: "Tasks | GuardPro",
};

const priorityConfig: Record<string, { label: string; className: string }> = {
  LOW: {
    label: "Low",
    className: "bg-gray-100 text-gray-600",
  },
  MEDIUM: {
    label: "Medium",
    className: "bg-blue-50 text-blue-700",
  },
  HIGH: {
    label: "High",
    className: "bg-orange-50 text-orange-700",
  },
  URGENT: {
    label: "Urgent",
    className: "bg-red-50 text-red-700",
  },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: "Pending",
    className: "bg-gray-100 text-gray-600",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-blue-50 text-blue-700",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-50 text-green-700",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700",
  },
  OVERDUE: {
    label: "Overdue",
    className: "bg-orange-50 text-orange-700",
  },
};

const PAGE_SIZE = 10;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");

  const params = await searchParams;
  const q = params.q;
  const page = Math.max(1, parseInt(params.page || "1"));

  const where = q
    ? {
        title: { contains: q },
      }
    : undefined;

  const [tasks, totalCount] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        assignee: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.task.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const startItem = (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);

  function formatDate(date: Date | null): string {
    if (!date) return "\u2014";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  }

  function isOverdue(dueDate: Date | null, status: string): boolean {
    if (!dueDate || status === "COMPLETED" || status === "CANCELLED")
      return false;
    return new Date(dueDate) < new Date();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="mt-1 text-sm text-gray-500">
            Assign and track tasks for guards and supervisors.
          </p>
        </div>
        <Link
          href="/dashboard/tasks/new"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Task
        </Link>
      </div>

      {/* Search Bar */}
      <SearchBar />

      {/* Results Summary */}
      {totalCount > 0 && (
        <p className="text-sm text-gray-500">
          Showing {startItem}-{endItem} of {totalCount} results
        </p>
      )}

      {/* Tasks Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-200">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900">
              No tasks created yet
            </h3>
            <p className="mt-1 text-sm text-gray-500 text-center max-w-sm">
              Create tasks to assign specific duties to guards and supervisors.
              Track their progress and ensure timely completion.
            </p>
            <Link
              href="/dashboard/tasks/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </Link>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Title
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Priority
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Assigned To
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Due Date
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {tasks.map((task) => {
                const priority =
                  priorityConfig[task.priority] ?? priorityConfig.MEDIUM;
                const status =
                  statusConfig[task.status] ?? statusConfig.PENDING;
                const overdue = isOverdue(task.dueAt, task.status);

                return (
                  <tr
                    key={task.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                          <ClipboardList className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {task.title}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${priority.className}`}
                      >
                        {priority.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {task.assignee?.name ?? "Unassigned"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar
                          className={`h-3.5 w-3.5 ${
                            overdue ? "text-red-500" : "text-gray-400"
                          }`}
                        />
                        <span
                          className={`text-sm ${
                            overdue
                              ? "font-medium text-red-600"
                              : "text-gray-500"
                          }`}
                        >
                          {formatDate(task.dueAt)}
                          {overdue && (
                            <span className="ml-1.5 inline-flex items-center rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700">
                              Overdue
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/tasks/${task.id}`}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/tasks/${task.id}/edit`}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <DeleteButton id={task.id} action={deleteTask} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath="/dashboard/tasks"
      />
    </div>
  );
}
