"use server";

import { prisma } from "@/lib/db";
import { hashSync } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

async function requireSession() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session;
}

// ---------------------------------------------------------------------------
// Companies
// ---------------------------------------------------------------------------

export async function createCompany(formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;
  const logoUrl = formData.get("logoUrl") as string;

  await prisma.company.create({
    data: {
      name,
      address: address || null,
      phone: phone || null,
      email: email || null,
      logoUrl: logoUrl || null,
    },
  });

  revalidatePath("/dashboard/companies");
  redirect("/dashboard/companies");
}

export async function updateCompany(id: string, formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;
  const logoUrl = formData.get("logoUrl") as string;

  await prisma.company.update({
    where: { id },
    data: {
      name,
      address: address || null,
      phone: phone || null,
      email: email || null,
      logoUrl: logoUrl || null,
    },
  });

  revalidatePath("/dashboard/companies");
  redirect("/dashboard/companies");
}

export async function deleteCompany(id: string) {
  await requireSession();
  await prisma.company.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/companies");
}

// ---------------------------------------------------------------------------
// Helpers — cascade-delete children not covered by schema onDelete
// ---------------------------------------------------------------------------

type PrismaTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function deletePropertyChildren(tx: PrismaTx, propertyId: string) {
  // Delete scan logs tied to shifts at this property
  const shifts = await tx.shift.findMany({ where: { propertyId }, select: { id: true } });
  const shiftIds = shifts.map((s) => s.id);
  if (shiftIds.length) {
    await tx.scanLog.deleteMany({ where: { shiftId: { in: shiftIds } } });
    await tx.gpsLog.deleteMany({ where: { shiftId: { in: shiftIds } } });
  }
  await tx.shift.deleteMany({ where: { propertyId } });

  // Delete scan logs tied to checkpoints at this property
  const checkpoints = await tx.checkpoint.findMany({ where: { propertyId }, select: { id: true } });
  const cpIds = checkpoints.map((c) => c.id);
  if (cpIds.length) {
    await tx.scanLog.deleteMany({ where: { checkpointId: { in: cpIds } } });
  }

  // Delete scan logs tied to tours at this property
  const tours = await tx.tour.findMany({ where: { propertyId }, select: { id: true } });
  const tourIds = tours.map((t) => t.id);
  if (tourIds.length) {
    await tx.scanLog.deleteMany({ where: { tourId: { in: tourIds } } });
  }

  // Checkpoints & tours (after their scan logs are cleared above)
  await tx.checkpoint.deleteMany({ where: { propertyId } });
  await tx.tour.deleteMany({ where: { propertyId } });

  // Post orders & units
  await tx.postOrder.deleteMany({ where: { propertyId } });
  await tx.unit.deleteMany({ where: { propertyId } });

  // Parking children
  await tx.parkingPermit.deleteMany({ where: { propertyId } });
  await tx.parkingViolation.deleteMany({ where: { propertyId } });
  await tx.vehicle.deleteMany({ where: { propertyId } });

  // Reports & distribution
  await tx.propertyDamageReport.deleteMany({ where: { propertyId } });
  await tx.reportDistribution.deleteMany({ where: { propertyId } });

  // Incidents & tasks
  await tx.incident.deleteMany({ where: { propertyId } });
  await tx.task.deleteMany({ where: { propertyId } });
}

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

export async function createProperty(formData: FormData) {
  await requireSession();
  const companyId = formData.get("companyId") as string;
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const lat = formData.get("lat") as string;
  const lng = formData.get("lng") as string;
  const description = formData.get("description") as string;
  const gpsRadius = formData.get("gpsRadius") as string;
  const timezone = formData.get("timezone") as string;

  await prisma.property.create({
    data: {
      company: { connect: { id: companyId } },
      name,
      address,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      description: description || null,
      gpsRadius: gpsRadius ? parseFloat(gpsRadius) : 50,
      timezone: timezone || "UTC",
    },
  });

  revalidatePath("/dashboard/properties");
  redirect("/dashboard/properties");
}

