import { NextResponse } from "next/server";
import { z } from "zod";
import { getWorkspaceFromSession } from "@/lib/auth";
import { getStripe, getPriceId } from "@/lib/stripe";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  plan: z.enum(["indie", "pro"]),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const workspace = await getWorkspaceFromSession();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const priceId = getPriceId(parsed.data.plan);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { workspaceId: workspace.id },
      customer: workspace.stripeCustomerId ?? undefined,
      success_url: `${env().NEXTAUTH_URL}/dashboard?checkout=success`,
      cancel_url: `${env().NEXTAUTH_URL}/dashboard?checkout=cancel`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
