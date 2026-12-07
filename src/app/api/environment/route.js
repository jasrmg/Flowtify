// returns the environment label for the ribbon, read from ENVIRONMENT when the server runs

export const dynamic = "force-dynamic";

// prod and an empty value stay clear. dev, qat, and uat get a label.
const LABELS = { dev: "DEV", qat: "QAT", uat: "UAT" };

export function GET() {
  const name = (process.env.ENVIRONMENT || "").trim().toLowerCase();
  return Response.json({ label: LABELS[name] ?? null });
}
