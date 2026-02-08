import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import LocationForm from "@/components/forms/LocationForm";

export const metadata = {
  title: "Edit Location | GuardPro",
};

export default async function EditLocationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const location = await prisma.location.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      address: true,
      latitude: true,
      longitude: true,
      description: true,
    },
  });

  if (!location) {
    notFound();
  }

  return <LocationForm location={location} />;
}
