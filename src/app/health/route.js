// answers the container and pipeline probes. it does not check Firebase.

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok" });
}
