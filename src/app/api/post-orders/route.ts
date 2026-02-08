import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const propertyId = req.nextUrl.searchParams.get("propertyId");

  const postOrders = await prisma.postOrder.findMany({
    where: {
      ...(propertyId ? { propertyId } : {}),
      active: true,
    },
    include: {
      property: { select: { id: true, name: true } },
    },
    orderBy: { priority: "desc" },
  });

  return NextResponse.json(postOrders);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { propertyId, title, content, priority } = body;

    if (!propertyId || !title) {
      return NextResponse.json(
        { error: "propertyId and title are required" },
        { status: 400 }
      );
    }

    const postOrder = await prisma.postOrder.create({
      data: {
        property: { connect: { id: propertyId } },
        title,
        content: content || null,
        priority: priority || "MEDIUM",
      },
    });

    return NextResponse.json(postOrder, { status: 201 });
  } catch (error) {
    console.error("Failed to create post order:", error);
    return NextResponse.json(
      { error: "Failed to create post order" },
      { status: 500 }
    );
  }
}
