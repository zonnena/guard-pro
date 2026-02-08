import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { updateCompany } from "@/lib/actions";
import { notFound } from "next/navigation";
import CompanyForm from "@/components/forms/CompanyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function EditCompanyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");
  const { id } = await params;

  const company = await prisma.company.findUnique({ where: { id } });
  if (!company) notFound();

  const updateAction = updateCompany.bind(null, id);

  return (
    <div>
      <Link
        href="/dashboard/companies"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </Link>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Edit Company</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <CompanyForm company={company} action={updateAction} />
      </div>
    </div>
  );
}