export async function updateProperty(id: string, formData: FormData) {
  await requireSession();
  const companyId = formData.get("companyId") as string;
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const lat = formData.get("lat") as string;
  const lng = formData.get("lng") as string;
  const description = formData.get("description") as string;
  const gpsRadius = formData.get("gpsRadius") as string;
  const timezone = formData.get("timezone") as string;

  await prisma.property.update({
    where: { id },
    data: {
      companyId,
      name,
      address,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      description: description || null,
      gpsRadius: gpsRadius ? parseFloat(gpsRadius) : 50,
      timezone: timezone || "UTC",
    },
  });

  revalidatePath("/dashboard/properties");
  redirect("/dashboard/properties");
}

export async function deleteProperty(id: string) {
  await requireSession();
  await prisma.property.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/properties");
}

// ---------------------------------------------------------------------------
// Post Orders
// ---------------------------------------------------------------------------

export async function createPostOrder(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const priority = formData.get("priority") as string;

  await prisma.postOrder.create({
    data: {
      property: { connect: { id: propertyId } },
      title,
      content,
      priority:
        (priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM",
    },
  });

  revalidatePath(`/dashboard/properties/${propertyId}/post-orders`);
  redirect(`/dashboard/properties/${propertyId}/post-orders`);
}

export async function updatePostOrder(id: string, formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const priority = formData.get("priority") as string;

  await prisma.postOrder.update({
    where: { id },
    data: {
      propertyId,
      title,
      content,
      priority: priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
    },
  });

  revalidatePath(`/dashboard/properties/${propertyId}/post-orders`);
  redirect(`/dashboard/properties/${propertyId}/post-orders`);
}

export async function deletePostOrder(id: string) {
  await requireSession();
  await prisma.postOrder.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/properties");
}

// ---------------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------------

export async function createUnit(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const identifier = formData.get("identifier") as string;
  const floor = formData.get("floor") as string;
  const description = formData.get("description") as string;

  await prisma.unit.create({
    data: {
      property: { connect: { id: propertyId } },
      identifier,
      floor: floor || null,
      description: description || null,
    },
  });

  revalidatePath(`/dashboard/properties/${propertyId}/units`);
  redirect(`/dashboard/properties/${propertyId}/units`);
}

export async function updateUnit(id: string, formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const identifier = formData.get("identifier") as string;
  const floor = formData.get("floor") as string;
  const description = formData.get("description") as string;

  await prisma.unit.update({
    where: { id },
    data: {
      propertyId,
      identifier,
      floor: floor || null,
      description: description || null,
    },
  });

  revalidatePath(`/dashboard/properties/${propertyId}/units`);
  redirect(`/dashboard/properties/${propertyId}/units`);
}

export async function deleteUnit(id: string) {
  await requireSession();
  await prisma.unit.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/properties");
}

// ---------------------------------------------------------------------------
// Locations (legacy)
// ---------------------------------------------------------------------------

export async function createLocation(formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;
  const description = formData.get("description") as string;

  await prisma.location.create({
    data: {
      name,
      address,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      description: description || null,
    },
  });

  revalidatePath("/dashboard/locations");
  redirect("/dashboard/locations");
}

export async function updateLocation(id: string, formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;
  const description = formData.get("description") as string;

  await prisma.location.update({
    where: { id },
    data: {
      name,
      address,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      description: description || null,
    },
  });

  revalidatePath("/dashboard/locations");
  redirect("/dashboard/locations");
}

export async function deleteLocation(id: string) {
  await requireSession();
  await prisma.location.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/locations");
  revalidatePath("/dashboard/checkpoints");
  revalidatePath("/dashboard/tours");
}

// ---------------------------------------------------------------------------
// Checkpoints
// ---------------------------------------------------------------------------

export async function createCheckpoint(formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const instructions = formData.get("instructions") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;
  const scanType = formData.get("scanType") as string;

  await prisma.checkpoint.create({
    data: {
      name,
      locationId: locationId || null,
      propertyId: propertyId || null,
      instructions: instructions || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      scanType: (scanType as "QR" | "NFC" | "BARCODE") || "QR",
    },
  });

  revalidatePath("/dashboard/checkpoints");
  redirect("/dashboard/checkpoints");
}

export async function updateCheckpoint(id: string, formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const instructions = formData.get("instructions") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;
  const scanType = formData.get("scanType") as string;

  await prisma.checkpoint.update({
    where: { id },
    data: {
      name,
      locationId: locationId || null,
      propertyId: propertyId || null,
      instructions: instructions || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      scanType: (scanType as "QR" | "NFC" | "BARCODE") || "QR",
    },
  });

  revalidatePath("/dashboard/checkpoints");
  redirect("/dashboard/checkpoints");
}

export async function deleteCheckpoint(id: string) {
  await requireSession();
  await prisma.checkpoint.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/checkpoints");
}

// ---------------------------------------------------------------------------
// Tours
// ---------------------------------------------------------------------------

export async function createTour(formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const durationMin = formData.get("durationMin") as string;
  const checkpointIds = formData.getAll("checkpointIds") as string[];

  await prisma.tour.create({
    data: {
      name,
      description: description || null,
      locationId: locationId || null,
      propertyId: propertyId || null,
      durationMin: durationMin ? parseInt(durationMin, 10) : 60,
      checkpoints: {
        create: checkpointIds.map((cpId, index) => ({
          checkpointId: cpId,
          sortOrder: index + 1,
        })),
      },
    },
  });

  revalidatePath("/dashboard/tours");
  redirect("/dashboard/tours");
}

export async function updateTour(id: string, formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const durationMin = formData.get("durationMin") as string;
  const checkpointIds = formData.getAll("checkpointIds") as string[];

  // Delete existing tour-checkpoint relations then recreate
  await prisma.tourCheckpoint.deleteMany({ where: { tourId: id } });

  await prisma.tour.update({
    where: { id },
    data: {
      name,
      description: description || null,
      locationId: locationId || null,
      propertyId: propertyId || null,
      durationMin: durationMin ? parseInt(durationMin, 10) : 60,
      checkpoints: {
        create: checkpointIds.map((cpId, index) => ({
          checkpointId: cpId,
          sortOrder: index + 1,
        })),
      },
    },
  });

  revalidatePath("/dashboard/tours");
  redirect("/dashboard/tours");
}

export async function deleteTour(id: string) {
  await requireSession();
  await prisma.tour.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/tours");
}

// ---------------------------------------------------------------------------
// Incidents
// ---------------------------------------------------------------------------

export async function createIncident(formData: FormData) {
  await requireSession();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const severity = formData.get("severity") as string;
  const status = formData.get("status") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const photoUrl = formData.get("photoUrl") as string;
  const category = formData.get("category") as string;
  const urgency = formData.get("urgency") as string;
  const audioUrl = formData.get("audioUrl") as string;
  const unitId = formData.get("unitId") as string;

  await prisma.incident.create({
    data: {
      title,
      description,
      severity: severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      status:
        (status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED") || "OPEN",
      ...(locationId ? { location: { connect: { id: locationId } } } : {}),
      ...(propertyId ? { property: { connect: { id: propertyId } } } : {}),
      reporter: { connect: { id: reportedBy } },
      photoUrl: photoUrl || null,
      category:
        (category as "SECURITY" | "MAINTENANCE" | "PARKING") || "SECURITY",
      urgency: (urgency as "ROUTINE" | "ELEVATED" | "URGENT") || "ROUTINE",
      audioUrl: audioUrl || null,
      ...(unitId ? { unit: { connect: { id: unitId } } } : {}),
    },
  });

  revalidatePath("/dashboard/incidents");
  redirect("/dashboard/incidents");
}

export async function updateIncident(id: string, formData: FormData) {
  await requireSession();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const severity = formData.get("severity") as string;
  const status = formData.get("status") as string;
  const locationId = formData.get("locationId") as string;
  const propertyId = formData.get("propertyId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const photoUrl = formData.get("photoUrl") as string;
  const category = formData.get("category") as string;
  const urgency = formData.get("urgency") as string;
  const audioUrl = formData.get("audioUrl") as string;
  const unitId = formData.get("unitId") as string;

  await prisma.incident.update({
    where: { id },
    data: {
      title,
      description,
      severity: severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      status: status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
      locationId: locationId || null,
      propertyId: propertyId || null,
      reportedBy,
      photoUrl: photoUrl || null,
      category:
        (category as "SECURITY" | "MAINTENANCE" | "PARKING") || "SECURITY",
      urgency: (urgency as "ROUTINE" | "ELEVATED" | "URGENT") || "ROUTINE",
      audioUrl: audioUrl || null,
      unitId: unitId || null,
    },
  });

  revalidatePath("/dashboard/incidents");
  redirect("/dashboard/incidents");
}

export async function deleteIncident(id: string) {
  await requireSession();
  await prisma.incident.delete({ where: { id } });
  revalidatePath("/dashboard/incidents");
  revalidatePath("/dashboard/monitor");
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function createTask(formData: FormData) {
  await requireSession();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;
  const assignedTo = formData.get("assignedTo") as string;
  const propertyId = formData.get("propertyId") as string;
  const dueAt = formData.get("dueAt") as string;
  const scheduledReminder = formData.get("scheduledReminder") as string;
  const reminderIntervalMin = formData.get("reminderIntervalMin") as string;

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      priority:
        (priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM",
      status:
        (status as "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED") ||
        "PENDING",
      assignee: { connect: { id: assignedTo } },
      ...(propertyId ? { property: { connect: { id: propertyId } } } : {}),
      dueAt: dueAt ? new Date(dueAt) : null,
      scheduledReminder: scheduledReminder
        ? new Date(scheduledReminder)
        : null,
      reminderIntervalMin: reminderIntervalMin
        ? parseInt(reminderIntervalMin, 10)
        : null,
    },
  });

  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

export async function updateTask(id: string, formData: FormData) {
  await requireSession();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;
  const assignedTo = formData.get("assignedTo") as string;
  const propertyId = formData.get("propertyId") as string;
  const dueAt = formData.get("dueAt") as string;
  const scheduledReminder = formData.get("scheduledReminder") as string;
  const reminderIntervalMin = formData.get("reminderIntervalMin") as string;

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description: description || null,
      priority: priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
      status: status as "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED",
      assignedTo,
      propertyId: propertyId || null,
      dueAt: dueAt ? new Date(dueAt) : null,
      scheduledReminder: scheduledReminder
        ? new Date(scheduledReminder)
        : null,
      reminderIntervalMin: reminderIntervalMin
        ? parseInt(reminderIntervalMin, 10)
        : null,
    },
  });

  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

export async function deleteTask(id: string) {
  await requireSession();
  await prisma.task.delete({ where: { id } });
  revalidatePath("/dashboard/tasks");
}

// ---------------------------------------------------------------------------
// Users (Guards)
// ---------------------------------------------------------------------------

export async function createUser(formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;
  const phone = formData.get("phone") as string;
  const companyId = formData.get("companyId") as string;
  const propertyId = formData.get("propertyId") as string;

  const hashedPassword = hashSync(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: (role as "ADMIN" | "SUPERVISOR" | "PROPERTY_ADMIN" | "GUARD") || "GUARD",
      phone: phone || null,
      ...(companyId ? { company: { connect: { id: companyId } } } : {}),
      ...(propertyId ? { property: { connect: { id: propertyId } } } : {}),
    },
  });

  revalidatePath("/dashboard/guards");
  redirect("/dashboard/guards");
}

