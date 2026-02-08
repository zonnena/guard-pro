import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import { auth } from "@/lib/auth";
import { getUserTenantFilter } from "@/lib/tenant";
import Link from "next/link";
import {
  ShieldCheck,
  Plus,
  Edit,
  Eye,
  FolderOpen,
  Mail,
} from "lucide-react";
import DeleteButton from "@/components/DeleteButton";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import { deleteUser } from "@/lib/actions";

export const metadata = {
  title: "Guards | GuardPro",
};

const roleConfig: Record<string, { label: string; className: string }> = {
  ADMIN: {
    label: "Admin",
    className: "bg-purple-50 text-purple-700",
  },
  SUPERVISOR: {
    label: "Supervisor",
    className: "bg-blue-50 text-blue-700",
  },
  PROPERTY_ADMIN: {
    label: "Property Admin",
    className: "bg-indigo-50 text-indigo-700",
  },
  GUARD: {
    label: "Guard",
    className: "bg-green-50 text-green-700",
  },
};

const PAGE_SIZE = 10;

export default async function GuardsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const session = await auth();
  const tenantFilter = getUserTenantFilter(session);

  const params = await searchParams;
  const q = params.q;
  const page = Math.max(1, parseInt(params.page || "1"));

  const where = {
    active: true,
    ...tenantFilter,
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {}),
  };

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const startItem = (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Guards</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage security personnel, supervisors, and administrators.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/guards/invite"
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Invite
          </Link>
          <Link
            href="/dashboard/guards/new"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Guard
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <SearchBar />

      {/* Results Summary */}
      {totalCount > 0 && (
        <p className="text-sm text-gray-500">
          Showing {startItem}-{endItem} of {totalCount} results
        </p>
      )}

      {/* Guards Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-200">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900">
              No guards added yet
            </h3>
            <p className="mt-1 text-sm text-gray-500 text-center max-w-sm">
              Add security personnel to your team so they can be assigned to
              tours and report incidents.
            </p>
            <Link
              href="/dashboard/guards/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Guard
            </Link>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Role
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Company
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Property
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Created
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-end text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {users.map((user) => {
                const role = roleConfig[user.role] ?? roleConfig.GUARD;

                return (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                          {user.name
                            ? user.name
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)
                            : "??"}
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.name ?? "Unnamed"}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {user.email}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${role.className}`}
                      >
                        {role.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {user.company?.name ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {user.property?.name ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-end">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/guards/${user.id}`}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/guards/${user.id}/edit`}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <DeleteButton id={user.id} action={deleteUser} />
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
        basePath="/dashboard/guards"
      />
    </div>
  );
}
