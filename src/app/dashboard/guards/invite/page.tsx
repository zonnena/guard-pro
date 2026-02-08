import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { getTenantFilter } from "@/lib/tenant";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Clock,
  XCircle,
  CheckCircle2,
  Send,
} from "lucide-react";
import InvitationForm from "@/components/forms/InvitationForm";
import RevokeButton from "./RevokeButton";

export const metadata = {
  title: "Invite User | GuardPro",
};

const statusConfig: Record<
  string,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-yellow-50 text-yellow-700",
    icon: Clock,
  },
  ACCEPTED: {
    label: "Accepted",
    className: "bg-green-50 text-green-700",
    icon: CheckCircle2,
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-gray-100 text-gray-600",
    icon: Clock,
  },
  REVOKED: {
    label: "Revoked",
    className: "bg-red-50 text-red-700",
    icon: XCircle,
  },
};

export default async function InvitePage() {
  const session = await requireRole("ADMIN", "SUPERVISOR");
  const userRole = (session.user as unknown as { role: string }).role;
  const tenantFilter = getTenantFilter(session);

  // Fetch invitations, companies, and properties in parallel
  const [invitations, companies, properties] = await Promise.all([
    prisma.invitation.findMany({
      where: tenantFilter,
      include: {
        company: { select: { name: true } },
        property: { select: { name: true } },
        inviter: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.company.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.property.findMany({
      where: { active: true, ...tenantFilter },
      select: { id: true, name: true, companyId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <Link
          href="/dashboard/guards"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Guards
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invite User</h1>
            <p className="mt-1 text-sm text-gray-500">
              Send an invitation email to add a new team member.
            </p>
          </div>
        </div>
      </div>

      {/* Invitation Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Send className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Send Invitation
          </h2>
        </div>
        <InvitationForm
          userRole={userRole}
          companies={companies}
          properties={properties}
        />
      </div>

      {/* Recent Invitations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Invitations
            </h2>
          </div>
        </div>

        {invitations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <Mail className="h-8 w-8 text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No invitations sent yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Company / Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Sent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Expires
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {invitations.map((inv) => {
                  const status =
                    statusConfig[inv.status] ?? statusConfig.PENDING;
                  const StatusIcon = status.icon;
                  const roleLabel = inv.role.replace(/_/g, " ");
                  const isExpired =
                    inv.status === "PENDING" && inv.expiresAt < new Date();

                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900 font-medium">
                        {inv.email}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                          {roleLabel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {inv.company?.name || "-"}
                        {inv.property?.name ? ` / ${inv.property.name}` : ""}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                            isExpired
                              ? "bg-gray-100 text-gray-600"
                              : status.className
                          }`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {isExpired ? "Expired" : status.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(inv.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(inv.expiresAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        {inv.status === "PENDING" && !isExpired && (
                          <RevokeButton id={inv.id} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
