import { prisma } from "@/lib/db";
import TaskForm from "@/components/forms/TaskForm";

export const metadata = {
  title: "Create Task | GuardPro",
};

export default async function NewTaskPage() {
  const users = await prisma.user.findMany({
    where: { active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return <TaskForm users={users} />;
}
