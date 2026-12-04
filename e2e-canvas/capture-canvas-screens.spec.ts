/**
 * Canvas screenshots of the REAL built screens (not mockups) for the PO's design canvas. Runs against the static
 * auth-test build and the in-memory Supabase mock — mock data only, K's labelled test businesses
 * sample-pilates-studio (D187) and sample-boutique. Prices / bank details below are clearly MOCK values.
 * Not a test: every screen is best-effort; a screen that cannot be reached is recorded as skipped in index.json.
 *   npm run build:auth-test && npx playwright test -c playwright.canvas.config.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (p: string, body?: unknown) => fetch(`${MOCK}${p}`, body ? { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } } : undefined);
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
const PILATES = "sample-pilates-studio";
const BOUTIQUE = "sample-boutique";
const OUT = path.join(process.cwd(), "canvas-screens");
const STORE = "ks-experience-user";

type Entry = { file: string; screen: string; decision: string; viewport: string; locale: string; notes: string };
const entries: Entry[] = [];
const skipped: { screen: string; viewport: string; reason: string }[] = [];

/** Vietnamese by default: seed the persisted locale on a fresh device; later changes (setLocale) are kept. */
async function newPage(browser: Browser, locale: "vi" | "en" = "vi"): Promise<Page> {
  const ctx = await browser.newContext();
  ctx.setDefaultTimeout(20_000);
  await ctx.addInitScript(([key, loc]) => {
    try { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ state: { locale: loc }, version: 1 })); } catch { /* ignore */ }
  }, [STORE, locale] as const);
  return ctx.newPage();
}

async function setLocale(page: Page, locale: "vi" | "en") {
  await page.evaluate(([key, loc]) => {
    const raw = localStorage.getItem(key);
    const v = raw ? JSON.parse(raw) : { state: {}, version: 1 };
    v.state = { ...v.state, locale: loc };
    localStorage.setItem(key, JSON.stringify(v));
  }, [STORE, locale] as const);
  await page.reload();
}

async function signedIn(browser: Browser, email: string, locale: "vi" | "en" = "vi"): Promise<Page> {
  const page = await newPage(browser, locale);
  await page.goto("/signup/");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill("correct-horse-1");
  await page.getByTestId("signup-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
  return page;
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(400);
}

/** Mock product photo: a clearly labelled placeholder, never a real shop photo. */
async function mockPhoto(label: string, hue: number): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},45%,78%)"/><stop offset="1" stop-color="hsl(${hue + 40},40%,55%)"/></linearGradient></defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <text x="600" y="380" font-family="sans-serif" font-size="64" font-weight="700" fill="#ffffff" text-anchor="middle">${label}</text>
    <text x="600" y="460" font-family="sans-serif" font-size="36" fill="#ffffff" text-anchor="middle">ẢNH MẪU · MOCK PHOTO</text></svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer();
}

test.beforeAll(() => fs.mkdirSync(OUT, { recursive: true }));

