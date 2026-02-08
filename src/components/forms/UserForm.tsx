"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createUser, updateUser } from "@/lib/actions";
import { useState, useEffect } from "react";

interface Company {
  id: string;
  name: string;
}

interface Property {
  id: string;
  name: string;
  companyId: string;
}

interface UserFormProps {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    phone: string | null;
    companyId?: string | null;
    propertyId?: string | null;
  };
}

export default function UserForm({ user }: UserFormProps) {
  const isEdit = !!user;
  const [role, setRole] = useState(user?.role ?? "GUARD");
  const [companyId, setCompanyId] = useState(user?.companyId ?? "");
  const [propertyId, setPropertyId] = useState(user?.propertyId ?? "");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    fetch("/api/properties?_companies=1")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const companyMap = new Map<string, Company>();
          const props: Property[] = [];
          for (const p of data) {
            if (p.company) {
              companyMap.set(p.company.id, { id: p.company.id, name: p.company.name });
            }
            props.push({ id: p.id, name: p.name, companyId: p.companyId });
          }
          setCompanies(Array.from(companyMap.values()));
          setProperties(props);
        }
      })
      .catch(() => {});
  }, []);

  const filteredProperties = companyId
    ? properties.filter((p) => p.companyId === companyId)
    : properties;

  const showCompanyField = role === "SUPERVISOR" || role === "PROPERTY_ADMIN" || role === "GUARD";
  const showPropertyField = role === "PROPERTY_ADMIN" || role === "GUARD";

  const handleSubmit = async (formData: FormData) => {
    if (isEdit) {
      await updateUser(user.id, formData);
    } else {
      await createUser(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/guards"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Guards
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Guard" : "Add Guard"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update the guard profile information."
            : "Add a new security personnel to the team."}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form action={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              defaultValue={user?.name ?? ""}
              placeholder="e.g. John Smith"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              defaultValue={user?.email ?? ""}
              placeholder="e.g. john.smith@company.com"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password {!isEdit && <span className="text-red-500">*</span>}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required={!isEdit}
              placeholder={isEdit ? "Leave blank to keep current password" : "Enter a secure password"}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
            {isEdit && (
              <p className="mt-1 text-xs text-gray-500">
                Only fill this in if you want to change the password.
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              id="role"
              name="role"
              required
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (e.target.value === "ADMIN") {
                  setCompanyId("");
                  setPropertyId("");
                }
                if (e.target.value === "SUPERVISOR") {
                  setPropertyId("");
                }
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="GUARD">Guard</option>
              <option value="PROPERTY_ADMIN">Property Admin</option>
              <option value="SUPERVISOR">Supervisor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {/* Company */}
          {showCompanyField && (
            <div>
              <label htmlFor="companyId" className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <select
                id="companyId"
                name="companyId"
                value={companyId}
                onChange={(e) => {
                  setCompanyId(e.target.value);
                  setPropertyId("");
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="">— Select Company —</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Property */}
          {showPropertyField && (
            <div>
              <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                Property
              </label>
              <select
                id="propertyId"
                name="propertyId"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="">— Select Property —</option>
                {filteredProperties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {companyId && filteredProperties.length === 0 && (
                <p className="mt-1 text-xs text-gray-500">No properties found for this company.</p>
              )}
            </div>
          )}

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              defaultValue={user?.phone ?? ""}
              placeholder="e.g. +1 (555) 123-4567"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/dashboard/guards"
              className="text-gray-600 hover:text-gray-800 px-4 py-2.5 text-sm font-medium"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              {isEdit ? "Update Guard" : "Add Guard"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
