import "server-only";

/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * Scope note: counters live in this server process, so on a multi-instance
 * deployment each instance keeps its own window. That still stops naive
 * single-source brute force; move the counters to the database or a shared
 * cache if stricter global limits are ever needed.
 */

type Bucket = { hits: number[] };

const buckets = new Map<string, Bucket>();

/**
 * Records one attempt for `key` and returns false when the caller has
 * exceeded `limit` attempts inside `windowMs`. Successful actions should
 * call `resetRateLimit` so a legitimate user is not punished for earlier
 * typos.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
  bucket.hits.push(now);
  buckets.set(key, bucket);
  return bucket.hits.length <= limit;
}

/** Clears the counter for `key` (e.g. after a successful sign-in). */
export function resetRateLimit(key: string): void {
  buckets.delete(key);
}