test("capture canvas screens", async ({ browser }, info) => {
  const vp = info.project.name; // desktop | phone
  const vpLabel = vp === "desktop" ? "desktop 1440×900 @2x" : "phone iPhone 13 390×844 @2x";
  await mock("/__reset");

  async function shot(nn: string, name: string, target: Page | Locator, meta: { screen: string; decision: string; notes?: string; full?: boolean; locale?: string }) {
    const file = `${nn}-${name}-${vp}.png`;
    const dest = path.join(OUT, file);
    const page = "goto" in target ? target : target.page();
    await settle(page);
    if ("goto" in target) await target.screenshot({ path: dest, fullPage: meta.full ?? false, animations: "disabled", timeout: 60_000 });
    else {
      // Element crop: hide the app's fixed/sticky chrome (top bar, unsaved-changes bar) so it never covers the element
      await target.scrollIntoViewIfNeeded({ timeout: 20_000 });
      await target.evaluate((el) => {
        for (const n of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
          const pos = getComputedStyle(n).position;
          if ((pos === "fixed" || pos === "sticky") && !n.contains(el) && !el.contains(n)) { n.dataset.canvasHidden = n.style.visibility || "-"; n.style.visibility = "hidden"; }
        }
      });
      await page.waitForTimeout(200);
      await target.screenshot({ path: dest, animations: "disabled", timeout: 60_000 });
      await page.evaluate(() => {
        for (const n of Array.from(document.querySelectorAll<HTMLElement>("[data-canvas-hidden]"))) { n.style.visibility = n.dataset.canvasHidden === "-" ? "" : n.dataset.canvasHidden!; delete n.dataset.canvasHidden; }
      });
    }
    console.log(`${new Date().toISOString().slice(11, 19)} shot ${file}`);
    entries.push({ file, screen: meta.screen, decision: meta.decision, viewport: vpLabel, locale: meta.locale ?? "vi", notes: meta.notes ?? "" });
  }
  async function step(screen: string, fn: () => Promise<void>) {
    console.log(`${new Date().toISOString().slice(11, 19)} step ${screen}`);
    try { await fn(); } catch (e) {
      const msg = String((e as Error).message).replace(/\x1b\[[0-9;]*m/g, "").split("\n").filter((l) => /failed|Locator:|Error|waiting for/.test(l)).slice(0, 3).join(" · ").slice(0, 400);
      skipped.push({ screen, viewport: vp, reason: msg });
      console.log(`SKIP ${screen}: ${msg}`);
    }
  }

  // ---- People: K's staff (Admin), the studio's test owner, a customer (K's staff may book a sample) ----------------
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  const ownerEmail = unique("studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`); // owner of the sample + a published class
  const custEmail = unique("customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);
  const custEnEmail = unique("customer-en");
  const customerEn = await signedIn(browser, custEnEmail, "en");
  await mock(`/__role?email=${encodeURIComponent(custEnEmail)}&role=admin`);

  // ---- 15 · Admin → Promotion settings (MOCK values) --------------------------------------------------------------
  await step("15 admin promotion", async () => {
    await admin.goto("/admin/#promotion");
    await expect(admin.getByTestId("admin-promotion-settings-form")).toBeVisible();
    await admin.getByTestId("ps-enabled").check();
    await admin.getByTestId("ps-price_per_booking").fill("50000");
    await admin.getByTestId("ps-price_per_tap").fill("2000");
    await admin.getByTestId("ps-weekly_slot_price").fill("300000");
    await admin.getByTestId("ps-topup_amounts").fill("200000, 500000, 1000000");
    await admin.getByTestId("ps-bank_bin").fill("970436");
    await admin.getByTestId("ps-bank_account_no").fill("0123456789");
    await admin.getByTestId("ps-bank_account_name").fill("cong ty test");
    await admin.getByTestId("ps-save").click();
    await expect(admin.getByTestId("ps-msg")).toHaveAttribute("data-ok", "true");
    await shot("15", "admin-promotion", admin, { screen: "Admin → Promotion section (settings)", decision: "D190", full: true, notes: "Mock test values: 50.000₫/booking, 2.000₫/tap, 300.000₫/week slot, bank 970436 / 0123456789 / CONG TY TEST." });
  });

  // ---- 1 + 5 · Pilates editor: Q&A, class with weekly times + K's booking switch ---------------------------------
  let published = false;
  await step("01/05 pilates editor", async () => {
    await owner.goto(`/partner/edit/?id=${PILATES}`);
    await expect(owner.getByTestId("pilates-offers")).toBeVisible();
    for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await owner.getByTestId(`pe-hours-${d}`).fill("07:00–20:00");
    // The package needs an outside link (packages are never booked on K's); example.com = mock
    await owner.getByTestId("pe-booking_url").fill("https://studio.example.com/book");
    // Class 1 (Reformer nhóm nhỏ): customers book on K's
    const cls = owner.getByTestId("pilates-offer").first();
    await cls.getByTestId("pilates-offer-toggle").click();
    await cls.getByTestId("pilates-offer-ks-booking").check();
    await cls.getByTestId("pilates-offer-toggle").click();
    // Class 2 (Mat buổi tối): Book now later; tue + thu 18:00
    await owner.getByTestId("pilates-add").click();
    await owner.getByTestId("pilates-add-class").click();
    const mat = owner.locator('[data-testid="pilates-offer"][data-open="true"]');
    await mat.getByTestId("pilates-offer-title").fill("Mat buổi tối");
    await mat.getByTestId("pilates-offer-format").selectOption("Nhóm nhỏ");
    await mat.getByTestId("pilates-offer-max").fill("4");
    await mat.getByTestId("pilates-offer-price").fill("300000"); // mock price on the labelled test studio
    await mat.locator('[data-slot="tue-18:00"][data-testid="pilates-calendar-cell"]').click();
    await mat.locator('[data-slot="thu-18:00"][data-testid="pilates-calendar-cell"]').click();
    await mat.locator('[data-slot="sat-07:00"][data-testid="pilates-calendar-cell"]').click();
    await expect(mat.getByTestId("pilates-offer-ks-booking")).toBeChecked();
    await shot("05", "pilates-editor-class", mat, { screen: "Pilates editor · a class with weekly times and “Khách đặt chỗ qua K's” on", decision: "D198", notes: "New class “Mat buổi tối” (max 4) with Tue/Thu 18:00 + Sat 07:00 picked on the week calendar; switch on by default." });
    await mat.getByTestId("pilates-offer-toggle").click();

    const qa = owner.getByTestId("partner-qa");
    await qa.locator('[data-testid="partner-qa-suggest"][data-key="beginners"]').click();
    await qa.locator('[data-testid="partner-qa-suggest"][data-key="trial_class"]').click();
    await qa.getByTestId("partner-qa-answer").nth(0).fill("Được ạ. Lớp nhóm nhỏ, huấn luyện viên điều chỉnh từng bài cho người mới.");
    await qa.getByTestId("partner-qa-answer").nth(1).fill("Có. Xem buổi tập thử và giá ở mục Lớp học & gói tập.");
    await shot("01", "partner-qa-editor", qa, { screen: "Partner editor · Q&A section (Hỏi đáp), 2 answered", decision: "D191", notes: "Two suggested questions picked and answered (mock answers on the labelled test studio)." });

    await expect(owner.getByTestId("partner-missing")).toHaveCount(0);
    await owner.getByTestId("partner-publish").click();
    await expect(owner).toHaveURL(new RegExp(`/partner/sample/\\?id=${PILATES}&published=1`));
    published = true;
  });

  // ---- 9 + 8b + 10a · Studio Bookings tab: payout account, settings, first-visit offer -----------------------------
  await step("09/08b/10a bookings settings", async () => {
    await owner.goto(`/partner/bookings/?id=${PILATES}`);
    await expect(owner.getByTestId("partner-bookings")).toBeVisible();
    const payout = owner.getByTestId("payout-card");
    await payout.getByTestId("payout-bank").selectOption("970436");
    await payout.getByTestId("payout-account").fill("0123456789");
    await payout.getByTestId("payout-holder").fill("Nguyễn Văn A");
    await payout.getByTestId("payout-holder").blur();
    await shot("09", "payout-account-form", payout, { screen: "Studio payout account form (bank / account / name)", decision: "D199", notes: "Filled before saving. MOCK account: Vietcombank 0123456789, NGUYEN VAN A." });
    await payout.getByTestId("payout-save").click();
    await expect(owner.getByTestId("payout-card")).toHaveAttribute("data-set", "true");

    // Reformer: request mode, 6 places, 30% deposit
    await owner.locator('[data-testid="booking-settings-offer"]', { hasText: "Reformer nhóm nhỏ" }).click();
    let form = owner.getByTestId("booking-settings-form");
    await expect(form).toHaveAttribute("data-offer", "Reformer nhóm nhỏ");
    await form.locator('[data-testid="booking-mode"] [data-value="request"]').click();
    await form.getByTestId("booking-spots").fill("6");
    await form.locator('[data-testid="booking-payment"] [data-value="deposit"]').click();
    await expect(form.getByTestId("booking-deposit-value")).toHaveValue("30");
    await shot("08", "booking-settings-request-deposit", form, { screen: "Studio Bookings tab · settings panel: request mode, payment “deposit”", decision: "D189/D199", notes: "Payment modes at studio / deposit / full; 30% deposit, 6 places." });
    await form.getByTestId("booking-settings-save").click();
    await expect(form.getByTestId("booking-settings-saved")).toBeVisible();

    // Mat buổi tối: Book now, 4 places, full prepayment, hold minutes
    await owner.locator('[data-testid="booking-settings-offer"]', { hasText: "Mat buổi tối" }).click();
    form = owner.getByTestId("booking-settings-form");
    await expect(form).toHaveAttribute("data-offer", "Mat buổi tối");
    await form.locator('[data-testid="booking-mode"] [data-value="instant"]').click();
    await form.getByTestId("booking-spots").fill("4");
    await form.locator('[data-testid="booking-payment"] [data-value="full"]').click();
    await expect(form.getByTestId("booking-hold")).toHaveValue("15");
    await shot("08", "booking-settings-booknow-full", form, { screen: "Studio Bookings tab · settings panel: Book now, payment “full”, hold minutes", decision: "D197/D199", notes: "Book now with full prepayment; 15-minute hold (default, needs PO confirmation)." });
    await form.getByTestId("booking-settings-save").click();
    await expect(form.getByTestId("booking-settings-saved")).toBeVisible();

    const ed = owner.getByTestId("first-visit-editor");
    await ed.getByTestId("first-visit-price").fill("35000");
    await ed.getByTestId("first-visit-per-week").fill("3");
    await expect(ed.getByTestId("first-visit-preview")).toBeVisible();
    await shot("10", "first-visit-owner-form", ed, { screen: "First-visit offer · owner form", decision: "D199", notes: "Mock offer 35.000₫ vs the published 450.000₫, 3 per week." });
    await ed.getByTestId("first-visit-save").click();
    await expect(owner.getByTestId("first-visit-editor")).toHaveAttribute("data-live", "true");
  });

  // ---- 2 · 6 · 10b · Public Pilates page ---------------------------------------------------------------------------
  await step("06/10b/02 pilates public", async () => {
    if (!published) throw new Error("pilates page not published in this run");
    await customer.goto(`/partner/sample/?id=${PILATES}`);
    await expect(customer.getByTestId("pilates-slot-book").first()).toBeVisible({ timeout: 15000 });
    await shot("06", "pilates-public-page", customer, { screen: "Pilates public page (whole page)", decision: "D184/D197", full: true, notes: "Labelled [SAMPLE] test studio, as K's staff sees it." });
    const classes = customer.getByTestId("pilates-public-classes");
    await shot("06", "pilates-week-grid", classes, { screen: "Pilates public page · week grid with “còn N chỗ” under times", decision: "D197", notes: "“Mat buổi tối” is Book now: places left shown under each time; Reformer is request mode." });
    const fv = customer.getByTestId("first-visit-card");
    await shot("10", "first-visit-public-card", fv, { screen: "First-visit offer · public card on top of “Lớp học & gói tập”", decision: "D199" });
  });
  await step("02 public Q&A", async () => {
    if (!published) throw new Error("pilates page not published in this run");
    const pubQa = customer.getByTestId("business-qa");
    await expect(pubQa).toBeVisible({ timeout: 15000 });
    await pubQa.getByTestId("business-qa-item").first().locator("summary").click();
    await shot("02", "public-qa-accordion", pubQa, { screen: "Public business page · Q&A accordion", decision: "D191", notes: "First question opened." });
  });

  // ---- 7 · Booking sheets (VI + EN) ----------------------------------------------------------------------------
  await step("07 booking sheets", async () => {
    for (const [page, loc] of [[customerEn, "en"], [customer, "vi"]] as const) {
      await page.goto(`/partner/sample/?id=${PILATES}`);
      const reformer = page.locator('[data-testid="pilates-public-offer"]', { hasText: "Reformer nhóm nhỏ" });
      await reformer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
      let sheet = page.getByTestId("booking-sheet");
      await expect(sheet).toBeVisible();
      await shot("07", `booking-sheet-request-${loc}`, page, { screen: "Booking sheet · request mode (30% deposit)", decision: "D189/D199", locale: loc });
      await page.keyboard.press("Escape");
      await expect(sheet).toHaveCount(0);
      const mat = page.locator('[data-testid="pilates-public-offer"]', { hasText: "Mat buổi tối" });
      await mat.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
      sheet = page.getByTestId("booking-sheet");
      await expect(sheet.getByTestId("booking-send")).toHaveAttribute("data-mode", "instant");
      await shot("07", `booking-sheet-booknow-${loc}`, page, { screen: "Booking sheet · Book now mode (full prepayment, place held)", decision: "D197", locale: loc });
      await page.keyboard.press("Escape");
    }
  });

  // ---- Customer sends several bookings -------------------------------------------------------------------------
  async function request(slot: string, offer: string, note?: string) {
    await customer.goto(`/partner/sample/?id=${PILATES}`);
    const row = customer.locator('[data-testid="pilates-public-offer"]', { hasText: offer });
    await row.locator(`[data-testid="pilates-slot-book"][data-slot="${slot}"]`).click();
    const sheet = customer.getByTestId("booking-sheet");
    await expect(sheet).toBeVisible();
    if (note) await sheet.getByTestId("booking-note").fill(note);
    await sheet.getByTestId("booking-send").click();
    await expect(customer.getByTestId("booking-sent")).toBeVisible();
  }
  let booked = false;
  await step("bookings seed", async () => {
    await request("tue-18:00", "Reformer nhóm nhỏ", "Lần đầu, hơi đau lưng");
    await request("wed-18:00", "Reformer nhóm nhỏ");
    await request("thu-18:00", "Reformer nhóm nhỏ");
    await request("fri-18:00", "Reformer nhóm nhỏ");
    await request("thu-18:00", "Mat buổi tối"); // Book now + full prepayment → held
    booked = true;
  });

  // ---- 8a · Studio: new requests with Confirm / Suggest / Decline ------------------------------------------------
  await step("08 requests", async () => {
    if (!booked) throw new Error("no bookings were created");
    await owner.goto(`/partner/bookings/?id=${PILATES}`);
    const reqs = owner.getByTestId("booking-requests");
    await expect(reqs.getByTestId("booking-request")).toHaveCount(4);
    await shot("08", "bookings-tab-requests", owner, { screen: "Studio Bookings tab · new requests with Confirm / Suggest / Decline", decision: "D189", full: true });
    await shot("08", "booking-requests-list", reqs, { screen: "Studio Bookings tab · requests card", decision: "D189" });
    // wed → suggest another time; thu + fri → confirm (deposit → awaiting payment)
    const wed = reqs.getByTestId("booking-request").nth(1);
    await wed.getByTestId("booking-suggest").click();
    const panel = owner.getByTestId("booking-panel");
    await panel.getByTestId("booking-free-time").first().click();
    await panel.getByTestId("booking-message").fill("Lớp thứ Tư đã kín, thứ Năm còn chỗ ạ.");
    await shot("08", "booking-suggest-panel", reqs, { screen: "Studio Bookings tab · Suggest another time panel", decision: "D189" });
    await panel.getByTestId("booking-send-suggestion").click();
    await expect(reqs.getByTestId("booking-request")).toHaveCount(3);
    await reqs.getByTestId("booking-request").nth(1).getByTestId("booking-confirm").click();
    await expect(reqs.getByTestId("booking-request")).toHaveCount(2);
    await reqs.getByTestId("booking-request").nth(1).getByTestId("booking-confirm").click();
    await expect(reqs.getByTestId("booking-request")).toHaveCount(1);
  });

  // ---- 11 · Customer payment screen (VI + EN); "I've paid" on one -----------------------------------------------
  await step("11 payment", async () => {
    if (!booked) throw new Error("no bookings were created");
    await customer.goto("/bookings/");
    const awaiting = customer.locator('[data-testid="my-booking"][data-status="awaiting_payment"]');
    await expect(awaiting).toHaveCount(2);
    await expect(awaiting.first().getByTestId("pay-qr")).toBeVisible();
    await shot("11", "payment-vi", awaiting.first(), { screen: "Customer payment screen · VietQR, amount, transfer message, countdown, “Tôi đã chuyển”", decision: "D199", notes: "30% deposit to the studio's own (MOCK) account." });
    await setLocale(customer, "en");
    await expect(customer.locator('[data-testid="my-booking"][data-status="awaiting_payment"]').first().getByTestId("pay-qr")).toBeVisible();
    await shot("11", "payment-en", customer.locator('[data-testid="my-booking"][data-status="awaiting_payment"]').first(), { screen: "Customer payment screen (EN)", decision: "D199", locale: "en" });
    await setLocale(customer, "vi");
    await customer.locator('[data-testid="my-booking"][data-status="awaiting_payment"]').last().getByTestId("pay-i-paid").click();
    await expect(customer.getByTestId("pay-told")).toBeVisible();
  });

  // ---- 13 · Studio "Đã nhận tiền" list -----------------------------------------------------------------------------
  await step("13 payments due", async () => {
    if (!booked) throw new Error("no bookings were created");
    await owner.goto(`/partner/bookings/?id=${PILATES}`);
    const due = owner.getByTestId("booking-payments-due");
    await expect(due.getByTestId("booking-due")).toHaveCount(3);
    await shot("13", "payments-due", due, { screen: "Studio “Đã nhận tiền” (payments due list)", decision: "D199/D197", notes: "Two deposits waiting (one where the customer said they paid) + one Book-now hold." });
    await due.locator('[data-testid="booking-due"]', { has: owner.getByTestId("booking-due-told") }).getByTestId("booking-received").click();
    await expect(owner.getByTestId("booking-payments-due").getByTestId("booking-due")).toHaveCount(2);
    await shot("08", "bookings-tab-after", owner, { screen: "Studio Bookings tab after answering (upcoming list, payments due)", decision: "D189/D199", full: true });
  });

  // ---- 12 · Customer "Đặt chỗ của tôi" ------------------------------------------------------------------------------
  await step("12 my bookings", async () => {
    if (!booked) throw new Error("no bookings were created");
    await customer.goto("/bookings/");
    await expect(customer.getByTestId("my-booking").first()).toBeVisible();
    const statuses = await customer.getByTestId("my-booking").evaluateAll((els) => els.map((e) => e.getAttribute("data-status")));
    await shot("12", "my-bookings", customer, { screen: "Customer “Đặt chỗ của tôi” (/bookings/) with several statuses", decision: "D189/D197/D199", full: true, notes: `Statuses on the page: ${statuses.join(", ")}.` });
  });

  // ---- 14 · Owner Promotion tab -------------------------------------------------------------------------------------
  await step("14 promotion owner", async () => {
    await owner.goto(`/partner/promotion/?id=${PILATES}`);
    await expect(owner.getByTestId("promo-balance-value")).toBeVisible();
    await owner.getByTestId("promo-amount").nth(1).click();
    await owner.getByTestId("promo-make-qr").click();
    const qr = owner.getByTestId("promo-qr-card");
    await expect(qr).toBeVisible();
    const ref = await qr.getAttribute("data-reference");
    await shot("14", "promotion-topup-qr", owner, { screen: "Owner Promotion tab · top-up by VietQR", decision: "D190", full: true, notes: "Promotion enabled in the mock with MOCK prices and bank (see 15). Test business: never actually promoted." });
    await admin.goto("/admin/#promotion");
    await admin.getByTestId("admin-tab-topups").click();
    const row = admin.locator(`[data-testid="admin-topup-row"][data-reference="${ref}"]`);
    await row.getByTestId("admin-topup-credit").click();
    await expect(row).toHaveCount(0);
    await owner.reload();
    await owner.getByTestId("promo-cap").fill("150000");
    await owner.getByTestId("promo-save").click();
    await expect(owner.getByTestId("promo-campaign")).toHaveAttribute("data-status", "active");
    await shot("14", "promotion-campaign", owner, { screen: "Owner Promotion tab · balance, running campaign, weekly slots", decision: "D190", full: true, notes: "MOCK 500.000₫ top-up credited by Admin; per-booking campaign, daily cap 150.000₫." });
  });

  // ---- 16 · Nearby with the labelled "Quảng cáo" card ---------------------------------------------------------------
  await step("16 nearby ad", async () => {
    const pub = await newPage(browser);
    await pub.goto("/nearby/");
    const list = pub.getByTestId("venue-list");
    await expect(list).toBeVisible();
    const first = await list.locator("li[data-venue-id]").first().getAttribute("data-venue-id");
    await mock(`/__promo-seed?est=${first}&placements=nearby&offer=${encodeURIComponent("Ưu đãi thử (mock)")}`);
    await pub.reload();
    await expect(list.getByTestId("sponsored-card")).toHaveCount(1);
    await shot("16", "nearby-sponsored", pub, { screen: "Nearby list with the labelled “Quảng cáo” card", decision: "D190", notes: `Mock campaign seeded on ${first} (test hook), offer text “Ưu đãi thử (mock)”.` });
    await pub.getByTestId("sponsored-why").first().click();
    await expect(pub.getByTestId("sponsored-why-sheet")).toBeVisible();
    await shot("16", "nearby-sponsored-why", pub, { screen: "Nearby · “Why am I seeing this?” sheet", decision: "D190" });
    await pub.context().close();
  });

  // ---- 3 + 4 · Boutique: cover banner + gallery (editor and public) -----------------------------------------------
  await step("03/04 boutique photos", async () => {
    const testerEmail = unique("boutique-owner");
    const tester = await signedIn(browser, testerEmail);
    await admin.goto("/admin/#partners");
    await admin.getByTestId("admin-tab-invitations").click();
    await admin.locator("#ai-est").fill(BOUTIQUE);
    await admin.locator("#ai-email").fill(testerEmail);
    await admin.locator("#ai-note").fill("PO test account (mock).");
    await admin.getByTestId("admin-create-invite").click();
    const inv = new URL(await admin.getByTestId("admin-invite-url").inputValue());
    await tester.goto(inv.pathname + inv.search);
    await tester.getByTestId("partner-terms").check();
    await tester.getByTestId("partner-accept").click();
    await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${BOUTIQUE}&welcome=owner`));

    await tester.goto(`/partner/edit/?id=${BOUTIQUE}`);
    const hero = tester.getByTestId("partner-hero-change");
    await expect(hero).toHaveAttribute("data-has-photo", "false");
    const chooser = tester.waitForEvent("filechooser");
    await hero.click();
    await (await chooser).setFiles({ name: "mat-tien.jpg", mimeType: "image/jpeg", buffer: await mockPhoto("Mặt tiền", 20) });
    await expect(hero).toHaveAttribute("data-has-photo", "true");
    await tester.getByTestId("partner-photo-input").setInputFiles([
      { name: "ben-trong.jpg", mimeType: "image/jpeg", buffer: await mockPhoto("Bên trong", 200) },
      { name: "ke-hang.jpg", mimeType: "image/jpeg", buffer: await mockPhoto("Kệ hàng", 300) },
    ]).catch(async () => {
      await tester.getByTestId("partner-photo-input").setInputFiles({ name: "ben-trong.jpg", mimeType: "image/jpeg", buffer: await mockPhoto("Bên trong", 200) });
    });
    await expect(tester.getByTestId("partner-photo").nth(1)).toBeVisible();
    await expect(tester.getByTestId("partner-banner")).toBeVisible();
    await shot("03", "boutique-editor-cover", tester, { screen: "Partner editor · cover banner “Đổi ảnh” (sample-boutique)", decision: "D195", notes: "Top of the editor; photos are labelled MOCK placeholders." });
    const gallery = tester.getByTestId("partner-photo").first().locator("xpath=ancestor::section[1]");
    await shot("03", "boutique-editor-gallery", gallery, { screen: "Partner editor · photo gallery (sample-boutique)", decision: "D195" });

    for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await tester.getByTestId(`pe-hours-${d}`).fill("09:00–21:00");
    await tester.getByTestId("partner-publish").click();
    await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${BOUTIQUE}&published=1`));
    await expect(tester.getByTestId("hero-partner-photo")).toBeVisible({ timeout: 15000 });
    await expect(tester.getByTestId("partner-public-gallery")).toBeVisible();
    await shot("04", "boutique-public-page", tester, { screen: "Public business page with cover + gallery (sample-boutique)", decision: "D195", full: true });
    await shot("04", "boutique-public-gallery", tester.getByTestId("partner-public-gallery"), { screen: "Public business page · gallery", decision: "D195" });
  });

  // ---- write index (merge with the other viewport's entries) -------------------------------------------------------
  const idxPath = path.join(OUT, "index.json");
  const prev = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : { screens: [], skipped: [] };
  const keep = (x: { viewport: string }) => !x.viewport.startsWith(vp);
  const out = {
    note: "Real built screens captured from the static auth-test build against e2e-auth/mock-supabase.mjs (mock data only; K's labelled test businesses). Regenerate: npm run build:auth-test && npx playwright test -c playwright.canvas.config.ts",
    screens: [...prev.screens.filter(keep), ...entries].sort((a: Entry, b: Entry) => a.file.localeCompare(b.file)),
    skipped: [...prev.skipped.filter(keep), ...skipped],
  };
  fs.writeFileSync(idxPath, JSON.stringify(out, null, 2) + "\n");
});
