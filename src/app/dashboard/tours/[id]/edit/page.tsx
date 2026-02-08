import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import TourForm from "@/components/forms/TourForm";

export const metadata = {
  title: "Edit Tour | GuardPro",
};

export default async function EditTourPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [tour, locations, properties, checkpoints] = await Promise.all([
    prisma.tour.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        locationId: true,
        propertyId: true,
        durationMin: true,
        checkpoints: {
          select: { checkpointId: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.location.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.property.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.checkpoint.findMany({
      where: { active: true },
      select: { id: true, name: true, locationId: true, propertyId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!tour) {
    notFound();
  }

  const tourData = {
    id: tour.id,
    name: tour.name,
    description: tour.description,
    locationId: tour.locationId,
    propertyId: tour.propertyId,
    durationMin: tour.durationMin,
    checkpointIds: tour.checkpoints.map((tc) => tc.checkpointId),
  };

  return (
    <TourForm locations={locations} properties={properties} checkpoints={checkpoints} tour={tourData} />
  );
}
