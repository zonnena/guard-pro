import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Building2, MapPin } from "lucide-react";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");
  const { id } = await params;

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      properties: { orderBy: { name: "asc" } },
      _count: { select: { users: true } },
    },
  });

  if (!company) notFound();

  return (
    <div>
      <Link
        href="/dashboard/companies"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{company.name}</h1>
            <p className="text-slate-500 text-sm">{company.email || "No email"}</p>
          </div>
        </div>
        <Link
          href={`/dashboard/companies/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <Pencil className="w-4 h-4" />
          Edit
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm text-slate-500">Properties</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{company.properties.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm text-slate-500">Users</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{company._count.users}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm text-slate-500">Status</p>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
            company.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}>
            {company.active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Details</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-slate-500">Address</dt>
            <dd className="text-slate-800">{company.address || "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Phone</dt>
            <dd className="text-slate-800">{company.phone || "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Email</dt>
            <dd className="text-slate-800">{company.email || "—"}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Properties</h2>
          <Link
            href="/dashboard/properties/new"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + Add Property
          </Link>
        </div>
        {company.properties.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No properties yet</p>
        ) : (
          <div className="space-y-3">
            {company.properties.map((prop) => (
              <Link
                key={prop.id}
                href={`/dashboard/properties/${prop.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <MapPin className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">{prop.name}</p>
                  <p className="text-sm text-slate-500">{prop.address}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
