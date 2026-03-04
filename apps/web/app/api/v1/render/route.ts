import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  // TODO: validate API key, enqueue PDF render job
  return NextResponse.json(
    { id: "stub", status: "pending" },
    { status: 202 },
  );
}
