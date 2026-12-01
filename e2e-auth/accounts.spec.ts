/**
 * P0 accounts & personal passport — runs against the Supabase-mode build + mock Supabase.
 * Covers: guest mode, signup with guest migration, login on a second device, merge without duplicates,
 * logout isolation, wrong password, password recovery/reset, admin separation, account deletion,
 * migration failure + retry.
 */
import { expect, test, type Page } from "@playwright/test";
import { DISH_COUNT } from "../e2e/helpers";

const MOCK = "http://localhost:54321";
const mock = (path: string) => fetch(`${MOCK}${path}`).then((r) => r.json());
interface Row { user_id: string; item_id: string; rating?: number | null }
interface MockDb { users: { id: string; email: string }[]; experience_history: Row[]; saved_experiences: Row[]; tasting_notes: Row[] }
const db = (): Promise<MockDb> => mock("/__db");
/** Passport history rows of one user (the mock DB is shared across tests and devices). */
const historyOf = async (email: string) => {
  const d = await db();
  const uid = d.users.find((u) => u.email === email)?.id;
  return d.experience_history.filter((r) => r.user_id === uid);
};
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;

async function tryDish(page: Page, id: string) {
  await page.goto(`/dishes/${id}/`);
  await page.getByTestId("tried-dish").click();
  await expect(page.getByTestId("tried-dish")).toHaveAttribute("aria-pressed", "true");
}
async function saveDish(page: Page, id: string) {
  await page.goto(`/dishes/${id}/`);
  await page.getByTestId("save-dish").click();
  await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true");
}
async function signup(page: Page, email: string, password = "correct-horse-1") {
  await page.goto("/signup/");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill(password);
  await page.getByTestId("signup-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("passport-account")).toBeVisible();
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
}
async function login(page: Page, email: string, password = "correct-horse-1") {
  await page.goto("/login/");
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-password").fill(password);
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("passport-account")).toBeVisible();
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
}
async function logout(page: Page) {
  await page.goto("/profile/");
  await page.getByTestId("logout").click();
  await expect(page).toHaveURL(/localhost:3500\/$/); // sign-out finished
}
const triedCount = async (page: Page) => Number((await page.getByTestId("passport-tried").textContent())!.split("/")[0]);

test.beforeEach(async () => { await fetch(`${MOCK}/__fail?on=0`); await fetch(`${MOCK}/__delay?ms=0`); });

const openPassportFromNav = async (page: Page, isMobile: boolean) =>
  (isMobile ? page.getByTestId("tab-passport") : page.getByTestId("nav-passport")).click();
const gate = (page: Page) => page.getByTestId("auth-dialog");

test("guests browse freely; Passport asks to sign in and cancelling returns to where they were", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByTestId("vietnam-map")).toBeVisible();
  await expect(page.getByRole("banner").getByTestId("account-login")).toHaveCount(0); // no auth buttons in the header
  await tryDish(page, "mi-quang");
  await page.goto("/catalogue/");
  await expect(page.getByTestId("result-count").filter({ visible: true }).first()).toHaveText(`${DISH_COUNT} dishes`);
  await openPassportFromNav(page, isMobile);
  await expect(gate(page)).toBeVisible();
  await expect(gate(page).getByTestId("google-login")).toBeVisible();
  await expect(page.getByTestId("passport-tried")).toHaveCount(0); // nothing personal behind the gate
  // focus starts on the dialog, not on ✕ (no focus ring on open); keyboard users still reach ✕ with Tab
  await expect(gate(page)).toBeFocused();
  await expect(gate(page).getByTestId("auth-dialog-close")).not.toBeFocused();
  await page.keyboard.press("Tab");
  await expect(gate(page).getByTestId("auth-dialog-close")).toBeFocused();
  await gate(page).getByTestId("auth-dialog-close").click();
  await expect(page).toHaveURL(/\/catalogue\/$/);
});

