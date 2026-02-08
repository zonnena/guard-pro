import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { updateProperty } from "@/lib/actions";
import { notFound } from "next/navigation";
import PropertyForm from "@/components/forms/PropertyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const [property, companies] = await Promise.all([
    prisma.property.findUnique({ where: { id } }),
    prisma.company.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!property) notFound();

  const updateAction = updateProperty.bind(null, id);

  return (
    <div>
      <Link
        href={`/dashboard/properties/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Property
      </Link>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Edit Property</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <PropertyForm property={property} companies={companies} action={updateAction} />
      </div>
    </div>
  );
}
