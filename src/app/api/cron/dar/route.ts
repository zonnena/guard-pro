import { NextRequest, NextResponse } from "next/server";
import { runDailyReportDistribution } from "@/lib/cron/report-scheduler";

export async function POST(request: NextRequest) {
  // Simple auth via header
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runDailyReportDistribution();
    return NextResponse.json(result);
  } catch (error) {
    console.error("DAR cron failed:", error);
    return NextResponse.json({ error: "Failed to run DAR distribution" }, { status: 500 });
  }
}
