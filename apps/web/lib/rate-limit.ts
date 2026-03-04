interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const windowMs = 60_000; // 1 minute
const maxRequests = 20;

const store = new Map<string, RateLimitEntry>();

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}, 300_000).unref();

export function checkRateLimit(workspaceId: string): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  const entry = store.get(workspaceId);

  if (!entry || now > entry.resetAt) {
    store.set(workspaceId, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, retryAfterMs: entry.resetAt - now };
  }

  entry.count++;
  return { allowed: true, retryAfterMs: 0 };
}
