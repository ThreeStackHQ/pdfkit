import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subscriptions, workspaces, eq } from "@pdfkit/db";
import { getStripe } from "@/lib/stripe";
import { env } from "@/lib/env";
import { getTier } from "@/lib/tier";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

function planFromPriceId(priceId: string): "indie" | "pro" | null {
  const e = env();
  if (priceId === e.STRIPE_PRICE_INDIE) return "indie";
  if (priceId === e.STRIPE_PRICE_PRO) return "pro";
  return null;
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.text();
    const sig = request.headers.get("stripe-signature");
    if (!sig) {
      return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
    }

    const stripe = getStripe();
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, sig, env().STRIPE_WEBHOOK_SECRET);
    } catch {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (!session.subscription || !session.metadata?.workspaceId) break;

        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        const priceId = sub.items.data[0]?.price?.id;
        if (!priceId) break;

        const plan = planFromPriceId(priceId);
        if (!plan) break;

        const tier = getTier(plan);

        await db
          .insert(subscriptions)
          .values({
            workspaceId: session.metadata.workspaceId,
            stripeCustomerId: session.customer as string,
            stripeSubId: sub.id,
            plan,
            status: "active",
            currentPeriodEnd: new Date(sub.items.data[0].current_period_end * 1000),
          })
          .onConflictDoUpdate({
            target: subscriptions.workspaceId,
            set: {
              stripeSubId: sub.id,
              plan,
              status: "active",
              currentPeriodEnd: new Date(sub.items.data[0].current_period_end * 1000),
              updatedAt: new Date(),
            },
          });

        await db
          .update(workspaces)
          .set({
            plan,
            pdfLimit: tier.pdfLimit,
            stripeCustomerId: session.customer as string,
            updatedAt: new Date(),
          })
          .where(eq(workspaces.id, session.metadata.workspaceId));

        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const priceId = sub.items.data[0]?.price?.id;
        if (!priceId) break;

        const plan = planFromPriceId(priceId);
        if (!plan) break;

        const tier = getTier(plan);
        const status = sub.status === "active" ? "active"
          : sub.status === "past_due" ? "past_due"
          : sub.status === "trialing" ? "trialing"
          : "canceled";

        await db
          .update(subscriptions)
          .set({
            plan,
            status,
            currentPeriodEnd: new Date(sub.items.data[0].current_period_end * 1000),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubId, sub.id));

        // Update workspace plan + limit
        const [existingSub] = await db
          .select({ workspaceId: subscriptions.workspaceId })
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubId, sub.id))
          .limit(1);

        if (existingSub) {
          await db
            .update(workspaces)
            .set({ plan, pdfLimit: tier.pdfLimit, updatedAt: new Date() })
            .where(eq(workspaces.id, existingSub.workspaceId));
        }

        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const freeTier = getTier("free");

        await db
          .update(subscriptions)
          .set({ status: "canceled", updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubId, sub.id));

        const [existingSub] = await db
          .select({ workspaceId: subscriptions.workspaceId })
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubId, sub.id))
          .limit(1);

        if (existingSub) {
          await db
            .update(workspaces)
            .set({
              plan: "free",
              pdfLimit: freeTier.pdfLimit,
              updatedAt: new Date(),
            })
            .where(eq(workspaces.id, existingSub.workspaceId));
        }

        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
