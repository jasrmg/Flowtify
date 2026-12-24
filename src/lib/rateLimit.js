// limits requests per client. RATE_LIMIT_MAX and RATE_LIMIT_WINDOW_MS set the window. 0 turns the limit off.

const DEFAULT_MAX = 120;
const DEFAULT_WINDOW_MS = 60_000;

export function readRateLimitConfig(env = process.env) {
  const max = Number.parseInt(env.RATE_LIMIT_MAX ?? "", 10);
  const windowMs = Number.parseInt(env.RATE_LIMIT_WINDOW_MS ?? "", 10);

  return {
    max: Number.isFinite(max) ? max : DEFAULT_MAX,
    windowMs:
      Number.isFinite(windowMs) && windowMs > 0 ? windowMs : DEFAULT_WINDOW_MS,
  };
}

export function clientKey(headers) {
  const read = (name) => {
    if (!headers) return "";
    if (typeof headers.get === "function") return headers.get(name) || "";
    return headers[name] || "";
  };

  const forwarded = String(read("x-forwarded-for")).split(",")[0].trim();
  if (forwarded) return forwarded;

  const realIp = String(read("x-real-ip")).trim();
  if (realIp) return realIp;

  return "unknown";
}

export function createRateLimiter({ max, windowMs, now = Date.now } = {}) {
  const hits = new Map();

  return {
    allow(key) {
      if (max <= 0) {
        return { allowed: true, remaining: Number.POSITIVE_INFINITY, retryAfterSec: 0 };
      }

      const current = now();
      const windowStart = current - windowMs;
      const stamps = (hits.get(key) || []).filter((stamp) => stamp > windowStart);

      if (stamps.length >= max) {
        hits.set(key, stamps);
        const retryAfterSec = Math.max(
          1,
          Math.ceil((stamps[0] + windowMs - current) / 1000)
        );
        return { allowed: false, remaining: 0, retryAfterSec };
      }

      stamps.push(current);
      hits.set(key, stamps);
      return {
        allowed: true,
        remaining: max - stamps.length,
        retryAfterSec: 0,
      };
    },
  };
}

let limiter;

export function take(key) {
  if (!limiter) {
    limiter = createRateLimiter(readRateLimitConfig());
  }
  return limiter.allow(key);
}