test("signing in from the Passport gate opens the requested Passport with guest progress migrated", async ({ page }) => {
  const email = unique("gate");
  await signup(page, email);
  await logout(page);
  await tryDish(page, "mi-quang"); // guest progress
  await page.goto("/passport/"); // direct URL is protected too
  await expect(gate(page)).toBeVisible();
  // switch between modes without leaving the dialog
  await gate(page).getByTestId("auth-to-signup").click();
  await expect(gate(page).getByTestId("auth-panel")).toHaveAttribute("data-mode", "signup");
  await gate(page).getByTestId("auth-to-login").click();
  await gate(page).getByTestId("auth-to-forgot").click();
  await expect(gate(page).getByTestId("forgot-submit")).toBeVisible();
  await gate(page).getByTestId("auth-to-login").click();
  await gate(page).getByTestId("login-email").fill(email);
  await gate(page).getByTestId("login-password").fill("correct-horse-1");
  await gate(page).getByTestId("login-submit").click();
  await expect(gate(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("passport-account")).toBeVisible();
  await expect.poll(() => triedCount(page)).toBe(1);
  await expect.poll(async () => (await historyOf(email)).filter((r) => r.item_id === "mi-quang").length).toBe(1);
  // signed in: Passport opens directly, no repeated prompt
  await page.goto("/catalogue/");
  await page.goto("/passport/");
  await expect(page.getByTestId("passport-account")).toBeVisible();
  await expect(gate(page)).toHaveCount(0);
});

test("an expired session falls back to the sign-in prompt without showing personal data", async ({ page }) => {
  await signup(page, unique("expire"));
  await tryDish(page, "bun-bo-hue");
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("sb-")).forEach((k) => localStorage.removeItem(k)));
  await page.goto("/passport/");
  await expect(gate(page)).toBeVisible();
  await expect(page.getByTestId("passport-tried")).toHaveCount(0);
});

test("Settings shows Account first: sign in / sign up for guests, profile and log out when signed in", async ({ page }) => {
  await page.goto("/settings/");
  await expect(page.getByTestId("experience-mode")).toBeVisible();
  const sections = await page.locator("[data-testid=account-section], [data-testid=experience-mode]").evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
  expect(sections).toEqual(["account-section", "experience-mode"]);
  await expect(page.getByTestId("account-guest")).toContainText("Save your discoveries and make them yours.");
  await page.getByTestId("account-signup").click();
  await expect(gate(page).getByTestId("auth-panel")).toHaveAttribute("data-mode", "signup");
  const email = unique("settings");
  await gate(page).getByTestId("signup-email").fill(email);
  await gate(page).getByTestId("signup-password").fill("correct-horse-1");
  await gate(page).getByTestId("signup-submit").click();
  await expect(page).toHaveURL(/\/settings\/$/);
  await expect(page.getByTestId("account-email")).toHaveText(email);
  await expect(page.getByTestId("account-avatar")).toBeVisible();
  await expect(page.getByTestId("account-profile-link")).toBeVisible();
  await page.getByTestId("account-logout").click();
  await expect(page.getByTestId("account-guest")).toBeVisible();
});

test("signup keeps guest progress, persists it, and survives logout + login", async ({ page }) => {
  const email = unique("signup");
  await tryDish(page, "mi-quang");
  await tryDish(page, "bun-bo-hue");
  await saveDish(page, "com-tam-sai-gon");
  await page.goto("/dishes/mi-quang/");
  await page.getByTestId("rate-5").click();
  await signup(page, email);
  expect(await triedCount(page)).toBe(2);
  await expect(page.getByTestId("passport-notes")).toHaveText("1");
  await expect.poll(async () => (await historyOf(email)).length).toBe(2);
  const state = await db();
  const uid = state.users.find((u) => u.email === email)!.id;
  const mine = (t: Row[]) => t.filter((r) => r.user_id === uid);
  expect(mine(state.experience_history).map((r) => r.item_id).sort()).toEqual(["bun-bo-hue", "mi-quang"]);
  expect(mine(state.saved_experiences).map((r) => r.item_id)).toEqual(["com-tam-sai-gon"]);
  expect(mine(state.tasting_notes)[0]).toMatchObject({ item_id: "mi-quang", rating: 5 });

  // logout clears the device; nothing of this user remains visible
  await logout(page);
  await page.goto("/passport/");
  await expect(gate(page)).toBeVisible();
  await expect(page.getByTestId("passport-tried")).toHaveCount(0);

  // login again → data comes back from the account
  await login(page, email);
  expect(await triedCount(page)).toBe(2);
});

