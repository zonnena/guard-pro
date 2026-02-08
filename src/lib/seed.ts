import { PrismaClient } from "@/generated/prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@guardpro.com" },
    update: {},
    create: {
      email: "admin@guardpro.com",
      name: "Admin User",
      password: hashSync("admin123", 10),
      role: "ADMIN",
    },
  });

  // Create supervisor
  const supervisor = await prisma.user.upsert({
    where: { email: "supervisor@guardpro.com" },
    update: {},
    create: {
      email: "supervisor@guardpro.com",
      name: "John Supervisor",
      password: hashSync("super123", 10),
      role: "SUPERVISOR",
    },
  });

  // Create guard
  const guard = await prisma.user.upsert({
    where: { email: "guard@guardpro.com" },
    update: {},
    create: {
      email: "guard@guardpro.com",
      name: "Mike Guard",
      password: hashSync("guard123", 10),
      role: "GUARD",
    },
  });

  // Create a location
  const location = await prisma.location.create({
    data: {
      name: "Downtown Office Complex",
      address: "123 Main St, Downtown",
      latitude: 32.0853,
      longitude: 34.7818,
      description: "Main office building with 3 floors",
    },
  });

  // Create checkpoints
  const checkpoints = await Promise.all([
    prisma.checkpoint.create({
      data: {
        name: "Main Entrance",
        locationId: location.id,
        instructions: "Check all doors are locked. Verify security cameras operational.",
      },
    }),
    prisma.checkpoint.create({
      data: {
        name: "Parking Garage - Level 1",
        locationId: location.id,
        instructions: "Walk through entire level. Check for suspicious vehicles.",
      },
    }),
    prisma.checkpoint.create({
      data: {
        name: "Server Room",
        locationId: location.id,
        instructions: "Verify door is locked. Check temperature display on panel.",
      },
    }),
    prisma.checkpoint.create({
      data: {
        name: "Rooftop Access",
        locationId: location.id,
        instructions: "Ensure rooftop door is secured. Check HVAC units.",
      },
    }),
  ]);

  // Create a tour
  const tour = await prisma.tour.create({
    data: {
      name: "Nightly Patrol",
      description: "Standard nightly patrol covering all key checkpoints",
      locationId: location.id,
      durationMin: 45,
      checkpoints: {
        create: checkpoints.map((cp, i) => ({
          checkpointId: cp.id,
          sortOrder: i + 1,
        })),
      },
    },
  });

  console.log("Seed complete:", { admin: admin.email, supervisor: supervisor.email, guard: guard.email, location: location.name, tour: tour.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
