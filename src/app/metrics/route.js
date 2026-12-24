// returns Prometheus text for the local and Azure scrapes

import { metricsBody, metricsContentType } from "@/lib/observe";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(await metricsBody(), {
    headers: { "Content-Type": metricsContentType() },
  });
}
