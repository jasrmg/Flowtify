// applies the per-client rate limit before the page or route runs

import { NextResponse } from "next/server";
import { clientKey, take } from "./lib/rateLimit.js";

function skipRateLimit(pathname) {
  return pathname === "/health" || pathname === "/metrics";
}

export function proxy(request) {
  const pathname = request.nextUrl.pathname;
  if (skipRateLimit(pathname)) return NextResponse.next();

  const result = take(clientKey(request.headers));
  if (result.allowed) return NextResponse.next();

  return NextResponse.json(
    { error: "rate limit exceeded" },
    {
      status: 429,
      headers: { "Retry-After": String(result.retryAfterSec) },
    }
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.svg).*)"],
};
