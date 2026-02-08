import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { deleteProperty } from "@/lib/actions";
import Link from "next/link";
import { Plus, Eye, Pencil } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import DeleteButton from "@/components/DeleteButton";

const PAGE_SIZE = 10;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const params = await searchParams;
  const query = params.q || "";
  const page = parseInt(params.page || "1", 10);

  const where = {
    active: true,
    ...(query ? { name: { contains: query } } : {}),
  };

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: {
        company: { select: { name: true } },
        _count: { select: { checkpoints: true, tours: true, postOrders: true, units: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.property.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Properties</h1>
          <p className="text-slate-500 text-sm mt-1">{total} properties total</p>
        </div>
        <Link
          href="/dashboard/properties/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Property
        </Link>
      </div>

      <div className="mb-4">
        <SearchBar />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Name</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Company</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Address</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Checkpoints</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Tours</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-end px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.map((prop) => (
                <tr key={prop.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{prop.name}</td>
                  <td className="px-6 py-4 text-slate-600">{prop.company.name}</td>
                  <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{prop.address}</td>
                  <td className="px-6 py-4 text-slate-600">{prop._count.checkpoints}</td>
                  <td className="px-6 py-4 text-slate-600">{prop._count.tours}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      prop.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {prop.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/dashboard/properties/${prop.id}`} className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link href={`/dashboard/properties/${prop.id}/edit`} className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <DeleteButton id={prop.id} action={deleteProperty} />
                    </div>
                  </td>
                </tr>
              ))}
              {properties.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No properties found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && <Pagination currentPage={page} totalPages={totalPages} basePath="/dashboard/properties" />}
    </div>
  );
}
