"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface Company {
  id: string;
  name: string;
}

interface Property {
  id: string;
  name: string;
  companyId: string;
}

interface InvitationFormProps {
  userRole: string;
  companies: Company[];
  properties: Property[];
}

export default function InvitationForm({
  userRole,
  companies,
  properties,
}: InvitationFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("GUARD");
  const [companyId, setCompanyId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [filteredProperties, setFilteredProperties] = useState<Property[]>(properties);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isAdmin = userRole === "ADMIN";

  // Filter properties by selected company
  useEffect(() => {
    if (companyId) {
      setFilteredProperties(
        properties.filter((p) => p.companyId === companyId)
      );
    } else {
      setFilteredProperties(properties);
    }
    setPropertyId("");
  }, [companyId, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          role,
          ...(companyId ? { companyId } : {}),
          ...(propertyId ? { propertyId } : {}),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send invitation.");
        setLoading(false);
        return;
      }

      setSuccess(`Invitation sent to ${email.trim()} successfully!`);
      setEmail("");
      setRole("GUARD");
      setCompanyId("");
      setPropertyId("");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email */}
        <div>
          <label
            htmlFor="inv-email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="inv-email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Role */}
        <div>
          <label
            htmlFor="inv-role"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Role <span className="text-red-500">*</span>
          </label>
          <select
            id="inv-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="GUARD">Guard</option>
            <option value="PROPERTY_ADMIN">Property Admin</option>
            <option value="SUPERVISOR">Supervisor</option>
          </select>
        </div>

        {/* Company (ADMIN only) */}
        {isAdmin && (
          <div>
            <label
              htmlFor="inv-company"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Company
            </label>
            <select
              id="inv-company"
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="">-- No company --</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-400">
              Optionally assign the invited user to a company.
            </p>
          </div>
        )}

        {/* Property */}
        <div>
          <label
            htmlFor="inv-property"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Property
          </label>
          <select
            id="inv-property"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="">-- No property --</option>
            {filteredProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-400">
            Optionally assign the invited user to a specific property.
          </p>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Send Invitation"
            )}
          </button>
        </div>
      </form>
    </>
  );
}
