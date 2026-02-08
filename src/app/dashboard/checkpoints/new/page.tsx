import { prisma } from "@/lib/db";
import CheckpointForm from "@/components/forms/CheckpointForm";

export const metadata = {
  title: "New Checkpoint | GuardPro",
};

export default async function NewCheckpointPage() {
  const [locations, properties] = await Promise.all([
    prisma.location.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.property.findMany({
      where: { active: true },
      select: { id: true, name: true, lat: true, lng: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return <CheckpointForm locations={locations} properties={properties} />;
}
