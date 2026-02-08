import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { deleteCompany } from "@/lib/actions";
import Link from "next/link";
import { Plus, Eye, Pencil } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import Pagination from "@/components/Pagination";
import DeleteButton from "@/components/DeleteButton";

const PAGE_SIZE = 10;

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const query = params.q || "";
  const page = parseInt(params.page || "1", 10);

  const where = {
    active: true,
    ...(query ? { name: { contains: query } } : {}),
  };

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      include: { _count: { select: { properties: true, users: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.company.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Companies</h1>
          <p className="text-slate-500 text-sm mt-1">{total} companies total</p>
        </div>
        <Link
          href="/dashboard/companies/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Company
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
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Email</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Phone</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Properties</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Users</th>
                <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-end px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((company) => (
                <tr key={company.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{company.name}</td>
                  <td className="px-6 py-4 text-slate-600">{company.email || "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{company.phone || "—"}</td>
                  <td className="px-6 py-4 text-slate-600">{company._count.properties}</td>
                  <td className="px-6 py-4 text-slate-600">{company._count.users}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      company.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {company.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/dashboard/companies/${company.id}`} className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link href={`/dashboard/companies/${company.id}/edit`} className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <DeleteButton id={company.id} action={deleteCompany} />
                    </div>
                  </td>
                </tr>
              ))}
              {companies.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No companies found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && <Pagination currentPage={page} totalPages={totalPages} basePath="/dashboard/companies" />}
    </div>
  );
}
