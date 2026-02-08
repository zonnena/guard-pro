import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import Link from "next/link";
import {
  QrCode,
  Plus,
  Edit,
  Eye,
  FolderOpen,
} from "lucide-react";
import DeleteButton from "@/components/DeleteButton";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import { deleteCheckpoint } from "@/lib/actions";

export const metadata = {
  title: "Checkpoints | GuardPro",
};

const PAGE_SIZE = 10;

export default async function CheckpointsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");

  const params = await searchParams;
  const q = params.q;
  const page = Math.max(1, parseInt(params.page || "1"));

  const where = {
    active: true,
    ...(q ? { name: { contains: q } } : {}),
  };

  const [checkpoints, totalCount] = await Promise.all([
    prisma.checkpoint.findMany({
      where,
      include: {
        location: {
          select: { name: true },
        },
      },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.checkpoint.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const startItem = (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);

  function truncate(text: string | null, maxLength: number): string {
    if (!text) return "\u2014";
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Checkpoints</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage QR-code enabled checkpoints across all locations.
          </p>
        </div>
        <Link
          href="/dashboard/checkpoints/new"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Checkpoint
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

      {/* Checkpoints Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-200">
        {checkpoints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900">
              No checkpoints yet
            </h3>
            <p className="mt-1 text-sm text-gray-500 text-center max-w-sm">
              Add checkpoints to your locations so guards can scan QR codes
              during their patrols to verify their presence.
            </p>
            <Link
              href="/dashboard/checkpoints/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Checkpoint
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
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Location
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  QR Code
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Instructions
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                  Status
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
              {checkpoints.map((checkpoint) => (
                <tr
                  key={checkpoint.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                        <QrCode className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {checkpoint.name}
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                    {checkpoint.location?.name ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <code className="rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-700">
                      {truncate(checkpoint.qrCode, 20)}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 block max-w-[250px] truncate">
                      {truncate(checkpoint.instructions, 50)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {checkpoint.active ? (
                      <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/dashboard/checkpoints/${checkpoint.id}`}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/dashboard/checkpoints/${checkpoint.id}/edit`}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <DeleteButton id={checkpoint.id} action={deleteCheckpoint} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath="/dashboard/checkpoints"
      />
    </div>
  );
}