export async function updateUser(id: string, formData: FormData) {
  await requireSession();
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;
  const phone = formData.get("phone") as string;
  const companyId = formData.get("companyId") as string;
  const propertyId = formData.get("propertyId") as string;

  const data: Record<string, unknown> = {
    name,
    email,
    role: role as "ADMIN" | "SUPERVISOR" | "PROPERTY_ADMIN" | "GUARD",
    phone: phone || null,
    companyId: companyId || null,
    propertyId: propertyId || null,
  };

  // Only hash and update password if one was provided
  if (password && password.trim().length > 0) {
    data.password = hashSync(password, 10);
  }

  await prisma.user.update({
    where: { id },
    data,
  });

  revalidatePath("/dashboard/guards");
  redirect("/dashboard/guards");
}

export async function deleteUser(id: string) {
  await requireSession();
  await prisma.user.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/guards");
}

// ---------------------------------------------------------------------------
// Vehicles
// ---------------------------------------------------------------------------

export async function createVehicle(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const licensePlate = formData.get("licensePlate") as string;
  const make = formData.get("make") as string;
  const model = formData.get("model") as string;
  const color = formData.get("color") as string;
  const ownerName = formData.get("ownerName") as string;
  const ownerUnit = formData.get("ownerUnit") as string;
  const permitNumber = formData.get("permitNumber") as string;
  const permitExpiry = formData.get("permitExpiry") as string;

  await prisma.vehicle.create({
    data: {
      property: { connect: { id: propertyId } },
      licensePlate,
      make: make || null,
      model: model || null,
      color: color || null,
      ownerName: ownerName || null,
      ownerUnit: ownerUnit || null,
      permitNumber: permitNumber || null,
      permitExpiry: permitExpiry ? new Date(permitExpiry) : null,
    },
  });

  revalidatePath("/dashboard/parking/vehicles");
  redirect("/dashboard/parking/vehicles");
}

