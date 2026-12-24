import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { expect, test } from "@playwright/test";

test("cross-club records, admin pages and profile mass assignment remain protected", async ({ page }) => {
  test.skip(!process.env.TEST_DATABASE_URL, "Requires an isolated test database");
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const owner = randomUUID(), player = randomUUID(), org = randomUUID(), game = randomUUID();
  const email = `${player}@example.test`, password = "  Secure-Å-player-123  ";
  try {
    await pool.query('INSERT INTO "User" (id,email,name,"passwordHash","emailVerified") VALUES ($1,$2,$3,$4,now()),($5,$6,$7,$4,now())',
      [owner, `${owner}@example.test`, "Private club owner", await bcrypt.hash(password, 4), player, email, "Outside player"]);
    await pool.query('INSERT INTO "Organization" (id,name,handle,"ownerId","inviteCode") VALUES ($1,$2,$1,$3,$4)', [org, "Private security club", owner, randomUUID()]);
    await pool.query('INSERT INTO "Membership" (id,"orgId","userId",role) VALUES ($1,$2,$3,$4)', [randomUUID(), org, owner, "ORGANIZER"]);
    await pool.query('INSERT INTO "Game" (id,"orgId",title,venue,"startsAt",model,access) VALUES ($1,$2,$3,$4,$5,$6,$7)', [game, org, "Confidential club game", "Private venue", new Date(Date.now() + 3 * 86_400_000), "FREE", "CLUB"]);
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: /^log in$/i }).click();
    await expect(page).toHaveURL(/\/home$/);
    const cookie = (await page.context().cookies()).find((entry) => entry.name.includes("session-token"));
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("Lax");
    expect(await page.evaluate(() => document.cookie)).not.toContain("session-token");
    for (const path of [`/games/${game}`, `/games/${game}/participants`, `/manage/games/${game}`]) {
      const response = await page.goto(path);
      expect(response!.status()).toBe(404);
      await expect(page.locator("body")).not.toContainText("Confidential club game");
      await expect(page.locator("body")).not.toContainText("Private venue");
    }
    await page.goto("/admin/leads");
    await expect(page).toHaveURL(/\/home$/);
    await page.goto("/profile");
    await page.getByLabel("Display name", { exact: true }).fill("Updated outside player");
    await page.getByLabel("City", { exact: true }).fill("Ottawa");
    await page.getByLabel("Display name", { exact: true }).evaluate((input, target) => {
      const form = (input as HTMLInputElement).form!;
      for (const [name, value] of Object.entries({ userId: target, platformRole: "ADMIN", organizerApproved: "true" })) {
        const extra = document.createElement("input"); extra.type = "hidden"; extra.name = name; extra.value = value; form.append(extra);
      }
    }, owner);
    let captured: { headers: Record<string, string>; body: string } | undefined;
    page.on("request", (request) => {
      const headers = request.headers();
      if (headers["next-action"]) captured = { headers, body: request.postData() ?? "" };
    });
    await page.getByRole("button", { name: "Save profile", exact: true }).click();
    await expect.poll(async () => (await pool.query('SELECT name FROM "User" WHERE id=$1', [player])).rows[0].name).toBe("Updated outside player");
    expect((await pool.query('SELECT name,"platformRole","organizerApproved" FROM "User" WHERE id=$1', [owner])).rows[0]).toEqual({ name: "Private club owner", platformRole: "USER", organizerApproved: false });
    expect((await pool.query('SELECT "platformRole","organizerApproved" FROM "User" WHERE id=$1', [player])).rows[0]).toEqual({ platformRole: "USER", organizerApproved: false });
    // A captured legitimate action request is still rejected with a foreign
    // Origin, even when sent with this test player's valid session cookie.
    expect(captured).toBeDefined();
    expect(captured!.body).toContain("Updated outside player");
    const forged = await page.request.post("/profile", {
      headers: {
        "content-type": captured!.headers["content-type"],
        "next-action": captured!.headers["next-action"],
        origin: "https://outside.example.test",
      },
      data: captured!.body.replace("Updated outside player", "Cross-origin update"),
    });
    expect(forged.ok()).toBe(false);
    expect((await pool.query('SELECT name FROM "User" WHERE id=$1', [player])).rows[0].name).toBe("Updated outside player");
    await pool.query('UPDATE "User" SET "sessionVersion"="sessionVersion"+1 WHERE id=$1', [player]);
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login$/);
  } finally {
    await pool.query('DELETE FROM "Organization" WHERE id=$1', [org]);
    await pool.query('DELETE FROM "User" WHERE id=ANY($1::text[])', [[owner, player]]);
    await pool.end();
  }
});
