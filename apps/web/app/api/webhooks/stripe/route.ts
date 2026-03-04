import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  // TODO: verify Stripe webhook signature, handle events
  return NextResponse.json({ received: true });
}
