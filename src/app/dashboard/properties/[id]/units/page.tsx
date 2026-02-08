import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { createUnit, deleteUnit } from "@/lib/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import UnitForm from "@/components/forms/UnitForm";
import DeleteButton from "@/components/DeleteButton";

export default async function UnitsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      units: { where: { active: true }, orderBy: { identifier: "asc" } },
    },
  });

  if (!property) notFound();

  return (
    <div>
      <Link
        href={`/dashboard/properties/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {property.name}
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-2">Units</h1>
      <p className="text-slate-500 text-sm mb-6">{property.name}</p>

      {/* Units table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Identifier</th>
              <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Floor</th>
              <th className="text-start px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Description</th>
              <th className="text-end px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {property.units.map((unit) => (
              <tr key={unit.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-800">{unit.identifier}</td>
                <td className="px-6 py-4 text-slate-600">{unit.floor || "—"}</td>
                <td className="px-6 py-4 text-slate-600">{unit.description || "—"}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end">
                    <DeleteButton id={unit.id} action={deleteUnit} />
                  </div>
                </td>
              </tr>
            ))}
            {property.units.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  No units yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create new unit */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Add Unit</h2>
        <UnitForm propertyId={id} action={createUnit} />
      </div>
    </div>
  );
}
