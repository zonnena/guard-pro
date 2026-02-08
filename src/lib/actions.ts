"use server";

import { prisma } from "@/lib/db";
import { hashSync } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------

export async function createLocation(formData: FormData) {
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
  await prisma.location.delete({ where: { id } });
  revalidatePath("/dashboard/locations");
}

// ---------------------------------------------------------------------------
// Checkpoints
// ---------------------------------------------------------------------------

export async function createCheckpoint(formData: FormData) {
  const name = formData.get("name") as string;
  const locationId = formData.get("locationId") as string;
  const instructions = formData.get("instructions") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;

  await prisma.checkpoint.create({
    data: {
      name,
      locationId,
      instructions: instructions || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
    },
  });

  revalidatePath("/dashboard/checkpoints");
  redirect("/dashboard/checkpoints");
}

export async function updateCheckpoint(id: string, formData: FormData) {
  const name = formData.get("name") as string;
  const locationId = formData.get("locationId") as string;
  const instructions = formData.get("instructions") as string;
  const latitude = formData.get("latitude") as string;
  const longitude = formData.get("longitude") as string;

  await prisma.checkpoint.update({
    where: { id },
    data: {
      name,
      locationId,
      instructions: instructions || null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
    },
  });

  revalidatePath("/dashboard/checkpoints");
  redirect("/dashboard/checkpoints");
}

export async function deleteCheckpoint(id: string) {
  await prisma.checkpoint.delete({ where: { id } });
  revalidatePath("/dashboard/checkpoints");
}

// ---------------------------------------------------------------------------
// Tours
// ---------------------------------------------------------------------------

export async function createTour(formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const locationId = formData.get("locationId") as string;
  const durationMin = formData.get("durationMin") as string;
  const checkpointIds = formData.getAll("checkpointIds") as string[];

  await prisma.tour.create({
    data: {
      name,
      description: description || null,
      locationId,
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
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const locationId = formData.get("locationId") as string;
  const durationMin = formData.get("durationMin") as string;
  const checkpointIds = formData.getAll("checkpointIds") as string[];

  // Delete existing tour-checkpoint relations then recreate
  await prisma.tourCheckpoint.deleteMany({ where: { tourId: id } });

  await prisma.tour.update({
    where: { id },
    data: {
      name,
      description: description || null,
      locationId,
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
  await prisma.tour.delete({ where: { id } });
  revalidatePath("/dashboard/tours");
}

// ---------------------------------------------------------------------------
// Incidents
// ---------------------------------------------------------------------------

export async function createIncident(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const severity = formData.get("severity") as string;
  const status = formData.get("status") as string;
  const locationId = formData.get("locationId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const photoUrl = formData.get("photoUrl") as string;

  await prisma.incident.create({
    data: {
      title,
      description,
      severity: severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      status: (status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED") || "OPEN",
      locationId,
      reportedBy,
      photoUrl: photoUrl || null,
    },
  });

  revalidatePath("/dashboard/incidents");
  redirect("/dashboard/incidents");
}

export async function updateIncident(id: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const severity = formData.get("severity") as string;
  const status = formData.get("status") as string;
  const locationId = formData.get("locationId") as string;
  const reportedBy = formData.get("reportedBy") as string;
  const photoUrl = formData.get("photoUrl") as string;

  await prisma.incident.update({
    where: { id },
    data: {
      title,
      description,
      severity: severity as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      status: status as "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
      locationId,
      reportedBy,
      photoUrl: photoUrl || null,
    },
  });

  revalidatePath("/dashboard/incidents");
  redirect("/dashboard/incidents");
}

export async function deleteIncident(id: string) {
  await prisma.incident.delete({ where: { id } });
  revalidatePath("/dashboard/incidents");
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function createTask(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;
  const assignedTo = formData.get("assignedTo") as string;
  const dueAt = formData.get("dueAt") as string;

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      priority: (priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM",
      status: (status as "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED") || "PENDING",
      assignedTo,
      dueAt: dueAt ? new Date(dueAt) : null,
    },
  });

  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

export async function updateTask(id: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;
  const assignedTo = formData.get("assignedTo") as string;
  const dueAt = formData.get("dueAt") as string;

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description: description || null,
      priority: priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
      status: status as "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED",
      assignedTo,
      dueAt: dueAt ? new Date(dueAt) : null,
    },
  });

  revalidatePath("/dashboard/tasks");
  redirect("/dashboard/tasks");
}

export async function deleteTask(id: string) {
  await prisma.task.delete({ where: { id } });
  revalidatePath("/dashboard/tasks");
}

// ---------------------------------------------------------------------------
// Users (Guards)
// ---------------------------------------------------------------------------

export async function createUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;
  const phone = formData.get("phone") as string;

  const hashedPassword = hashSync(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: (role as "ADMIN" | "SUPERVISOR" | "GUARD") || "GUARD",
      phone: phone || null,
    },
  });

  revalidatePath("/dashboard/guards");
  redirect("/dashboard/guards");
}

export async function updateUser(id: string, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;
  const phone = formData.get("phone") as string;

  const data: Record<string, unknown> = {
    name,
    email,
    role: role as "ADMIN" | "SUPERVISOR" | "GUARD",
    phone: phone || null,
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
  await prisma.user.delete({ where: { id } });
  revalidatePath("/dashboard/guards");
}