test("passport syncs across devices and merges guest progress without duplicates", async ({ browser }) => {
  const email = unique("devices");
  const phone = await (await browser.newContext()).newPage();
  await tryDish(phone, "mi-quang");
  await signup(phone, email);
  await tryDish(phone, "cao-lau-hoi-an"); // synced change while signed in
  await expect.poll(async () => (await historyOf(email)).filter((r) => r.item_id === "cao-lau-hoi-an").length).toBe(1);

  // second device: guest progress overlaps (mi-quang) and adds new (banh-xeo)
  const laptop = await (await browser.newContext()).newPage();
  await tryDish(laptop, "mi-quang");
  await tryDish(laptop, "banh-xeo-nam-bo");
  await login(laptop, email);
  expect(await triedCount(laptop)).toBe(3);

  const state = await db();
  const uid = state.users.find((u) => u.email === email)!.id;
  const tried = state.experience_history.filter((r) => r.user_id === uid);
  expect(tried.map((r) => r.item_id).sort()).toEqual(["banh-xeo-nam-bo", "cao-lau-hoi-an", "mi-quang"]); // no duplicate mi-quang

  // first device sees the second device's progress after reloading
  await phone.goto("/passport/");
  await phone.reload();
  await expect.poll(() => triedCount(phone)).toBe(3);
});

test("accounts are isolated: user B never sees user A's passport on the same device", async ({ page }) => {
  const a = unique("alice"), b = unique("bob");
  await signup(page, a);
  await tryDish(page, "bun-cha-ha-noi");
  await expect.poll(async () => (await historyOf(a)).filter((r) => r.item_id === "bun-cha-ha-noi").length).toBe(1);
  await logout(page);
  await signup(page, b);
  expect(await triedCount(page)).toBe(0);
  await expect(page.getByTestId("passport-account")).toContainText(/bob/);
});

test("wrong password is rejected with a message", async ({ page }) => {
  const email = unique("wrong");
  await signup(page, email);
  await logout(page);
  await page.goto("/login/");
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-password").fill("not-the-password");
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("auth-message")).toContainText("don't match");
});

test("password recovery and reset", async ({ page }) => {
  const email = unique("reset");
  await signup(page, email);
  await page.goto("/forgot-password/");
  await page.getByTestId("forgot-email").fill(email);
  await page.getByTestId("forgot-submit").click();
  await expect(page.getByTestId("auth-message")).toContainText("reset link");
  // the emailed link signs the user in on /reset-password/ — here the session already exists
  await page.goto("/reset-password/");
  await page.getByTestId("reset-password").fill("new-password-42");
  await page.getByTestId("reset-submit").click();
  await expect(page.getByTestId("auth-message")).toContainText("Password updated");
  await logout(page);
  await login(page, email, "new-password-42");
});

// KEX-SEC-01: /admin/ fails closed — guests and signed-in non-editors get no editor tools; editors do.
// (Writes are also refused by RLS for non-editors, whatever the UI does: tests/db/rls.sql.)
const ADMIN_TOOLS = ["admin-nav", "admin-section-overview", "admin-kpis", "admin-modes", "admin-tab-dishes", "admin-save", "admin-coverage", "admin-system", "admin-users"];
test("admin: a guest sees only the editor sign-in, no tools", async ({ page }) => {
  await page.goto("/admin/");
  await expect(page.getByTestId("admin-locked")).toHaveAttribute("data-state", "guest");
  await expect(page.getByTestId("admin-auth")).toContainText("Editors sign in");
  for (const id of ADMIN_TOOLS) await expect(page.getByTestId(id)).toHaveCount(0);
  await page.goto("/catalogue/"); // public discovery is unaffected
  await expect(page.getByTestId("dish-card").first()).toBeVisible();
});

