import path from "node:path";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { hashSync } from "bcryptjs";

const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create default company
  const company = await prisma.company.create({
    data: {
      name: "GuardPro Security",
      address: "123 Security Blvd, Suite 100",
      phone: "+1-555-0100",
      email: "info@guardpro.com",
    },
  });

  // Create users with companyId
  const admin = await prisma.user.upsert({
    where: { email: "admin@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "admin@guardpro.com",
      name: "Sarah Mitchell",
      password: hashSync("admin123", 10),
      role: "ADMIN",
      phone: "+1-555-0100",
      companyId: company.id,
    },
  });

  const supervisor1 = await prisma.user.upsert({
    where: { email: "john.s@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "john.s@guardpro.com",
      name: "John Sullivan",
      password: hashSync("super123", 10),
      role: "SUPERVISOR",
      phone: "+1-555-0201",
      companyId: company.id,
    },
  });

  const supervisor2 = await prisma.user.upsert({
    where: { email: "maria.g@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "maria.g@guardpro.com",
      name: "Maria Garcia",
      password: hashSync("super123", 10),
      role: "SUPERVISOR",
      phone: "+1-555-0202",
      companyId: company.id,
    },
  });

  const guard1 = await prisma.user.upsert({
    where: { email: "mike.w@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "mike.w@guardpro.com",
      name: "Mike Williams",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0301",
      companyId: company.id,
    },
  });

  const guard2 = await prisma.user.upsert({
    where: { email: "david.j@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "david.j@guardpro.com",
      name: "David Johnson",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0302",
      companyId: company.id,
    },
  });

  const guard3 = await prisma.user.upsert({
    where: { email: "lisa.c@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "lisa.c@guardpro.com",
      name: "Lisa Chen",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0303",
      companyId: company.id,
    },
  });

  const guard4 = await prisma.user.upsert({
    where: { email: "james.b@guardpro.com" },
    update: { companyId: company.id },
    create: {
      email: "james.b@guardpro.com",
      name: "James Brown",
      password: hashSync("guard123", 10),
      role: "GUARD",
      phone: "+1-555-0304",
      companyId: company.id,
    },
  });

  // Create properties (new model replacing locations for new features)
  const prop1 = await prisma.property.create({
    data: {
      companyId: company.id,
      name: "Downtown Office Complex",
      address: "123 Main St, Downtown",
      lat: 40.7128,
      lng: -74.006,
      description: "Main office building with 3 floors, underground parking, and rooftop access",
      gpsRadius: 50,
      timezone: "America/New_York",
    },
  });

  const prop2 = await prisma.property.create({
    data: {
      companyId: company.id,
      name: "Westfield Shopping Mall",
      address: "456 Commerce Ave, Westside",
      lat: 40.7282,
      lng: -73.7949,
      description: "Large retail mall with 2 levels, food court, and parking structure",
      gpsRadius: 75,
      timezone: "America/New_York",
    },
  });

  const prop3 = await prisma.property.create({
    data: {
      companyId: company.id,
      name: "Harbor Industrial Park",
      address: "789 Industrial Blvd, Harbor District",
      lat: 40.6892,
      lng: -74.0445,
      description: "Industrial warehouses and loading docks near the waterfront",
      gpsRadius: 100,
      timezone: "America/New_York",
    },
  });

  const prop4 = await prisma.property.create({
    data: {
      companyId: company.id,
      name: "Riverside Residential Tower",
      address: "321 River Road, East Bank",
      lat: 40.7489,
      lng: -73.9681,
      description: "25-story residential building with lobby, gym, and underground parking",
      gpsRadius: 40,
      timezone: "America/New_York",
    },
  });

  // Also create legacy locations for backward compat
  const loc1 = await prisma.location.create({
    data: { name: prop1.name, address: prop1.address, latitude: prop1.lat, longitude: prop1.lng, description: prop1.description },
  });
  const loc2 = await prisma.location.create({
    data: { name: prop2.name, address: prop2.address, latitude: prop2.lat, longitude: prop2.lng, description: prop2.description },
  });
  const loc3 = await prisma.location.create({
    data: { name: prop3.name, address: prop3.address, latitude: prop3.lat, longitude: prop3.lng, description: prop3.description },
  });
  const loc4 = await prisma.location.create({
    data: { name: prop4.name, address: prop4.address, latitude: prop4.lat, longitude: prop4.lng, description: prop4.description },
  });

  // Create checkpoints linked to BOTH property and location
  const cp1 = await prisma.checkpoint.create({
    data: { name: "Main Entrance", locationId: loc1.id, propertyId: prop1.id, instructions: "Check all doors are locked. Verify security cameras operational.", latitude: 40.7128, longitude: -74.006, scanType: "QR" },
  });
  const cp2 = await prisma.checkpoint.create({
    data: { name: "Parking Garage - Level 1", locationId: loc1.id, propertyId: prop1.id, instructions: "Walk through entire level. Check for suspicious vehicles.", latitude: 40.7127, longitude: -74.0062, scanType: "QR" },
  });
  const cp3 = await prisma.checkpoint.create({
    data: { name: "Server Room", locationId: loc1.id, propertyId: prop1.id, instructions: "Verify door is locked. Check temperature display.", latitude: 40.7129, longitude: -74.0058, scanType: "NFC" },
  });
  const cp4 = await prisma.checkpoint.create({
    data: { name: "Rooftop Access", locationId: loc1.id, propertyId: prop1.id, instructions: "Ensure rooftop door is secured. Check HVAC units.", latitude: 40.713, longitude: -74.0061, scanType: "QR" },
  });
  const cp5 = await prisma.checkpoint.create({
    data: { name: "Loading Dock", locationId: loc1.id, propertyId: prop1.id, instructions: "Verify roll-up doors are closed and locked.", latitude: 40.7126, longitude: -74.0065, scanType: "BARCODE" },
  });

  const cp6 = await prisma.checkpoint.create({
    data: { name: "North Entrance", locationId: loc2.id, propertyId: prop2.id, instructions: "Check glass doors and locks.", latitude: 40.7283, longitude: -73.795, scanType: "QR" },
  });
  const cp7 = await prisma.checkpoint.create({
    data: { name: "Food Court", locationId: loc2.id, propertyId: prop2.id, instructions: "Walk through food court area. Check fire exits.", latitude: 40.7281, longitude: -73.7948, scanType: "QR" },
  });
  const cp8 = await prisma.checkpoint.create({
    data: { name: "Parking Structure - Level 2", locationId: loc2.id, propertyId: prop2.id, instructions: "Drive through and walk stairwells.", latitude: 40.7284, longitude: -73.7952, scanType: "QR" },
  });
  const cp9 = await prisma.checkpoint.create({
    data: { name: "South Entrance", locationId: loc2.id, propertyId: prop2.id, instructions: "Check all doors secured.", latitude: 40.728, longitude: -73.7946, scanType: "QR" },
  });

  const cp10 = await prisma.checkpoint.create({
    data: { name: "Main Gate", locationId: loc3.id, propertyId: prop3.id, instructions: "Verify gate is locked. Check fence for damage.", latitude: 40.6893, longitude: -74.0446, scanType: "QR" },
  });
  const cp11 = await prisma.checkpoint.create({
    data: { name: "Warehouse A", locationId: loc3.id, propertyId: prop3.id, instructions: "Check all roll-up doors. Verify interior temperature.", latitude: 40.6891, longitude: -74.0443, scanType: "NFC" },
  });
  const cp12 = await prisma.checkpoint.create({
    data: { name: "Loading Bay", locationId: loc3.id, propertyId: prop3.id, instructions: "Inspect loading area. Check for unauthorized containers.", latitude: 40.6894, longitude: -74.0448, scanType: "QR" },
  });

  const cp13 = await prisma.checkpoint.create({
    data: { name: "Lobby", locationId: loc4.id, propertyId: prop4.id, instructions: "Monitor entrance. Check sign-in log.", latitude: 40.749, longitude: -73.9682, scanType: "QR" },
  });
  const cp14 = await prisma.checkpoint.create({
    data: { name: "Parking Garage", locationId: loc4.id, propertyId: prop4.id, instructions: "Walk all levels. Check for unauthorized vehicles.", latitude: 40.7488, longitude: -73.968, scanType: "QR" },
  });
  const cp15 = await prisma.checkpoint.create({
    data: { name: "Gym & Pool Area", locationId: loc4.id, propertyId: prop4.id, instructions: "Verify doors locked after hours. Check pool safety equipment.", latitude: 40.7491, longitude: -73.9683, scanType: "NFC" },
  });

  // Create tours linked to BOTH property and location
  await prisma.tour.create({
    data: {
      name: "Nightly Office Patrol",
      description: "Standard nightly patrol covering all key areas",
      locationId: loc1.id,
      propertyId: prop1.id,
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

  await prisma.tour.create({
    data: {
      name: "Mall Closing Sweep",
      description: "End-of-day sweep of all mall areas",
      locationId: loc2.id,
      propertyId: prop2.id,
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

  await prisma.tour.create({
    data: {
      name: "Industrial Perimeter Check",
      description: "Perimeter and building security check",
      locationId: loc3.id,
      propertyId: prop3.id,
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

  await prisma.tour.create({
    data: {
      name: "Residential Evening Rounds",
      description: "Evening patrol of common areas",
      locationId: loc4.id,
      propertyId: prop4.id,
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

  // Create post orders
  await prisma.postOrder.create({
    data: {
      propertyId: prop1.id,
      title: "Office Building Access Protocol",
      content: "All visitors must present valid photo ID at the front desk. After hours (7 PM - 7 AM), only authorized personnel with key cards may enter. Log all after-hours entries.",
      priority: "HIGH",
    },
  });

  await prisma.postOrder.create({
    data: {
      propertyId: prop4.id,
      title: "Lobby Security Procedures",
      content: "Monitor all entrances. Require sign-in for all visitors. No packages left unattended in lobby. Report any suspicious behavior immediately.",
      priority: "HIGH",
    },
  });

  await prisma.postOrder.create({
    data: {
      propertyId: prop3.id,
      title: "Emergency Procedures",
      content: "In case of fire: activate alarm, call 911, guide personnel to assembly point at north parking lot. In case of security threat: call 911, lock down entrances, notify supervisor.",
      priority: "URGENT",
    },
  });

  // Create units for residential property
  await prisma.unit.createMany({
    data: [
      { propertyId: prop4.id, identifier: "101", floor: "1" },
      { propertyId: prop4.id, identifier: "102", floor: "1" },
      { propertyId: prop4.id, identifier: "201", floor: "2" },
      { propertyId: prop4.id, identifier: "202", floor: "2" },
      { propertyId: prop4.id, identifier: "301", floor: "3" },
      { propertyId: prop4.id, identifier: "PH-1", floor: "25" },
    ],
  });

  // Create incidents linked to both location and property
  await prisma.incident.create({
    data: {
      title: "Broken window on 2nd floor",
      description: "Found a cracked window in the east-side conference room. Glass is intact but has a large crack.",
      severity: "MEDIUM",
      status: "OPEN",
      locationId: loc1.id,
      propertyId: prop1.id,
      reportedBy: guard1.id,
      category: "MAINTENANCE",
      urgency: "ELEVATED",
    },
  });

  await prisma.incident.create({
    data: {
      title: "Suspicious person near loading dock",
      description: "Unidentified individual seen near the loading dock at approximately 2:30 AM. Person left when approached.",
      severity: "HIGH",
      status: "IN_PROGRESS",
      locationId: loc3.id,
      propertyId: prop3.id,
      reportedBy: guard3.id,
      category: "SECURITY",
      urgency: "URGENT",
    },
  });

  await prisma.incident.create({
    data: {
      title: "Water leak in parking garage",
      description: "Minor water leak detected on Level 1 of the parking garage near stairwell B.",
      severity: "LOW",
      status: "RESOLVED",
      locationId: loc2.id,
      propertyId: prop2.id,
      reportedBy: guard2.id,
      category: "MAINTENANCE",
      urgency: "ROUTINE",
    },
  });

  await prisma.incident.create({
    data: {
      title: "Fire alarm malfunction - Building A",
      description: "False fire alarm triggered at 11:45 PM. Fire department responded, confirmed no fire.",
      severity: "CRITICAL",
      status: "OPEN",
      locationId: loc3.id,
      propertyId: prop3.id,
      reportedBy: supervisor1.id,
      category: "SECURITY",
      urgency: "URGENT",
    },
  });

  await prisma.incident.create({
    data: {
      title: "Tailgating at lobby entrance",
      description: "Observed two unauthorized individuals entering the lobby by tailgating a resident.",
      severity: "MEDIUM",
      status: "CLOSED",
      locationId: loc4.id,
      propertyId: prop4.id,
      reportedBy: guard4.id,
      category: "SECURITY",
      urgency: "ELEVATED",
    },
  });

  // Create tasks with propertyId
  await prisma.task.create({
    data: {
      title: "Replace batteries in emergency flashlights",
      description: "All emergency flashlights on floors 1-3 need battery replacement.",
      priority: "MEDIUM",
      assignedTo: guard1.id,
      propertyId: prop1.id,
      dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      title: "Submit weekly patrol report",
      description: "Compile and submit the weekly patrol summary report.",
      priority: "HIGH",
      status: "IN_PROGRESS",
      assignedTo: supervisor1.id,
      propertyId: prop1.id,
      dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      title: "Test fire alarm system - Warehouse A",
      description: "Coordinate with maintenance to perform monthly fire alarm test.",
      priority: "URGENT",
      assignedTo: guard3.id,
      propertyId: prop3.id,
      dueAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  // Create sample vehicles for parking module
  await prisma.vehicle.createMany({
    data: [
      { propertyId: prop4.id, licensePlate: "ABC-1234", make: "Toyota", model: "Camry", color: "Silver", ownerName: "John Resident", ownerUnit: "201" },
      { propertyId: prop4.id, licensePlate: "XYZ-5678", make: "Honda", model: "Civic", color: "Blue", ownerName: "Jane Resident", ownerUnit: "301" },
      { propertyId: prop4.id, licensePlate: "DEF-9012", make: "BMW", model: "X5", color: "Black", ownerName: "Bob Owner", ownerUnit: "PH-1" },
    ],
  });

  console.log("Seed completed successfully!");
  console.log(`  Company: ${company.name}`);
  console.log(`  Users: 7 (1 admin, 2 supervisors, 4 guards)`);
  console.log(`  Properties: 4`);
  console.log(`  Locations: 4 (legacy)`);
  console.log(`  Checkpoints: 15`);
  console.log(`  Tours: 4`);
  console.log(`  Post Orders: 3`);
  console.log(`  Units: 6`);
  console.log(`  Incidents: 5`);
  console.log(`  Tasks: 3`);
  console.log(`  Vehicles: 3`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
