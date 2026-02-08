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
      {pending ? "Saving..." : isEdit ? "Update Post Order" : "Create Post Order"}
    </button>
  );
}

interface PostOrderFormProps {
  postOrder?: {
    id: string;
    title: string;
    content: string;
    priority: string;
  };
  propertyId: string;
  action: (formData: FormData) => void;
}

export default function PostOrderForm({ postOrder, propertyId, action }: PostOrderFormProps) {
  return (
    <form action={action} className="space-y-4 max-w-2xl">
      <input type="hidden" name="propertyId" value={propertyId} />

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
          Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          required
          defaultValue={postOrder?.title || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Post order title"
        />
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-slate-700 mb-1">
          Content *
        </label>
        <textarea
          id="content"
          name="content"
          required
          rows={6}
          defaultValue={postOrder?.content || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Detailed instructions..."
        />
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium text-slate-700 mb-1">
          Priority
        </label>
        <select
          id="priority"
          name="priority"
          defaultValue={postOrder?.priority || "MEDIUM"}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      <div className="flex items-center gap-4 pt-2">
        <SubmitButton isEdit={!!postOrder} />
      </div>
    </form>
  );
}
