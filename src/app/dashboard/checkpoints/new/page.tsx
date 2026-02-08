import { prisma } from "@/lib/db";
import CheckpointForm from "@/components/forms/CheckpointForm";

export const metadata = {
  title: "New Checkpoint | GuardPro",
};

export default async function NewCheckpointPage() {
  const locations = await prisma.location.findMany({
    where: { active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return <CheckpointForm locations={locations} />;
}
