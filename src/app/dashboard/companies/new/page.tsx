import { requireRole } from "@/lib/auth-check";
import { createCompany } from "@/lib/actions";
import CompanyForm from "@/components/forms/CompanyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewCompanyPage() {
  await requireRole("ADMIN");

  return (
    <div>
      <Link
        href="/dashboard/companies"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </Link>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">New Company</h1>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <CompanyForm action={createCompany} />
      </div>
    </div>
  );
}
