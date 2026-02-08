"use client";

import { useFormStatus } from "react-dom";

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {pending ? "Saving..." : isEdit ? "Update Unit" : "Create Unit"}
    </button>
  );
}

interface UnitFormProps {
  unit?: {
    id: string;
    identifier: string;
    floor: string | null;
    description: string | null;
  };
  propertyId: string;
  action: (formData: FormData) => void;
}

export default function UnitForm({ unit, propertyId, action }: UnitFormProps) {
  return (
    <form action={action} className="space-y-4 max-w-xl">
      <input type="hidden" name="propertyId" value={propertyId} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="identifier" className="block text-sm font-medium text-slate-700 mb-1">
            Unit Identifier *
          </label>
          <input
            type="text"
            id="identifier"
            name="identifier"
            required
            defaultValue={unit?.identifier || ""}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g. 101, PH-1"
          />
        </div>
        <div>
          <label htmlFor="floor" className="block text-sm font-medium text-slate-700 mb-1">
            Floor
          </label>
          <input
            type="text"
            id="floor"
            name="floor"
            defaultValue={unit?.floor || ""}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g. 1, B1"
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
          Description
        </label>
        <input
          type="text"
          id="description"
          name="description"
          defaultValue={unit?.description || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Optional description"
        />
      </div>

      <div className="flex items-center gap-4 pt-2">
        <SubmitButton isEdit={!!unit} />
      </div>
    </form>
  );
}
