import path from "node:path";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { hashSync } from "bcryptjs";

const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create users
  const admin = await prisma.user.upsert({
    where: { email: "admin@guardpro.com" },
    update: {},
    create: {
      email: "admin@guardpro.com",
      name: "Sarah Mitchell",
      password: hashSync("admin123", 10),
      role: "ADMIN",
      phone: "+1-555-0100",
    },
  });

  const supervisor1 = await prisma.user.upsert({
    where: { email: "john.s@guardpro.com" },
    update: {},
    create: {
      email: "john.s@guardpro.com",
      name: "John Sullivan",
      password: hashSync("super123", 10),
      role: "SUPERVISOR",
      phone: "+1-555-0201",
    },
  });

  const supervisor2 = await prisma.user.upsert({
    where: { email: "maria.g@guardpro.com" },
    update: {},
    create: {
      email: "maria.g@guardpro.com",
      name: "Maria Garcia",
      password: hashSync("super123", 10),
      role: "SUPERVISOR",
      phone: "+1-555-0202",
    },
  });

  const guard1 = await prisma.user.upsert({
    where: { email: "mike.w@guardpro.com" },
    update: {},
    create: {
      email: "mike.w@guardpro.com",
      name: "Mike Williams",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0301",
    },
  });

  const guard2 = await prisma.user.upsert({
    where: { email: "david.j@guardpro.com" },
    update: {},
    create: {
      email: "david.j@guardpro.com",
      name: "David Johnson",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0302",
    },
  });

  const guard3 = await prisma.user.upsert({
    where: { email: "lisa.c@guardpro.com" },
    update: {},
    create: {
      email: "lisa.c@guardpro.com",
      name: "Lisa Chen",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0303",
    },
  });

  const guard4 = await prisma.user.upsert({
    where: { email: "james.b@guardpro.com" },
    update: {},
    create: {
      email: "james.b@guardpro.com",
      name: "James Brown",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0304",
    },
  });

  // Create locations
  const loc1 = await prisma.location.create({
    data: {
      name: "Downtown Office Complex",
      address: "123 Main St, Downtown",
      latitude: 40.7128,
      longitude: -74.006,
      description: "Main office building with 3 floors, underground parking, and rooftop access",
    },
  });

  const loc2 = await prisma.location.create({
    data: {
      name: "Westfield Shopping Mall",
      address: "456 Commerce Ave, Westside",
      latitude: 40.7282,
      longitude: -73.7949,
      description: "Large retail mall with 2 levels, food court, and parking structure",
    },
  });

  const loc3 = await prisma.location.create({
    data: {
      name: "Harbor Industrial Park",
      address: "789 Industrial Blvd, Harbor District",
      latitude: 40.6892,
      longitude: -74.0445,
      description: "Industrial warehouses and loading docks near the waterfront",
    },
  });

  const loc4 = await prisma.location.create({
    data: {
      name: "Riverside Residential Tower",
      address: "321 River Road, East Bank",
      latitude: 40.7489,
      longitude: -73.9681,
      description: "25-story residential building with lobby, gym, and underground parking",
    },
  });

  // Create checkpoints for each location
  // Downtown Office
  const cp1 = await prisma.checkpoint.create({
    data: { name: "Main Entrance", locationId: loc1.id, instructions: "Check all doors are locked. Verify security cameras operational. Log visitor count.", latitude: 40.7128, longitude: -74.006 },
  });
  const cp2 = await prisma.checkpoint.create({
    data: { name: "Parking Garage - Level 1", locationId: loc1.id, instructions: "Walk through entire level. Check for suspicious vehicles. Verify lighting.", latitude: 40.7127, longitude: -74.0062 },
  });
  const cp3 = await prisma.checkpoint.create({
    data: { name: "Server Room", locationId: loc1.id, instructions: "Verify door is locked. Check temperature display (should be 65-72°F). Report any alarms.", latitude: 40.7129, longitude: -74.0058 },
  });
  const cp4 = await prisma.checkpoint.create({
    data: { name: "Rooftop Access", locationId: loc1.id, instructions: "Ensure rooftop door is secured. Check HVAC units. Inspect perimeter fencing.", latitude: 40.713, longitude: -74.0061 },
  });
  const cp5 = await prisma.checkpoint.create({
    data: { name: "Loading Dock", locationId: loc1.id, instructions: "Verify roll-up doors are closed and locked. Check for unauthorized packages.", latitude: 40.7126, longitude: -74.0065 },
  });

  // Mall
  const cp6 = await prisma.checkpoint.create({
    data: { name: "North Entrance", locationId: loc2.id, instructions: "Check glass doors and locks. Verify alarm panel status.", latitude: 40.7283, longitude: -73.795 },
  });
  const cp7 = await prisma.checkpoint.create({
    data: { name: "Food Court", locationId: loc2.id, instructions: "Walk through entire food court area. Check fire exits. Verify no loitering after hours.", latitude: 40.7281, longitude: -73.7948 },
  });
  const cp8 = await prisma.checkpoint.create({
    data: { name: "Parking Structure - Level 2", locationId: loc2.id, instructions: "Drive through and walk stairwells. Check emergency call boxes.", latitude: 40.7284, longitude: -73.7952 },
  });
  const cp9 = await prisma.checkpoint.create({
    data: { name: "South Entrance", locationId: loc2.id, instructions: "Check all doors secured. Verify exterior lighting functional.", latitude: 40.728, longitude: -73.7946 },
  });

  // Industrial Park
  const cp10 = await prisma.checkpoint.create({
    data: { name: "Main Gate", locationId: loc3.id, instructions: "Verify gate is locked. Check fence for damage. Log any vehicles present.", latitude: 40.6893, longitude: -74.0446 },
  });
  const cp11 = await prisma.checkpoint.create({
    data: { name: "Warehouse A", locationId: loc3.id, instructions: "Check all roll-up doors. Verify interior temperature. Report any water leaks.", latitude: 40.6891, longitude: -74.0443 },
  });
  const cp12 = await prisma.checkpoint.create({
    data: { name: "Loading Bay", locationId: loc3.id, instructions: "Inspect loading area. Check for unauthorized containers. Verify dock plates secured.", latitude: 40.6894, longitude: -74.0448 },
  });

  // Residential Tower
  const cp13 = await prisma.checkpoint.create({
    data: { name: "Lobby", locationId: loc4.id, instructions: "Monitor entrance. Check sign-in log. Verify intercom system working.", latitude: 40.749, longitude: -73.9682 },
  });
  const cp14 = await prisma.checkpoint.create({
    data: { name: "Parking Garage", locationId: loc4.id, instructions: "Walk all levels. Check for unauthorized vehicles. Test emergency lighting.", latitude: 40.7488, longitude: -73.968 },
  });
  const cp15 = await prisma.checkpoint.create({
    data: { name: "Gym & Pool Area", locationId: loc4.id, instructions: "Verify doors locked after hours. Check pool area safety equipment.", latitude: 40.7491, longitude: -73.9683 },
  });

  // Create tours
  const tour1 = await prisma.tour.create({
    data: {
      name: "Nightly Office Patrol",
      description: "Standard nightly patrol covering all key areas of the office complex",
      locationId: loc1.id,
      durationMin: 45,
      checkpoints: {
        create: [
          { checkpointId: cp1.id, sortOrder: 1 },
          { checkpointId: cp5.id, sortOrder: 2 },
          { checkpointId: cp2.id, sortOrder: 3 },
          { checkpointId: cp3.id, sortOrder: 4 },
          { checkpointId: cp4.id, sortOrder: 5 },
        ],
      },
    },
  });

  const tour2 = await prisma.tour.create({
    data: {
      name: "Mall Closing Sweep",
      description: "End-of-day sweep of all mall areas before lockup",
      locationId: loc2.id,
      durationMin: 60,
      checkpoints: {
        create: [
          { checkpointId: cp6.id, sortOrder: 1 },
          { checkpointId: cp7.id, sortOrder: 2 },
          { checkpointId: cp9.id, sortOrder: 3 },
          { checkpointId: cp8.id, sortOrder: 4 },
        ],
      },
    },
  });

  const tour3 = await prisma.tour.create({
    data: {
      name: "Industrial Perimeter Check",
      description: "Perimeter and building security check for the industrial park",
      locationId: loc3.id,
      durationMin: 30,
      checkpoints: {
        create: [
          { checkpointId: cp10.id, sortOrder: 1 },
          { checkpointId: cp11.id, sortOrder: 2 },
          { checkpointId: cp12.id, sortOrder: 3 },
        ],
      },
    },
  });

  const tour4 = await prisma.tour.create({
    data: {
      name: "Residential Evening Rounds",
      description: "Evening patrol of common areas in the residential tower",
      locationId: loc4.id,
      durationMin: 25,
      checkpoints: {
        create: [
          { checkpointId: cp13.id, sortOrder: 1 },
          { checkpointId: cp14.id, sortOrder: 2 },
          { checkpointId: cp15.id, sortOrder: 3 },
        ],
      },
    },
  });

  // Create some scan logs (recent activity)
  const now = new Date();
  const scans = [
    { userId: guard1.id, tourId: tour1.id, checkpointId: cp1.id, scannedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), notes: "All clear at main entrance" },
    { userId: guard1.id, tourId: tour1.id, checkpointId: cp5.id, scannedAt: new Date(now.getTime() - 1.8 * 60 * 60 * 1000) },
    { userId: guard1.id, tourId: tour1.id, checkpointId: cp2.id, scannedAt: new Date(now.getTime() - 1.5 * 60 * 60 * 1000), notes: "Noticed flickering light in section B" },
    { userId: guard1.id, tourId: tour1.id, checkpointId: cp3.id, scannedAt: new Date(now.getTime() - 1.2 * 60 * 60 * 1000), notes: "Temperature reading: 68°F - normal" },
    { userId: guard1.id, tourId: tour1.id, checkpointId: cp4.id, scannedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000) },
    { userId: guard2.id, tourId: tour2.id, checkpointId: cp6.id, scannedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000) },
    { userId: guard2.id, tourId: tour2.id, checkpointId: cp7.id, scannedAt: new Date(now.getTime() - 2.7 * 60 * 60 * 1000), notes: "Food court clear, all vendors closed" },
    { userId: guard3.id, tourId: tour3.id, checkpointId: cp10.id, scannedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000) },
    { userId: guard3.id, tourId: tour3.id, checkpointId: cp11.id, scannedAt: new Date(now.getTime() - 3.5 * 60 * 60 * 1000) },
    { userId: guard4.id, tourId: tour4.id, checkpointId: cp13.id, scannedAt: new Date(now.getTime() - 30 * 60 * 1000), notes: "Two late visitors signed in" },
  ];

  for (const scan of scans) {
    await prisma.scanLog.create({ data: scan });
  }

  // Create incidents
  await prisma.incident.create({
    data: {
      title: "Broken window on 2nd floor",
      description: "Found a cracked window in the east-side conference room. Glass is intact but has a large crack. Area has been cordoned off.",
      severity: "MEDIUM",
      status: "OPEN",
      locationId: loc1.id,
      reportedBy: guard1.id,
    },
  });

  await prisma.incident.create({
    data: {
      title: "Suspicious person near loading dock",
      description: "Unidentified individual seen near the loading dock at approximately 2:30 AM. Person left when approached. No damage found.",
      severity: "HIGH",
      status: "IN_PROGRESS",
      locationId: loc3.id,
      reportedBy: guard3.id,
    },
  });

  await prisma.incident.create({
    data: {
      title: "Water leak in parking garage",
      description: "Minor water leak detected on Level 1 of the parking garage near stairwell B. Maintenance has been notified.",
      severity: "LOW",
      status: "RESOLVED",
      locationId: loc2.id,
      reportedBy: guard2.id,
    },
  });

  await prisma.incident.create({
    data: {
      title: "Fire alarm malfunction - Building A",
      description: "False fire alarm triggered at 11:45 PM. Fire department responded, confirmed no fire. Alarm system needs inspection.",
      severity: "CRITICAL",
      status: "OPEN",
      locationId: loc3.id,
      reportedBy: supervisor1.id,
    },
  });

  await prisma.incident.create({
    data: {
      title: "Tailgating at lobby entrance",
      description: "Observed two unauthorized individuals entering the lobby by tailgating a resident. Individuals were stopped and escorted out.",
      severity: "MEDIUM",
      status: "CLOSED",
      locationId: loc4.id,
      reportedBy: guard4.id,
    },
  });

  // Create tasks
  await prisma.task.create({
    data: {
      title: "Replace batteries in emergency flashlights",
      description: "All emergency flashlights on floors 1-3 need battery replacement. Check expiry dates on new batteries.",
      priority: "MEDIUM",
      assignedTo: guard1.id,
      dueAt: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      title: "Submit weekly patrol report",
      description: "Compile and submit the weekly patrol summary report for the Downtown Office Complex.",
      priority: "HIGH",
      status: "IN_PROGRESS",
      assignedTo: supervisor1.id,
      dueAt: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      title: "Test fire alarm system - Warehouse A",
      description: "Coordinate with maintenance to perform monthly fire alarm test at the industrial park.",
      priority: "URGENT",
      assignedTo: guard3.id,
      dueAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // overdue
    },
  });

  await prisma.task.create({
    data: {
      title: "Update emergency contact list",
      description: "Review and update the emergency contact list for all four locations.",
      priority: "LOW",
      status: "COMPLETED",
      assignedTo: supervisor2.id,
      completedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      title: "Train new guard on patrol procedures",
      description: "Conduct onboarding patrol training with James Brown at the Riverside Residential Tower.",
      priority: "HIGH",
      assignedTo: supervisor1.id,
      dueAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("✅ Seed complete!");
  console.log(`   Users: ${7} (1 admin, 2 supervisors, 4 guards)`);
  console.log(`   Locations: 4`);
  console.log(`   Checkpoints: 15`);
  console.log(`   Tours: 4`);
  console.log(`   Scan logs: ${scans.length}`);
  console.log(`   Incidents: 5`);
  console.log(`   Tasks: 5`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
