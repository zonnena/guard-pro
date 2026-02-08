import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      // Send initial data
      const [incidents, activeShifts] = await Promise.all([
        prisma.incident.findMany({
          where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
          include: {
            property: { select: { name: true } },
            reporter: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.shift.findMany({
          where: { status: "ACTIVE" },
          include: {
            user: { select: { id: true, name: true } },
            property: { select: { name: true } },
          },
        }),
      ]);

      send("init", { incidents, activeShifts });

      // Poll for updates every 5 seconds
      interval = setInterval(async () => {
        try {
          const [latestIncidents, latestShifts, recentScans] =
            await Promise.all([
              prisma.incident.findMany({
                where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
                include: {
                  property: { select: { name: true } },
                  reporter: { select: { name: true } },
                },
                orderBy: { createdAt: "desc" },
                take: 50,
              }),
              prisma.shift.findMany({
                where: { status: "ACTIVE" },
                include: {
                  user: { select: { id: true, name: true } },
                  property: { select: { name: true } },
                },
              }),
              prisma.scanLog.findMany({
                where: {
                  scannedAt: {
                    gte: new Date(Date.now() - 10000), // last 10s
                  },
                },
                include: {
                  user: { select: { name: true } },
                  checkpoint: { select: { name: true } },
                },
                take: 10,
              }),
            ]);

          send("update", {
            incidents: latestIncidents,
            activeShifts: latestShifts,
            recentScans,
          });
        } catch {
          // ignore polling errors
        }
      }, 5000);

      // Initial keepalive
      controller.enqueue(encoder.encode(": keepalive\n\n"));
    },
    cancel() {
      // Stream cancelled by client — clear the polling interval
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