export async function updateVehicle(id: string, formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const licensePlate = formData.get("licensePlate") as string;
  const make = formData.get("make") as string;
  const model = formData.get("model") as string;
  const color = formData.get("color") as string;
  const ownerName = formData.get("ownerName") as string;
  const ownerUnit = formData.get("ownerUnit") as string;
  const permitNumber = formData.get("permitNumber") as string;
  const permitExpiry = formData.get("permitExpiry") as string;

  await prisma.vehicle.update({
    where: { id },
    data: {
      propertyId,
      licensePlate,
      make: make || null,
      model: model || null,
      color: color || null,
      ownerName: ownerName || null,
      ownerUnit: ownerUnit || null,
      permitNumber: permitNumber || null,
      permitExpiry: permitExpiry ? new Date(permitExpiry) : null,
    },
  });

  revalidatePath("/dashboard/parking/vehicles");
  redirect("/dashboard/parking/vehicles");
}

export async function deleteVehicle(id: string) {
  await requireSession();
  await prisma.vehicle.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/parking/vehicles");
}

// ---------------------------------------------------------------------------
// Parking Violations
// ---------------------------------------------------------------------------

export async function createParkingViolation(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const vehicleId = formData.get("vehicleId") as string;
  const licensePlate = formData.get("licensePlate") as string;
  const violationType = formData.get("violationType") as string;
  const description = formData.get("description") as string;
  const photoUrl = formData.get("photoUrl") as string;
  const lat = formData.get("lat") as string;
  const lng = formData.get("lng") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const status = formData.get("status") as string;

  await prisma.parkingViolation.create({
    data: {
      property: { connect: { id: propertyId } },
      ...(vehicleId ? { vehicle: { connect: { id: vehicleId } } } : {}),
      licensePlate,
      violationType: violationType as
        | "NO_PERMIT"
        | "EXPIRED_PERMIT"
        | "FIRE_LANE"
        | "HANDICAP"
        | "RESERVED"
        | "DOUBLE_PARKED"
        | "OTHER",
      description: description || null,
      photoUrl: photoUrl || null,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      reporter: { connect: { id: reportedBy } },
      status:
        (status as "OPEN" | "WARNING" | "TOW" | "RESOLVED") || "OPEN",
    },
  });

  revalidatePath("/dashboard/parking/violations");
  redirect("/dashboard/parking/violations");
}

