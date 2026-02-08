import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const filter = getTenantFilter(session);

  const userId = req.nextUrl.searchParams.get("userId");
  const status = req.nextUrl.searchParams.get("status");
  const propertyId = req.nextUrl.searchParams.get("propertyId");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "50");

  const include = {
    user: { select: { id: true, name: true } },
    property: { select: { id: true, name: true, address: true } },
  };

  // If userId provided, return single active shift (officer app usage)
  if (userId && !status) {
    const activeShift = await prisma.shift.findFirst({
      where: { userId, status: "ACTIVE", ...filter },
      include,
      orderBy: { startedAt: "desc" },
    });
    return NextResponse.json(activeShift);
  }

  // Otherwise return list of shifts (supervisor/admin usage)
  const where: Record<string, unknown> = { ...filter };
  if (userId) where.userId = userId;
  if (status) where.status = status;
  if (propertyId) where.propertyId = propertyId;

  const shifts = await prisma.shift.findMany({
    where,
    include,
    orderBy: { startedAt: "desc" },
    take: Math.min(limit, 200),
  });

  return NextResponse.json(shifts);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { userId, propertyId, lat, lng } = body;

  if (!userId || !propertyId) {
    return NextResponse.json({ error: "userId and propertyId required" }, { status: 400 });
  }

  // End any existing active shift
  await prisma.shift.updateMany({
    where: { userId, status: "ACTIVE" },
    data: { status: "ABANDONED", endedAt: new Date() },
  });

  const shift = await prisma.shift.create({
    data: {
      user: { connect: { id: userId } },
      property: { connect: { id: propertyId } },
      startLat: lat || null,
      startLng: lng || null,
    },
    include: { property: { select: { id: true, name: true, address: true } } },
  });

  return NextResponse.json(shift, { status: 201 });
}
