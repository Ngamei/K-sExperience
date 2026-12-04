/**
 * D201 — partner portal gaps, end to end against the mock (mock-supabase.mjs emulates 0041; the real storage policies,
 * the 6-file cap and the RPC are tested in PostgreSQL by `npm run test:db`, `E:` checks).
 * PARTNER-06: a claimant adds evidence files to an ownership dispute; Admin opens them; the current owner never sees them.
 * PARTNER-15: Admin removes one photo from a published page (not the whole update); the owner is told why.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (path: string) => fetch(`${MOCK}${path}`);
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
const EST = "pho-hoa-pasteur";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64");

async function signedIn(browser: Browser, email: string): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/signup/");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill("correct-horse-1");
  await page.getByTestId("signup-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
  return page;
}

test.beforeEach(async () => { await mock("/__reset"); });

test("PARTNER-06: a claimant adds evidence files to a dispute; Admin can open them; the current owner cannot", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__partner-pub?est=${EST}&owner=${encodeURIComponent(ownerEmail)}`);

  const claimant = await signedIn(browser, unique("claimant"));
  await claimant.goto(`/partner/join/?id=${EST}`);
  await expect(claimant.getByTestId("partner-dispute")).toBeVisible();
  await expect(claimant.getByTestId("evidence-files-after")).toBeVisible(); // files come after the dispute exists
  await claimant.getByTestId("partner-evidence").fill("I have run this shop since 1968; licence and MST attached.");
  await claimant.getByTestId("partner-send-dispute").click();
  const sent = claimant.getByTestId("partner-dispute-sent");
  await expect(sent).toBeVisible();

  // Add a photo and a PDF, remove one; a wrong file type is refused with a clear message
  const files = sent.getByTestId("evidence-files");
  await files.getByTestId("evidence-input").setInputFiles({ name: "licence.png", mimeType: "image/png", buffer: PNG });
  await expect(files.getByTestId("evidence-file")).toHaveCount(1);
  await files.getByTestId("evidence-input").setInputFiles({ name: "mst.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
  await expect(files.getByTestId("evidence-file")).toHaveCount(2);
  await files.getByTestId("evidence-input").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await expect(files.getByRole("alert")).toContainText(/JPG, PNG, WebP (or|hoặc) PDF/);
  await files.getByTestId("evidence-remove").last().click();
  await expect(files.getByTestId("evidence-file")).toHaveCount(1);

  // The current owner is told a review was asked, but never sees the evidence or the files (storage rules: test:db E:)
  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-notification").first()).toBeVisible();
  await expect(owner.getByTestId("evidence-files")).toHaveCount(0);

  // Admin sees the file on the dispute and opens it through a short-lived link
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-disputes").click();
  const row = admin.getByTestId("admin-dispute-row");
  await expect(row.getByTestId("evidence-file")).toHaveCount(1);
  await expect(row.getByTestId("evidence-remove")).toHaveCount(0); // Admin reads, never edits the claimant's files
  const popup = admin.waitForEvent("popup");
  await row.getByTestId("evidence-open").click();
  await expect(await popup).toHaveURL(/partner-evidence/);
});

test("PARTNER-15: Admin removes one photo from a published page; the rest stays; the owner is told why", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);
  const keep = `${EST}/aaaaaaaa11.jpg`, drop = `${EST}/bbbbbbbb22.jpg`;
  await mock(`/__partner-pub?est=${EST}&owner=${encodeURIComponent(ownerEmail)}&photos=${keep},${drop}`);

  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-updates").click();
  const row = admin.getByTestId("admin-update-row");
  await expect(row.getByTestId("admin-update-photo")).toHaveCount(2);
  const removeDrop = row.locator(`[data-testid="admin-update-photo"][data-photo="${drop}"]`).getByTestId("admin-remove-photo");
  await expect(removeDrop).toBeDisabled(); // a reason first: the owner is told why
  await row.getByPlaceholder("Reason (shown to the owner)").fill("This photo shows another shop's sign.");
  await removeDrop.click();
  await expect(row.getByTestId("admin-update-photo")).toHaveCount(1);
  await expect(row.getByTestId("admin-update-photo")).toHaveAttribute("data-photo", keep);

  // The page and the draft both lost exactly that photo; the history keeps the reason
  const p = (await (await mock("/__partner")).json()) as { pubs: Record<string, { content: { photos?: string[] } }>; drafts: Record<string, { content: { photos?: string[] } }>; history: { action: string; reason: string }[] };
  expect(p.pubs[EST].content.photos).toEqual([keep]);
  expect(p.drafts[EST].content.photos).toEqual([keep]);
  expect(p.history.some((h) => h.action === "remove-photo" && h.reason === "This photo shows another shop's sign.")).toBe(true);

  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-notification").filter({ hasText: /K's removed a photo|K’s đã gỡ một ảnh/ })).toContainText("This photo shows another shop's sign.");
});
