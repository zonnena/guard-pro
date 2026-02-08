import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import TaskForm from "@/components/forms/TaskForm";

export const metadata = {
  title: "Edit Task | GuardPro",
};

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [task, users] = await Promise.all([
    prisma.task.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        status: true,
        assignedTo: true,
        dueAt: true,
      },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!task) {
    notFound();
  }

  // Format the date for the HTML date input (YYYY-MM-DD)
  const taskData = {
    id: task.id,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    assignedTo: task.assignedTo,
    dueAt: task.dueAt ? task.dueAt.toISOString().split("T")[0] : null,
  };

  return <TaskForm users={users} task={taskData} />;
}