test("admin: a signed-in non-editor is refused, no tools", async ({ page }) => {
  await signup(page, unique("plain"));
  await page.goto("/admin/");
  await expect(page.getByTestId("admin-auth")).toContainText("not staff");
  await expect(page.getByTestId("admin-locked")).toHaveAttribute("data-state", "not-editor");
  for (const id of ADMIN_TOOLS) await expect(page.getByTestId(id)).toHaveCount(0);
});

test("admin: an authorized editor gets the tools with database saving", async ({ page }) => {
  const email = unique("editor");
  await signup(page, email);
  await mock(`/__role?email=${encodeURIComponent(email)}&role=editor`);
  await page.goto("/admin/");
  await expect(page.getByTestId("admin-auth")).toContainText("editor");
  await expect(page.getByTestId("admin-locked")).toHaveCount(0);
  await page.getByTestId("admin-section-catalogue").click();
  await page.getByTestId("dish-editor-select").selectOption("mi-quang");
  await expect(page.getByTestId("admin-save")).toHaveText("Save to database");
});

test("guest progress is kept when migration fails, then migrates on retry", async ({ page }) => {
  const email = unique("retry");
  await tryDish(page, "pho-bo-ha-noi");
  await fetch(`${MOCK}/__fail?on=1`);
  await page.goto("/signup/");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill("correct-horse-1");
  await page.getByTestId("signup-submit").click();
  await expect(page.getByTestId("migration-failed")).toBeVisible();
  expect(await triedCount(page)).toBe(1); // nothing lost
  await fetch(`${MOCK}/__fail?on=0`);
  await page.getByTestId("migration-failed").getByRole("button").click();
  await expect(page.getByTestId("migration-failed")).toHaveCount(0);
  await expect.poll(async () => (await historyOf(email)).filter((r) => r.item_id === "pho-bo-ha-noi").length).toBe(1);
});

