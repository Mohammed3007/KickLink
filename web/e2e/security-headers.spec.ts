import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/analytics/track", (route) => route.fulfill({ status: 202, body: "{}" }));
});

test("strict CSP blocks injected inline scripts while login still hydrates", async ({ page }) => {
  // Insert untrusted markup into the received document. DevTools evaluation
  // is privileged and is not a faithful test of parser-inserted XSS.
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      if (event.effectiveDirective === "script-src-elem") document.documentElement.dataset.cspViolation = "blocked";
    });
  });
  await page.route("**/login", async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace("<head>", '<head><script>document.documentElement.dataset.injectedScript = "executed"</script>') });
  });
  const response = await page.goto("/login");
  const headers = response!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-powered-by"]).toBeUndefined();
  const csp = headers["content-security-policy"];
  expect(csp).toContain("'strict-dynamic'");
  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  expect(nonce).toBeTruthy();
  await page.getByRole("button", { name: "Show password", exact: true }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
  await expect(page.locator("html")).toHaveAttribute("data-csp-violation", "blocked");
  await expect(page.locator("html")).not.toHaveAttribute("data-injected-script", "executed");
  const next = await page.reload();
  expect(next!.headers()["content-security-policy"]).not.toContain(`'nonce-${nonce}'`);
  expect(next!.headers()["cache-control"]).not.toMatch(/public|s-maxage/);
});

test("credential-bearing pages suppress outgoing referrers and cron rejects anonymous calls", async ({ page, request }) => {
  for (const path of ["/reset", "/verify"]) {
    const response = await page.goto(path);
    expect(response!.headers()["referrer-policy"]).toBe("no-referrer");
  }
  const cron = await request.get("/api/cron/sweep");
  expect(cron.status()).toBe(401);
  expect(await cron.json()).toEqual({ error: "Unauthorized" });
});
