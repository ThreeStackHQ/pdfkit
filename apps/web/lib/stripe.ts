import Stripe from "stripe";
import { env } from "./env";

let _stripe: Stripe | undefined;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(env().STRIPE_SECRET_KEY, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return _stripe;
}

export function getPriceId(plan: "indie" | "pro"): string {
  const e = env();
  return plan === "indie" ? e.STRIPE_PRICE_INDIE : e.STRIPE_PRICE_PRO;
}
