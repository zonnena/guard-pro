"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import CountdownTimer from "@/components/CountdownTimer";
import { ClipboardList, CheckCircle, Circle, Loader2 } from "lucide-react";

interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueAt: string | null;
}

const priorityColors: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function OfficerTasksPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/tasks?assignedTo=${userId}`)
      .then((r) => r.json())
      .then((data) => setTasks(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  const toggleComplete = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === "COMPLETED" ? "PENDING" : "COMPLETED";
    await fetch(`/api/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  const pending = tasks.filter((t) => t.status !== "COMPLETED");
  const completed = tasks.filter((t) => t.status === "COMPLETED");

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <ClipboardList className="w-5 h-5 text-blue-500" />
        {t("officer.tasks")}
      </h1>

      {pending.length === 0 && completed.length === 0 && (
        <p className="text-center py-12 text-slate-400">No tasks assigned</p>
      )}

      {/* Pending tasks */}
      {pending.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
            Active ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleComplete(task.id, task.status)}
                    className="mt-0.5"
                  >
                    <Circle className="w-5 h-5 text-slate-300 hover:text-blue-500 transition-colors" />
                  </button>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{task.title}</p>
                    {task.description && (
                      <p className="text-sm text-slate-500 mt-1">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          priorityColors[task.priority] || ""
                        }`}
                      >
                        {task.priority}
                      </span>
                      {task.dueAt && <CountdownTimer dueAt={task.dueAt} />}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed tasks */}
      {completed.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
            Completed ({completed.length})
          </h2>
          <div className="space-y-2">
            {completed.map((task) => (
              <div
                key={task.id}
                className="bg-slate-50 rounded-lg border border-slate-100 p-3"
              >
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleComplete(task.id, task.status)}>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  </button>
                  <p className="text-sm text-slate-500 line-through">
                    {task.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
