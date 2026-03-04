import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  // TODO: verify CRON_SECRET, delete expired PDFs from R2
  return NextResponse.json({ cleaned: 0 });
}
