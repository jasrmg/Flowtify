// checks the rate limit window, the client key, and the metrics path label

import assert from "node:assert/strict";
import test from "node:test";

import { metricPath } from "../src/lib/observe.js";
import {
  clientKey,
  createRateLimiter,
  readRateLimitConfig,
} from "../src/lib/rateLimit.js";

test("rate limit defaults stay high enough for normal browsing", () => {
  assert.deepEqual(readRateLimitConfig({}), {
    max: 120,
    windowMs: 60_000,
  });
});

test("rate limit reads the environment values", () => {
  assert.deepEqual(
    readRateLimitConfig({
      RATE_LIMIT_MAX: "3",
      RATE_LIMIT_WINDOW_MS: "1000",
    }),
    { max: 3, windowMs: 1000 }
  );
});

test("rate limit returns 429 after the max is used", () => {
  let now = 1_000;
  const limiter = createRateLimiter({
    max: 2,
    windowMs: 1_000,
    now: () => now,
  });

  assert.equal(limiter.allow("a").allowed, true);
  assert.equal(limiter.allow("a").allowed, true);

  const blocked = limiter.allow("a");
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec, 1);

  now = 2_001;
  assert.equal(limiter.allow("a").allowed, true);
});

test("rate limit 0 turns the limit off", () => {
  const limiter = createRateLimiter({ max: 0, windowMs: 1_000 });
  assert.equal(limiter.allow("a").allowed, true);
  assert.equal(limiter.allow("a").allowed, true);
});

test("client key uses the first forwarded address", () => {
  const headers = new Headers({
    "x-forwarded-for": "203.0.113.10, 10.0.0.1",
  });
  assert.equal(clientKey(headers), "203.0.113.10");
});

test("metrics path drops the query and collapses static files", () => {
  assert.equal(metricPath("/health?ready=1"), "/health");
  assert.equal(metricPath("/_next/static/chunks/app.js"), "/_next/static");
});
