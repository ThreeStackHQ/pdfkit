import { timingSafeEqual } from "crypto";
import { env } from "./env";

/**
 * Verify the x-cron-secret header using timing-safe comparison.
 * Returns true if the secret matches.
 */
export function verifyCronSecret(request: Request): boolean {
  const secret = request.headers.get("x-cron-secret");
  if (!secret) return false;

  const expected = env().CRON_SECRET;
  if (secret.length !== expected.length) return false;

  return timingSafeEqual(
    Buffer.from(secret, "utf-8"),
    Buffer.from(expected, "utf-8"),
  );
}
