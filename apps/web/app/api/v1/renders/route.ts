import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  // TODO: list renders for authenticated workspace
  return NextResponse.json({ renders: [], total: 0 });
}