export async function updateParkingViolation(
  id: string,
  formData: FormData,
) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const vehicleId = formData.get("vehicleId") as string;
  const licensePlate = formData.get("licensePlate") as string;
  const violationType = formData.get("violationType") as string;
  const description = formData.get("description") as string;
  const photoUrl = formData.get("photoUrl") as string;
  const lat = formData.get("lat") as string;
  const lng = formData.get("lng") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const status = formData.get("status") as string;

  await prisma.parkingViolation.update({
    where: { id },
    data: {
      propertyId,
      vehicleId: vehicleId || null,
      licensePlate,
      violationType: violationType as
        | "NO_PERMIT"
        | "EXPIRED_PERMIT"
        | "FIRE_LANE"
        | "HANDICAP"
        | "RESERVED"
        | "DOUBLE_PARKED"
        | "OTHER",
      description: description || null,
      photoUrl: photoUrl || null,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      reportedBy,
      status: status as "OPEN" | "WARNING" | "TOW" | "RESOLVED",
    },
  });

  revalidatePath("/dashboard/parking/violations");
  redirect("/dashboard/parking/violations");
}

export async function deleteParkingViolation(id: string) {
  await requireSession();
  await prisma.parkingViolation.delete({ where: { id } });
  revalidatePath("/dashboard/parking/violations");
}

