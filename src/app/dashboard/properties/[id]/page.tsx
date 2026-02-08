import { requireRole } from "@/lib/auth-check";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, MapPin, FileText, Home, CheckCircle, Route } from "lucide-react";

const priorityBadge: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN", "SUPERVISOR");
  const { id } = await params;

  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      company: { select: { name: true } },
      checkpoints: { where: { active: true }, orderBy: { name: "asc" } },
      tours: { where: { active: true }, orderBy: { name: "asc" } },
      postOrders: { where: { active: true }, orderBy: { priority: "desc" } },
      units: { where: { active: true }, orderBy: { identifier: "asc" } },
      _count: { select: { incidents: true, shifts: true, vehicles: true } },
    },
  });

  if (!property) notFound();

  return (
    <div>
      <Link
        href="/dashboard/properties"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Properties
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{property.name}</h1>
            <p className="text-slate-500 text-sm">{property.company.name} &middot; {property.address}</p>
          </div>
        </div>
        <Link
          href={`/dashboard/properties/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <Pencil className="w-4 h-4" />
          Edit
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Checkpoints</p>
          <p className="text-2xl font-bold text-slate-800">{property.checkpoints.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Tours</p>
          <p className="text-2xl font-bold text-slate-800">{property.tours.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Incidents</p>
          <p className="text-2xl font-bold text-slate-800">{property._count.incidents}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Units</p>
          <p className="text-2xl font-bold text-slate-800">{property.units.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <p className="text-sm text-slate-500">GPS Radius</p>
          <p className="text-2xl font-bold text-slate-800">{property.gpsRadius}m</p>
        </div>
      </div>

      {property.description && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase mb-2">Description</h2>
          <p className="text-slate-700">{property.description}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Post Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-400" />
              Post Orders
            </h2>
            <Link href={`/dashboard/properties/${id}/post-orders`} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Manage
            </Link>
          </div>
          {property.postOrders.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No post orders</p>
          ) : (
            <div className="space-y-3">
              {property.postOrders.map((po) => (
                <div key={po.id} className="p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-slate-800 text-sm">{po.title}</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${priorityBadge[po.priority] || ""}`}>
                      {po.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{po.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Units */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Home className="w-5 h-5 text-slate-400" />
              Units
            </h2>
            <Link href={`/dashboard/properties/${id}/units`} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Manage
            </Link>
          </div>
          {property.units.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No units</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {property.units.map((u) => (
                <div key={u.id} className="px-3 py-2 bg-slate-50 rounded-lg text-center">
                  <p className="font-medium text-slate-800 text-sm">{u.identifier}</p>
                  {u.floor && <p className="text-xs text-slate-500">Floor {u.floor}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkpoints */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-slate-400" />
              Checkpoints
            </h2>
          </div>
          {property.checkpoints.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No checkpoints</p>
          ) : (
            <div className="space-y-2">
              {property.checkpoints.map((cp) => (
                <div key={cp.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">{cp.name}</p>
                    <p className="text-xs text-slate-500">{cp.scanType} &middot; {cp.instructions?.slice(0, 50)}{(cp.instructions?.length ?? 0) > 50 ? "..." : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tours */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Route className="w-5 h-5 text-slate-400" />
              Tours
            </h2>
          </div>
          {property.tours.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No tours</p>
          ) : (
            <div className="space-y-2">
              {property.tours.map((tour) => (
                <div key={tour.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{tour.name}</p>
                    <p className="text-xs text-slate-500">{tour.description?.slice(0, 60)}</p>
                  </div>
                  <span className="text-xs text-slate-400">{tour.durationMin} min</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
