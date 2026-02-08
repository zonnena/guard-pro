import { prisma } from "@/lib/db";
import { ClipboardCheck, FolderOpen } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";

export const metadata = {
  title: "Scan History | GuardPro",
};

const PAGE_SIZE = 10;

export default async function ScanHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q;
  const page = Math.max(1, parseInt(params.page || "1"));

  const where = q
    ? {
        OR: [
          { user: { name: { contains: q } } },
          { checkpoint: { name: { contains: q } } },
        ],
      }
    : undefined;

  const [scans, totalCount] = await Promise.all([
    prisma.scanLog.findMany({
      where,
      orderBy: { scannedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: {
          select: { id: true, name: true },
        },
        checkpoint: {
          select: { id: true, name: true },
        },
        tour: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.scanLog.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const startItem = (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);

  function formatDate(date: Date): string {
    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Scan History</h1>
        <p className="mt-1 text-sm text-gray-500">
          Recent checkpoint scans from guard patrols.
        </p>
      </div>

      {/* Search Bar */}
      <SearchBar />

      {/* Results Summary */}
      {totalCount > 0 && (
        <p className="text-sm text-gray-500">
          Showing {startItem}-{endItem} of {totalCount} results
        </p>
      )}

      {/* Scans Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-200">
        {scans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900">
              No scan history yet
            </h3>
            <p className="mt-1 text-sm text-gray-500 text-center max-w-sm">
              Scan logs will appear here once guards begin scanning checkpoints
              during their patrols.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Guard
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Checkpoint
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Tour
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Scanned At
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {scans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50">
                          <span className="text-xs font-semibold text-blue-600">
                            {scan.user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {scan.user.name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {scan.checkpoint.name}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {scan.tour?.name || (
                        <span className="text-gray-400">--</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {formatDate(scan.scannedAt)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600 block max-w-[200px] truncate">
                        {scan.notes || (
                          <span className="text-gray-400">--</span>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath="/dashboard/scan-history"
      />
    </div>
  );
}
