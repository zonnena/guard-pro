import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { createProperty } from "@/lib/actions";
import PropertyForm from "@/components/forms/PropertyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewPropertyPage() {
  await requireRole("ADMIN", "SUPERVISOR");

  const companies = await prisma.company.findMany({
    where: { active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <Link
        href="/dashboard/properties"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Properties
      </Link>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">New Property</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <PropertyForm companies={companies} action={createProperty} />
      </div>
    </div>
  );
}