// ---------------------------------------------------------------------------
// Parking Permits
// ---------------------------------------------------------------------------

export async function createParkingPermit(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const vehicleId = formData.get("vehicleId") as string;
  const type = formData.get("type") as string;
  const startDate = formData.get("startDate") as string;
  const endDate = formData.get("endDate") as string;
  const issuedBy = formData.get("issuedBy") as string;

  await prisma.parkingPermit.create({
    data: {
      property: { connect: { id: propertyId } },
      vehicle: { connect: { id: vehicleId } },
      type: (type as "RESIDENT" | "VISITOR" | "TEMPORARY") || "RESIDENT",
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      issuer: { connect: { id: issuedBy } },
    },
  });

  revalidatePath("/dashboard/parking/permits");
  redirect("/dashboard/parking/permits");
}

export async function updateParkingPermit(id: string, formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const vehicleId = formData.get("vehicleId") as string;
  const type = formData.get("type") as string;
  const startDate = formData.get("startDate") as string;
  const endDate = formData.get("endDate") as string;
  const issuedBy = formData.get("issuedBy") as string;

  await prisma.parkingPermit.update({
    where: { id },
    data: {
      propertyId,
      vehicleId,
      type: type as "RESIDENT" | "VISITOR" | "TEMPORARY",
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      issuedBy,
    },
  });

  revalidatePath("/dashboard/parking/permits");
  redirect("/dashboard/parking/permits");
}

export async function deleteParkingPermit(id: string) {
  await requireSession();
  await prisma.parkingPermit.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/parking/permits");
}

// ---------------------------------------------------------------------------
// Property Damage Reports
// ---------------------------------------------------------------------------

export async function createPropertyDamageReport(formData: FormData) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const itemsDamaged = formData.get("itemsDamaged") as string;
  const location = formData.get("location") as string;
  const witnessName = formData.get("witnessName") as string;
  const witnessContact = formData.get("witnessContact") as string;
  const emergencyServicesCalled = formData.get(
    "emergencyServicesCalled",
  ) as string;
  const emergencyServicesDetails = formData.get(
    "emergencyServicesDetails",
  ) as string;
  const actionsTaken = formData.get("actionsTaken") as string;
  const photoUrls = formData.get("photoUrls") as string;
  const status = formData.get("status") as string;

  await prisma.propertyDamageReport.create({
    data: {
      property: { connect: { id: propertyId } },
      reporter: { connect: { id: reportedBy } },
      title,
      description,
      itemsDamaged: itemsDamaged || null,
      location: location || null,
      witnessName: witnessName || null,
      witnessContact: witnessContact || null,
      emergencyServicesCalled: emergencyServicesCalled === "true",
      emergencyServicesDetails: emergencyServicesDetails || null,
      actionsTaken: actionsTaken || null,
      photoUrls: photoUrls || null,
      status:
        (status as "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED") || "OPEN",
    },
  });

  revalidatePath("/dashboard/reports/property-damage");
  redirect("/dashboard/reports/property-damage");
}

