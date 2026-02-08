"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import { FileText, Loader2 } from "lucide-react";

interface PostOrderItem {
  id: string;
  title: string;
  content: string;
  priority: string;
}

const priorityColors: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function OfficerPostOrdersPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;
  const [postOrders, setPostOrders] = useState<PostOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [propertyName, setPropertyName] = useState("");

  const fetchData = useCallback(async () => {
    if (!userId) return;
    const shiftRes = await fetch(`/api/shifts?userId=${userId}`);
    const shift = await shiftRes.json();
    if (!shift) {
      setLoading(false);
      return;
    }
    setPropertyName(shift.property.name);

    const poRes = await fetch(
      `/api/post-orders?propertyId=${shift.property.id}`
    );
    const data = await poRes.json();
    setPostOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
        <FileText className="w-5 h-5 text-slate-500" />
        {t("officer.postOrders")}
      </h1>
      {propertyName && (
        <p className="text-sm text-slate-500 mb-4">{propertyName}</p>
      )}

      {postOrders.length === 0 ? (
        <p className="text-center py-12 text-slate-400">
          No post orders for this property
        </p>
      ) : (
        <div className="space-y-4">
          {postOrders.map((po) => (
            <div
              key={po.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-800">{po.title}</h3>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    priorityColors[po.priority] || ""
                  }`}
                >
                  {po.priority}
                </span>
              </div>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">
                {po.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
