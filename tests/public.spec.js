// checks the pages a signed-out visitor can reach, with no Firebase login

const { test, expect } = require("@playwright/test");

const LABELS = { dev: "DEV", qat: "QAT", uat: "UAT" };

function expectedLabel() {
  const name = (process.env.ENVIRONMENT || "").trim().toLowerCase();
  if (name === "preview") {
    const number = (process.env.PREVIEW_PR || "").trim();
    return number ? `PR ${number}` : "PR";
  }
  return LABELS[name];
}

test.describe("public pages", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Flowtify");
    await expect(page.getByRole("heading", { name: "Flowtify", level: 1 })).toBeVisible();
    await expect(page.getByText("When it pours, we notify")).toBeVisible();
    await expect(page.getByRole("link", { name: "Get Started" })).toHaveAttribute(
      "href",
      "/auth"
    );
  });

  test("get started opens the login form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Get Started" }).click();

    await expect(page).toHaveURL(/\/auth$/);
    await expect(page.getByRole("heading", { name: "Welcome Back" })).toBeVisible();
  });

  test("login form stops an empty submit", async ({ page }) => {
    await page.goto("/auth");
    await page.locator("form:has(#loginEmail) button[type='submit']").click();

    await expect(page.locator("#loginEmail:invalid")).toHaveCount(1);
    await expect(page.locator("#loginPassword:invalid")).toHaveCount(1);
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page.getByText("Logging in...")).toHaveCount(0);
  });

  test("sign up form stops an empty submit", async ({ page }) => {
    await page.goto("/auth");
    await page.getByRole("button", { name: "Sign Up" }).first().click();
    await page.locator("form:has(#signupFirstName) button[type='submit']").click();

    for (const id of [
      "#signupFirstName",
      "#signupLastName",
      "#signupEmail",
      "#signupPassword",
      "#signupConfirmPassword",
    ]) {
      await expect(page.locator(`${id}:invalid`)).toHaveCount(1);
    }
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page.getByText("Creating account...")).toHaveCount(0);
  });

  test("sign up rejects passwords that do not match", async ({ page }) => {
    await page.goto("/auth");
    await page.getByRole("button", { name: "Sign Up" }).first().click();
    await page.locator("#signupFirstName").fill("Test");
    await page.locator("#signupLastName").fill("Resident");
    await page.locator("#signupEmail").fill("resident@example.com");
    await page.locator("#signupPassword").fill("password-one");
    await page.locator("#signupConfirmPassword").fill("password-two");
    await page.locator("form:has(#signupFirstName) button[type='submit']").click();

    await expect(page.getByText("Passwords do not match").first()).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);
  });

  for (const route of ["/feed", "/map", "/reports", "/dashboard"]) {
    test(`${route} sends a signed-out visitor to the login page`, async ({ page }) => {
      await page.goto(route);

      await expect(page).toHaveURL(/\/auth$/);
      await expect(page.getByRole("heading", { name: "Welcome Back" })).toBeVisible();
    });
  }

  test("health endpoint reports ok", async ({ request }) => {
    const response = await request.get("/health");

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  test("metrics endpoint returns Prometheus text", async ({ request }) => {
    await request.get("/health");
    const response = await request.get("/metrics");
    const body = await response.text();

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect(body).toContain('http_requests_total{method="GET",path="/health",status="200"}');
    expect(body).toContain("flowtify_up 1");
  });

  test("environment ribbon matches ENVIRONMENT", async ({ page }) => {
    const label = expectedLabel();

    const answered = page.waitForResponse("**/api/environment");
    await page.goto("/");
    await answered;

    if (label) {
      await expect(page.locator("#env-ribbon")).toHaveAttribute("data-environment", label);
    } else {
      await expect(page.locator("#env-ribbon")).toHaveCount(0);
    }
  });
});
