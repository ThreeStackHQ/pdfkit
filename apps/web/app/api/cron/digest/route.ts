import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  // TODO: verify CRON_SECRET, send usage digest emails via Resend
  return NextResponse.json({ sent: 0 });
}
