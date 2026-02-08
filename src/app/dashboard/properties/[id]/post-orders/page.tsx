import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { createPostOrder, deletePostOrder } from "@/lib/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PostOrderForm from "@/components/forms/PostOrderForm";
import DeleteButton from "@/components/DeleteButton";

const priorityBadge: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default async function PostOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      postOrders: { where: { active: true }, orderBy: { priority: "desc" } },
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

      <h1 className="text-2xl font-bold text-slate-800 mb-2">Post Orders</h1>
      <p className="text-slate-500 text-sm mb-6">{property.name}</p>

      {/* Existing post orders */}
      <div className="space-y-4 mb-8">
        {property.postOrders.map((po) => (
          <div key={po.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-slate-800">{po.title}</h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${priorityBadge[po.priority] || ""}`}>
                  {po.priority}
                </span>
              </div>
              <DeleteButton id={po.id} action={deletePostOrder} />
            </div>
            <p className="text-slate-600 text-sm mt-2 whitespace-pre-wrap">{po.content}</p>
          </div>
        ))}
        {property.postOrders.length === 0 && (
          <p className="text-slate-400 text-center py-8">No post orders yet</p>
        )}
      </div>

      {/* Create new post order */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Add Post Order</h2>
        <PostOrderForm propertyId={id} action={createPostOrder} />
      </div>
    </div>
  );
}
