export const RATE_LIMIT = 10;
export const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_VISITORS = 5_000;

export type RateLimiter = { take(visitor: string): boolean };

/** Sliding window kept in memory: best effort, one per server instance. */
export function createRateLimiter(now: () => number = Date.now): RateLimiter {
  const hits = new Map<string, number[]>();

  const recent = (times: number[]) =>
    times.filter((time) => now() - time < RATE_WINDOW_MS);

  function prune() {
    for (const [visitor, times] of hits) {
      if (!recent(times).length) hits.delete(visitor);
    }
    if (hits.size >= MAX_VISITORS) hits.clear();
  }

  return {
    take(visitor) {
      if (hits.size >= MAX_VISITORS) prune();
      const times = recent(hits.get(visitor) ?? []);
      const allowed = times.length < RATE_LIMIT;
      hits.set(visitor, allowed ? [...times, now()] : times);

      return allowed;
    },
  };
}
