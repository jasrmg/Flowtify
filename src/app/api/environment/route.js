// returns the environment label for the ribbon, read from ENVIRONMENT when the server runs

export const dynamic = "force-dynamic";

// prod and an empty value stay clear. a preview says PR <n>, qat, and uat get a label.
const LABELS = { dev: "DEV", qat: "QAT", uat: "UAT" };

export function environmentLabel(environment, previewPr) {
  const name = (environment || "").trim().toLowerCase();
  if (name === "preview") {
    const number = String(previewPr || "").trim();
    return number ? `PR ${number}` : "PR";
  }
  return LABELS[name] ?? null;
}

export function GET() {
  const label = environmentLabel(process.env.ENVIRONMENT, process.env.PREVIEW_PR);
  return Response.json({ label });
}
