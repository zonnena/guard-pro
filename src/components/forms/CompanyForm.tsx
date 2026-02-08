"use client";

import { useFormStatus } from "react-dom";
import { Building2 } from "lucide-react";

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {pending ? "Saving..." : isEdit ? "Update Company" : "Create Company"}
    </button>
  );
}

interface CompanyFormProps {
  company?: {
    id: string;
    name: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    logoUrl: string | null;
  };
  action: (formData: FormData) => void;
}

export default function CompanyForm({ company, action }: CompanyFormProps) {
  return (
    <form action={action} className="space-y-6 max-w-2xl">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
          Company Name *
        </label>
        <div className="relative">
          <Building2 className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            id="name"
            name="name"
            required
            defaultValue={company?.name || ""}
            className="w-full ps-10 pe-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter company name"
          />
        </div>
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
          Address
        </label>
        <input
          type="text"
          id="address"
          name="address"
          defaultValue={company?.address || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Company address"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            defaultValue={company?.phone || ""}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="+1-555-0100"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            defaultValue={company?.email || ""}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="company@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="logoUrl" className="block text-sm font-medium text-slate-700 mb-1">
          Logo URL
        </label>
        <input
          type="url"
          id="logoUrl"
          name="logoUrl"
          defaultValue={company?.logoUrl || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="https://example.com/logo.png"
        />
      </div>

      <div className="flex items-center gap-4 pt-4">
        <SubmitButton isEdit={!!company} />
      </div>
    </form>
  );
}
