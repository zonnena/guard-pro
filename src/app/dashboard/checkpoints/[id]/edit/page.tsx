import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import CheckpointForm from "@/components/forms/CheckpointForm";

export const metadata = {
  title: "Edit Checkpoint | GuardPro",
};

export default async function EditCheckpointPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [checkpoint, locations, properties] = await Promise.all([
    prisma.checkpoint.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        locationId: true,
        propertyId: true,
        instructions: true,
        latitude: true,
        longitude: true,
      },
    }),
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

  if (!checkpoint) {
    notFound();
  }

  return <CheckpointForm locations={locations} properties={properties} checkpoint={checkpoint} />;
}
