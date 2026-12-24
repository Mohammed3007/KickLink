import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { expect, test } from "@playwright/test";

test("organizer enquiry saves a request and shows a complete confirmation", async ({ page }) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Requires an isolated test database");
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const email = `lead-${randomUUID()}@example.test`;
  try {
    await page.goto("/#clubs");
    await page.getByLabel("Your name", { exact: true }).fill("Final QA organizer");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Club name", { exact: true }).fill("Final QA club");
    await page.getByLabel("How does your club run today?", { exact: true }).fill("Disposable acceptance-test enquiry.");
    await page.getByRole("button", { name: "Start organizing", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Your request is saved.");
    await expect(page.getByRole("status")).not.toContainText(/\[[A-Z][^\]]*\]/);
    const saved = await pool.query('SELECT name,club FROM "OrganizerLead" WHERE email=$1', [email]);
    expect(saved.rows).toEqual([{ name: "Final QA organizer", club: "Final QA club" }]);
  } finally {
    await pool.query('DELETE FROM "OrganizerLead" WHERE email=$1', [email]);
    await pool.end();
  }
});