export async function updatePropertyDamageReport(
  id: string,
  formData: FormData,
) {
  await requireSession();
  const propertyId = formData.get("propertyId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const itemsDamaged = formData.get("itemsDamaged") as string;
  const location = formData.get("location") as string;
  const witnessName = formData.get("witnessName") as string;
  const witnessContact = formData.get("witnessContact") as string;
  const emergencyServicesCalled = formData.get(
    "emergencyServicesCalled",
  ) as string;
  const emergencyServicesDetails = formData.get(
    "emergencyServicesDetails",
  ) as string;
  const actionsTaken = formData.get("actionsTaken") as string;
  const photoUrls = formData.get("photoUrls") as string;
  const status = formData.get("status") as string;

  await prisma.propertyDamageReport.update({
    where: { id },
    data: {
      propertyId,
      reportedBy,
      title,
      description,
      itemsDamaged: itemsDamaged || null,
      location: location || null,
      witnessName: witnessName || null,
      witnessContact: witnessContact || null,
      emergencyServicesCalled: emergencyServicesCalled === "true",
      emergencyServicesDetails: emergencyServicesDetails || null,
      actionsTaken: actionsTaken || null,
      photoUrls: photoUrls || null,
      status: status as "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED",
    },
  });

  revalidatePath("/dashboard/reports/property-damage");
  redirect("/dashboard/reports/property-damage");
}

export async function deletePropertyDamageReport(id: string) {
  await requireSession();
  await prisma.propertyDamageReport.delete({ where: { id } });
  revalidatePath("/dashboard/reports/property-damage");
}

// ---------------------------------------------------------------------------
// Report Distributions
// ---------------------------------------------------------------------------

export async function createReportDistribution(formData: FormData) {
  await requireSession();
  const reportType = formData.get("reportType") as string;
  const propertyId = formData.get("propertyId") as string;
  const recipientEmail = formData.get("recipientEmail") as string;
  const frequency = formData.get("frequency") as string;
  const scheduledHour = formData.get("scheduledHour") as string;

  await prisma.reportDistribution.create({
    data: {
      reportType,
      property: { connect: { id: propertyId } },
      recipientEmail,
      frequency: (frequency as "DAILY" | "WEEKLY") || "DAILY",
      scheduledHour: scheduledHour ? parseInt(scheduledHour, 10) : 4,
    },
  });

  revalidatePath("/dashboard/reports/distributions");
  redirect("/dashboard/reports/distributions");
}

export async function updateReportDistribution(
  id: string,
  formData: FormData,
) {
  await requireSession();
  const reportType = formData.get("reportType") as string;
  const recipientEmail = formData.get("recipientEmail") as string;
  const frequency = formData.get("frequency") as string;
  const scheduledHour = formData.get("scheduledHour") as string;
  const active = formData.get("active") as string;

  await prisma.reportDistribution.update({
    where: { id },
    data: {
      reportType,
      recipientEmail,
      frequency: (frequency as "DAILY" | "WEEKLY") || "DAILY",
      scheduledHour: scheduledHour ? parseInt(scheduledHour, 10) : 4,
      active: active !== "false",
    },
  });

  revalidatePath("/dashboard/reports/distributions");
  redirect("/dashboard/reports/distributions");
}

export async function deleteReportDistribution(id: string) {
  await requireSession();
  await prisma.reportDistribution.updateMany({ where: { id }, data: { active: false } });
  revalidatePath("/dashboard/reports/distributions");
}