test("users can delete their account and all personal data", async ({ page }) => {
  const email = unique("delete");
  await signup(page, email);
  await tryDish(page, "hu-tieu-nam-vang");
  await expect.poll(async () => (await historyOf(email)).filter((r) => r.item_id === "hu-tieu-nam-vang").length).toBeGreaterThan(0);
  const uid = (await db()).users.find((u) => u.email === email)!.id;
  await page.goto("/profile/");
  // Typing before hydration is lost (React resets the controlled input), leaving the button disabled: retype until it enables.
  await expect(async () => {
    await page.getByTestId("delete-confirm").fill("DELETE");
    await expect(page.getByTestId("delete-account")).toBeEnabled({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await page.getByTestId("delete-account").click();
  await expect(page).toHaveURL(/localhost:3500\/$/);
  await expect.poll(async () => (await db()).users.some((u) => u.id === uid)).toBe(false);
  await page.goto("/passport/");
  await expect(gate(page)).toBeVisible();
  await expect(page.getByTestId("passport-tried")).toHaveCount(0);
  const state = await db();
  expect(state.users.some((u) => u.id === uid)).toBe(false);
  expect(state.experience_history.some((r) => r.user_id === uid)).toBe(false);
});

test("one account, separate passports: Coffee progress syncs across devices and never mixes with Food", async ({ browser }) => {
  const email = unique("coffee");
  const phone = await (await browser.newContext()).newPage();
  await signup(phone, email);
  await phone.goto("/coffee/item/?id=ca-phe-trung");
  await phone.getByTestId("item-tried").click();
  await expect.poll(async () => (await historyOf(email)).filter((r) => r.item_id === "ca-phe-trung").length).toBe(1);

  const laptop = await (await browser.newContext()).newPage();
  await login(laptop, email);
  expect(await triedCount(laptop)).toBe(0); // Food passport untouched by Coffee activity
  await laptop.goto("/coffee/passport/");
  await expect(laptop.getByTestId("module-passport-tried")).toHaveText(/^1\//);
  // rows carry their experience: the coffee row is not a Food row
  const state = await db();
  const uid = state.users.find((u) => u.email === email)!.id;
  const coffeeRows = state.experience_history.filter((r) => r.user_id === uid) as (Row & { experience_id?: string; item_type?: string })[];
  expect(coffeeRows.map((r) => [r.experience_id, r.item_type, r.item_id])).toEqual([["coffee", "item", "ca-phe-trung"]]);
});

test("Coffee Passport is behind the same sign-in gate", async ({ page }) => {
  await page.goto("/coffee/passport/");
  await expect(page.getByTestId("auth-dialog")).toBeVisible();
  await expect(page.getByTestId("module-passport")).toHaveCount(0);
});

// Facebook + phone (SMS code) sign-in — enabled in this build with NEXT_PUBLIC_AUTH_METHODS=google,facebook,phone.
test("phone sign-in: Vietnamese number, wrong code refused, right code signs in and keeps guest progress", async ({ page }) => {
  await tryDish(page, "bun-cha-ha-noi");
  const local = `09${String(Date.now()).slice(-8)}`; // unique per run
  const e164 = `+84${local.slice(1)}`;
  await page.goto("/login/?next=/passport/");
  await page.getByTestId("phone-login").click();
  await expect(page.getByTestId("phone-panel")).toBeVisible();
  await page.getByTestId("phone-number").fill("12345");
  await page.getByTestId("phone-send").click();
  await expect(page.getByTestId("auth-message")).toContainText("valid mobile number");
  await page.getByTestId("phone-number").fill(local.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3"));
  await page.getByTestId("phone-send").click();
  await expect(page.getByTestId("auth-message")).toContainText(`Code sent to ${e164}`);
  await page.getByTestId("phone-code").fill("000000");
  await page.getByTestId("phone-verify").click();
  await expect(page.getByTestId("auth-message")).toContainText("isn't right or has expired");
  await page.getByTestId("phone-code").fill("123456");
  await page.getByTestId("phone-verify").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("passport-account")).toBeVisible();
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
  const d = await db();
  const uid = (d.users as { id: string; phone?: string }[]).find((u) => u.phone === e164.slice(1))?.id;
  expect(uid).toBeTruthy();
  await expect.poll(async () => (await db()).experience_history.filter((r) => r.user_id === uid).map((r) => r.item_id)).toContain("bun-cha-ha-noi");
});

test("Facebook and Google buttons start their provider's sign-in, returning to the requested page", async ({ page }) => {
  await page.goto("/login/?next=/passport/");
  await expect(page.getByTestId("google-login")).toBeVisible();
  await page.route("**/auth/v1/authorize**", (r) => r.fulfill({ status: 200, body: "provider page (stub)" }));
  const [req] = await Promise.all([page.waitForRequest("**/auth/v1/authorize**"), page.getByTestId("facebook-login").click()]);
  const url = new URL(req.url());
  expect(url.searchParams.get("provider")).toBe("facebook");
  expect(url.searchParams.get("redirect_to")).toContain("/auth/callback/?next=%2Fpassport%2F");
});

// ---- B2 (tech-debt P0 #2): serialised, retrying Passport sync ------------------------------------------------
const savedOf = async (email: string) => {
  const d = await db();
  const uid = d.users.find((u) => u.email === email)?.id;
  return d.saved_experiences.filter((r) => r.user_id === uid).map((r) => r.item_id);
};

test("B2: save then quickly unsave on a slow network — the account ends without it (requests never race)", async ({ page }) => {
  const email = unique("race");
  await signup(page, email);
  await fetch(`${MOCK}/__delay?ms=1500`);
  await page.goto("/dishes/pho-bo-ha-noi/");
  await page.getByTestId("save-dish").click();
  await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(700);                     // the save request is now in flight (slow)
  await page.getByTestId("save-dish").click();        // unsave while it is still running
  await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(6000);                    // every request (save and/or unsave) has landed by now
  await fetch(`${MOCK}/__delay?ms=0`);
  expect(await savedOf(email)).not.toContain("pho-bo-ha-noi"); // the last action wins on the account…
  await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "false"); // …and on the device
  await page.waitForTimeout(1500);
  expect(await savedOf(email)).not.toContain("pho-bo-ha-noi"); // and nothing late overwrites it
});

test("B2: a sync that fails during an outage reaches the account by itself once the network is back", async ({ page }) => {
  const email = unique("retry");
  await signup(page, email);
  await fetch(`${MOCK}/__fail?on=1`);
  await saveDish(page, "bun-cha-ha-noi");
  await page.waitForTimeout(800);                     // first attempt fails
  expect(await savedOf(email)).not.toContain("bun-cha-ha-noi");
  await fetch(`${MOCK}/__fail?on=0`);                 // network back — no click, no new change
  await expect.poll(() => savedOf(email), { timeout: 15_000 }).toContain("bun-cha-ha-noi");
});

test("B2: signing out while the account is still loading never puts that account's Passport back on the device", async ({ page }) => {
  const email = unique("leak");
  await signup(page, email);
  await tryDish(page, "bun-cha-ha-noi");
  await expect.poll(() => historyOf(email).then((h) => h.length), { timeout: 15_000 }).toBe(1);
  await logout(page);
  await fetch(`${MOCK}/__delay?ms=2500`);              // the account's Passport now loads slowly
  await page.goto("/login/");
  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-password").fill("correct-horse-1");
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("migration-running")).toBeVisible(); // still loading…
  await page.goto("/profile/");
  await page.getByTestId("logout").click();            // …and the person signs out (shared phone)
  await expect(page).toHaveURL(/localhost:3500\/$/);
  await page.waitForTimeout(6000);                     // the slow load finishes in the background
  await fetch(`${MOCK}/__delay?ms=0`);
  const device = await page.evaluate(() => JSON.parse(localStorage.getItem("ks-experience-user") ?? "{}").state ?? {});
  expect(device.ownerId ?? null, "signed out: the device belongs to no account").toBeNull();
  expect(Object.keys(device.tried ?? {}), "signed out: none of that account's Passport on the device").toEqual([]);
  await page.goto("/dishes/bun-cha-ha-noi/");
  await expect(page.getByTestId("tried-dish")).toHaveAttribute("aria-pressed", "false");
});

test("D151: Eat today is for signed-in members — guests get the sign-in dialog, members get suggestions", async ({ page }) => {
  await page.goto("/what-to-eat/");
  await expect(page.getByTestId("eat-today-locked")).toBeVisible();
  await expect(gate(page)).toContainText("Sign in to get today's food suggestions");
  await expect(page.getByTestId("eat-surprise")).toHaveCount(0); // nothing behind the gate
  await gate(page).getByTestId("auth-dialog-close").click();
  await expect(page).not.toHaveURL(/what-to-eat/);
  await signup(page, unique("eat"));
  await page.goto("/what-to-eat/");
  await expect(page.getByTestId("eat-today-locked")).toHaveCount(0);
  // D152: the live site shows only "Surprise me" (a savory dish); filters and categories are staging-only.
  await page.getByTestId("eat-surprise").click();
  await expect(page.getByTestId("eat-surprise-card")).toHaveAttribute("data-category", "savory");
  await expect(page.getByTestId("eat-today-staging")).toHaveCount(0);
  // D155: Quick collections and More ways to choose are previews marked Coming soon (not tappable).
  await expect(page.getByTestId("eat-today-coming-soon").getByTestId("coming-soon")).toHaveCount(2);
  await expect(page.getByTestId("eat-today-coming-soon").getByRole("button")).toHaveCount(0);
  await expect(page.getByTestId("wte-find")).toHaveCount(0);
});
