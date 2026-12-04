# PRD — K's Experience (Vietnamese Food MVP)

_Last updated: 2026-11-27 · Owner: Product Owner · Maintained by Claude Code_

## Proposition
**Explore Vietnam. Experience it in Sài Gòn.** A premium, curated, **dish-first** guide: discover Vietnamese dishes
by their culinary origin across the whole country, then find where to eat them in Ho Chi Minh City.

## Confirmed decisions
| Requirement | Decision |
| --- | --- |
| Application | K's Experience — lifestyle discovery platform |
| Initial experience | Vietnamese Food |
| Launch market | Ho Chi Minh City |
| Culinary coverage | All Vietnam, north to south (63 historical provinces as culinary identities) |
| Restaurant coverage | HCMC only |
| Categories | Savory (Món mặn), Sweet (Món ngọt), Snack (Ăn vặt) |
| Signature feature | Illustrated, interactive, portrait map of Vietnam |
| Future experiences | Settings → Experience Mode order: **Vietnamese Food** (active) · Bars · Coffee · Spa · Shopping (coming soon) · **Sport** (pilot planned — Pickleball, Pilates) |
| Multi-experience direction | **[PO, 2026-11-27]** One discovery engine, six experiences: Food is the blueprint; other modules reuse the shell, navigation slots, catalogue → detail → "where in HCMC" → passport pattern, accounts, evidence, media and Admin, with module-specific attributes and filters. Coffee is the first reference pilot. See `docs/EXPERIENCE_ENGINE.md`. |

## Screens (status in `IMPLEMENTATION_PLAN.md`)
1. **Explore Vietnam / Food Map (home page `/`)** — portrait MapLibre map of accurate boundaries; 6 regions, 63 provinces, Hoàng Sa & Trường Sa;
   region/province selection, zoom, pan, dish markers with clustering, progressive disclosure, dynamic filtering.
2. **Discover (`/discover`)** — hero, Surprise me, six regions, categories, representative dishes, passport teaser.
3. **Food Catalogue** — accent-insensitive search, all filters, active chips, result count.
4. **Dish Details** — origin(s) with 2025 administrative mapping, ingredients, taste, spice, dietary, meal time,
   regional variants, sources & verification, HCMC availability.
5. **Nearby** — HCMC establishment map + list with distance, budget, hours, venue type filters.
6. **Establishment Details** — venue info, dishes with status + evidence, hours, directions, delivery.
7. **Saved** — saved dishes + personal collections.
8. **Food Passport** — tried dishes, provinces tasted, per-region completion, stamps.
9. **Settings** (customer, D70) — Account · K's Membership · Your experience (Experience Mode, My Passport, Saved & Collections, Personal Preferences `/settings/preferences/`, Home & Workplace *soon*) · App preferences (Language; Notifications, Appearance *soon*) · Help & information (Privacy & Data `/settings/privacy/`, About `/about/`; Help Centre, feedback, report, Terms *soon*). Membership `/membership/`: K's Free $0 · K's Plus $1.99/mo or $19.99/yr · K's Premium $3.99/mo or $39.99/yr (USD, D71) with per-plan benefits (D72; unbuilt ones marked Coming; limits not enforced until checkout) and a currency note (D74). No infrastructure, admin or completeness information.
10. **Admin Portal** `/admin/` (restricted, D73) — Overview (KPIs + catalogue coverage), Business Directory, Catalogue Management, Menus & Pricing, Nutrition Database, Research & Imports, Data Quality & Coverage, Users & Memberships, Subscriptions & Billing, System Health (data mode, sample diagnostics), Audit Logs. Modules open by URL hash (`/admin/#system`).

## Accounts & Experience Passport (P0, guest-first)
| Feature | Guest | Registered |
| --- | --- | --- |
| Explore map, catalogue, search/filters, Nearby, Surprise me | ✅ | ✅ |
| Save dishes / venues, mark tried, visited venues, ratings & tasting notes | on this device | synced to the account |
| Personal Food Passport | temporary (device) | permanent, all devices |
| Personal food photos | — | private bucket (schema ready; UI later) |
- Pages: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/profile`; Settings → Account. Google + email/password (with email verification); Apple later.
- On sign-in/sign-up, guest progress is merged into the account (no duplicates: unions, earliest dates, newest note wins), **written to the database first**, then adopted; on failure guest data stays and a Retry banner appears. Sign-out clears personal data from the device.
- One account, one **Experience Passport**; Food is active; Bar, Coffee, Wellness, Shopping and Sport passports shown as not yet available. Tables are experience-agnostic (`experience_id`; generic item types/actions since migration 0005). Sport passport (planned): sports tried, studios and courts visited, sessions attended, favourite studios/courts/instructors, training notes, activity photos, milestones.
- Admin permissions are separate (`user_roles`); ordinary accounts are read-only in Admin.

## Map behaviour
- National view: only **representative** dishes (prominence 1). Zooming/selecting a region reveals prominence ≤ 2;
  provincial zoom or province selection reveals all. Thresholds are relative to each device's "fit Vietnam" zoom.
- If filters reduce the set to ≤ 24 dishes, all of them show regardless of zoom.
- Dishes sit at the interior label point of their primary origin province (sunflower fan-out for shared origins);
  region-wide dishes sit at the region anchor.
- Hoàng Sa (Đà Nẵng) and Trường Sa (Khánh Hòa) are always drawn and labelled; the sea is labelled Biển Đông.
- The Vietnam map shows dish **origins**; the separate Nearby map shows HCMC **establishments**.

## Availability statuses
`verified-available` · `unverified` · `temporarily-unavailable` · `none-found` ("No verified HCMC establishment found").
Dishes remain discoverable when none is found.

## Filters
Region, province, category, dish type, ingredient, taste, max spice, dietary, meal time, budget, HCMC neighbourhood,
distance, open now, venue type, HCMC availability, tried/untried, saved — combinable, shown as removable chips with
a live result count. Venue-dependent filters match dishes through establishments in the index.

## Data integrity principles
No fabricated restaurants, prices, reviews or menu availability. Seed and sample data are labelled everywhere.
Sample venues are opt-in and excluded from recommendations.

## Shared experience engine (as implemented)
- Navigation keeps the same positions in every mode; labels follow the mode (Food Map / Café Map / Bar Map …; Food Catalogue / Coffee Catalogue / Drinks Catalogue / Treatment Catalogue / Activity Catalogue; Food / Coffee / Bar / Wellness / Sport Passport). Saved and Settings are shared.
- Non-Food modules: item catalogue (categories, module attributes, accent-insensitive search) → item detail (module sections + "Where to … in Ho Chi Minh City" with the shared establishment cards) → HCMC establishment map / Nearby / establishment page → module passport. Food keeps the Vietnam culinary map.
- **Coffee** is the first pilot: built, but switched off and without data until sourced items and verified cafés exist.

## Pilot modules (open to everyone as pilots — PO decision 2026-11-27, D47)
Bars, Coffee, Spa and Sport are selectable in Settings with a "Pilot" badge; Shopping stays Coming soon. Items show "Not yet verified"; venues show their evidence level and last-checked date.

| Module | Catalogue categories | Establishment characteristics (separate from items) | Data today |
| --- | --- | --- | --- |
| Coffee | Traditional Vietnamese coffee, Espresso-based, Speciality, Cold brew, Matcha, Tea, Non-coffee | Café type (book, working, garden, concept, scenic, speciality, traditional), Wi-Fi, power sockets, seating, noise, smoking policy, opening hours | 13 sourced drinks; 4 HCMC cafés; 5 drink offerings (source-listed, each with evidence) |
| Bars | Classic cocktails, Signature cocktails, Wine, Beer, Mocktails | Bar type, atmosphere, smoking | 7 sourced items; no venues yet |
| Spa | Massage, Head spa, Facial, Nails, Hair, Body care, Wellness | Venue type, private / couples' rooms, shower | 8 sourced treatments; no venues yet |
| Sport | Pickleball (court rental, coaching, social play, equipment rental), Pilates (Reformer, Mat, Cadillac/Chair/Barrel; trial, private, group) | Venue kind, indoor/outdoor, court surface, facilities, instructor languages | 7 sourced activities; no venues yet |

Every module uses the same screens (catalogue with module filters, item page with "Where to … in HCMC", HCMC map/Nearby, establishment page with characteristics and hours, passport). Offering photos follow one rule everywhere: the establishment's own photo of this offering → its menu/service/listing image → a reference photo labelled "not from this venue" → icon.

## Consumer UI and data provenance
- No development/seed banners in the consumer interface. Dataset provenance and seed counts are in Admin → Overview (data quality) and `docs/EXPERIENCE_DATA_REPORT.md`.
- Items show a concise "Not yet verified" label and a Sources & verification block; establishment cards keep evidence level and last-checked date.
- Fictional sample venues exist only in development/test builds (`NEXT_PUBLIC_DEV_DATA=1`) and are stripped from production data.

## Accounts UX (P0, revised)
- Settings: **Account first** (guest: Sign in / Sign up + benefits; signed in: avatar, name, email, Manage account, Log out). No sign-in buttons in the header.
- Every Passport (Food, Bar, Coffee, Wellness, Sport; Shopping later) is behind one sign-in gate: modal on desktop, bottom sheet on mobile; Google first, email sign-in/sign-up and password recovery in the same panel; cancel returns to the previous page; signing in opens the requested Passport with guest progress migrated. Direct passport URLs are protected; an expired session shows the prompt again. Browsing (map, discover, catalogue, Nearby, establishment pages) never requires an account.
- Local demo builds without an account service keep the on-device guest passport (accounts cannot exist there) — see D44.

## Sport (pilot)
Sixth experience mode, directly below Shopping. Pilots: **Pickleball** (courts, clubs, coaches, beginner/group sessions, social games, equipment rental) and **Pilates** (studios, instructors, trial/private/group classes, Reformer, Mat, Cadillac/Chair/Barrel). HCMC only.
Planned filters: sport type, HCMC area, distance, budget, level, opening hours, trial, private/group, facilities (shower, changing room, parking), instructor language and certification, verified information; Pickleball adds equipment rental, indoor/outdoor, court surface, court availability (partner finding later); Pilates adds Reformer, Mat, Cadillac/Chair/Barrel, class size.
This sprint: Settings entry, registry, translations, passport compatibility, schema review, feature flags, docs and regression tests only. No venues, schedules, availability or prices are added until verified data exists.

## Dish-at-place photos
Venue cards on dish pages show a rounded thumbnail: venue photo of this dish → this venue's menu / delivery-listing image of this dish → the dish's generic photo (captioned "not from this venue") → location icon. Photos are stored on the dish–venue link with source, attribution, licence and last-checked date; never a venue photo of another dish.

## Hôm nay ăn gì? (What to eat today) — Vietnamese Food
Route `/what-to-eat/`, in Food navigation right after Discover ("What to eat" / mobile "Eat today"). Uses the Food catalogue, HCMC establishments and dish–venue links; no separate mode or database.
- **Quick controls (P0 fix, pastel sage card):** meal (defaults from HCMC time; each branch says whether it is open at the planned meal time today, e.g. 12:00 for lunch / office lunch, D114); occasion (everyday, office lunch, date night, family, special dining); budget presets (any, under 30k, under 50k, under 100k, 100–300k, 300k+, custom; per person or total for the group) — a branch is "within your budget" only when its own recorded dish price fits wholly; a range crossing the budget or no price reads "Confirm first: price" (D114); goals (balanced eating, weight management, high protein, budget friendly, vegetarian, quick meal — ranking only); dietary chips with saved Settings preferences marked "saved" and switchable for this meal only; primary action **Gợi ý món ăn / Find something to eat** (scrolls to results), Surprise me, Advanced filters, Reset (clears temporary changes, restores saved preferences). Dishes without a listed HCMC place are still suggested and say so; a place is required only for dine-in/takeaway/delivery, distance, open now or special dining. Zero results list the restricting filters with the count each removal would give — nothing is relaxed automatically. **Advanced filters** (shared FilterDrawer): known allergens, excluded ingredients, taste, protein, cooking method, meal size, more vegetables, max spice, distance from an HCMC area, open now, dine-in / takeaway / delivery / cook at home, atmosphere, skip recently eaten (3/7/14 days), not tried yet, saved only. Nothing is required.
- **Results:** up to 6 diverse dishes, each with "Why this dish" reasons, "Good to know" cautions (unconfirmed prices/hours, incomplete allergen data, unverified description), nearest real venue with distance. Actions: Save, Ate this (Passport), Not today, Find places (dish page HCMC block), details; Surprise me; Show alternatives; Reset.
- **Filter data honesty (D207):** "Exclude ingredients" accepts Vietnamese or English words (whole words). Takeaway, Delivery and Atmosphere are labelled "not enough data yet" while no place has that data. Chosen tastes, proteins, cooking styles, meal size and goals visibly lift matching dishes (ranking only).
- **Grouping (D202):** suggestions are shown as **Savoury dishes**, then **Sweets & snacks** (headings only when both are present), each group in ranking order.
- **Surprise me (top of Eat today, D201):** a swipeable deck of the savory dishes among the same matches as the suggestions (all chosen filters + saved preferences), each card naming the nearest matching places with distance from the chosen origin. Changing a filter deals a new deck; when nothing savory matches, the button is off and says to change a filter.
- **12 collections:** Cơm trưa văn phòng · Ăn ngon tiết kiệm · Ăn ngon, ăn cân bằng · Bữa ăn giàu protein · Cơm nhà · Hôm nay ăn chay · Hẹn hò tối nay · Đi ăn cùng bạn bè · Tự thưởng cho mình · Hôm nay ăn món lạ · Ăn khuya Sài Gòn · Món ăn nhẹ nhàng. **More ways to choose:** everyday, quick, family, business, premium, regional exploration. Each is a filter preset, so lists never go stale.
- **Special occasions** boost places with recorded atmosphere/occasion and sharing dishes for groups; where dining data is missing the card says so.
- **Personalisation:** Settings diet + max spice always applied; saved, tried dates and ratings shape ranking; guests can use everything.
- **Safety & honesty:** no calorie targets, no food-shaming; allergy filtering is best-effort and every page says to confirm with the venue; prices, hours, nutrition shown only when recorded.
- **Admin:** dish "Hôm nay ăn gì? attributes" and establishment "Dining attributes" (optional, need a source); Recommendations tab with completeness; importer columns (DATA_SOURCES.md); `npm run data:what-to-eat` → `docs/WHAT_TO_EAT_REPORT.md`.

## Navigation, themes and data counts (2026-11-28)
- **Mobile navigation:** Food — Explore · Eat today · Catalogue · Nearby · Passport; other modes — Explore · Catalogue · Nearby · Passport. Explore has a Map / Discover switch. Desktop navigation unchanged.
- **Themes:** each experience has a pastel theme (Food sage, Bars dusty lilac, Coffee milk-tea beige, Spa aqua, Shopping blush, Sport mint-cyan) with readable darker accents; Settings previews each mode in its own colours.
- **Hôm nay ăn gì?:** meal time ranks unless "Only <meal>" is on; results show dishes with HCMC places first, then suitable dishes without listed places; counts: eligible dishes, dishes with places, matching places (unique), dishes without places.
- **Live data counts:** catalogue shows "N of total dishes", a coverage line (dishes, provinces, regions, dishes with HCMC places, places) and "N HCMC places" on each dish card; **superseded by D70:** catalogue lines show discovery counts only (dishes/items · HCMC places); the per-experience summary and coverage fractions are in Admin → Overview / Data Quality & Coverage, which shows detailed coverage (links, priced, photographed).

## Partner Portal — phase 1 (D99)
Business owners manage the public page of an existing K's listing at `/partner`.
- **Join (Flow 1):** sign in; account email (and phone when switched on) verified once. Find the business; a K's-managed listing with no owner is taken over by **invitation** (ask K's; Admin verifies and sends a single-use link). A listing that already has an owner opens an **ownership review** (Flow 5).
- **Publish (Flows 2 and 4):** private draft → preview of changed fields → publish directly (no Admin approval). Required before publishing: address and opening hours; Sport classes also need a schedule and a booking or enquiry link. The public page shows the owner's update separately, with its own date and a "Contact verified" badge.
- **Admin:** spot-checks updates and can remove the latest update or hide the owner's overlay (reason shown to the owner); handles invitation requests, ownership transfers and disputes.
- **"My business isn't listed" (D117):** the owner describes the business and how to reach them; the form first shows similar listings ("Is it one of these?"). K's calls back, adds the listing with its own evidence (or links the existing one), and sends the owner's invitation — or declines with a reason. Accepting makes them a **Verified business**, which is all they need to manage the page; **K's Partner** is a separate, optional paid step.
- **Not yet (needs PO approval):** SMS and email providers, a self-serve draft listing before K's adds it, K's Partner (KYB + paid plan), photo and evidence uploads.
- **Request form (D100):** to ask for an invitation the owner gives their name and a phone K's can call (required), plus anything else they have: contact email, best time to call, MST, name on the licence, link to the shop's own page, a note. K's calls or emails back within 2 working days to verify, then sends the invitation link (manually until an email provider is approved). The link only works for the signed-in account's email. No ID or licence uploads.
- **Owner view (D101):** after accepting, the owner lands on their public page, which looks exactly as customers see it (view only). They edit from **Settings → Your business**: each branch has one private draft, edited in the page's own layout, with **Preview as customer** before **Publish**. If two managers edit the same branch, saving over a newer save asks first. There is no separate dashboard; notifications and requests are one row in the same Settings section.
- **Team (D102):** the owner can add managers: in the editor, Ownership → Team → type the manager's email → **Create invite link**, then send the link (shown once) by Zalo or email. The manager accepts while signed in with that email and can then edit and publish the branch, but cannot transfer ownership or change the team. The owner can cancel an invite or remove a manager at any time.
- **Menus by business type (D106–D108):** the editor uses the business's own words ("Thực đơn" for restaurants, "Dịch vụ & mẫu" for nail salons). **Restaurants** can link each dish to K's dish catalogue (the right regional variant) and add their own version (Tái, Chín); customers see "Xem món trong Danh mục". **Nail salons** list services in groups with duration and a price that can be fixed, "từ", a range or per nail, with add-ons under a main service, and say how to book (walk-in, phone, Zalo or a link). A nail page can be published once it has at least one service with a duration and one way to book. **Pilates studios (D184)** fill in studio facts (languages, equipment, who classes are for, amenities, what to bring — preset choices plus their own), up to 6 photos and links to their own videos, and add a trial class, classes and packages: format and class size, equipment, length, price, a weekly timetable picked on a calendar (or "by appointment"), and for packages the number of sessions and validity. Each trial and class needs a format and a time before publishing. **Test businesses (D187):** K's Admin can invite a tester to one of 8 labelled "[SAMPLE] … · K's test" businesses (one per page type) to try the editor end to end; customers never see them, and their page is a private preview. Customers see the trial highlighted at the top of "Classes & packages", each class with its photo and weekly times, and the studio facts plus videos & photos beside it.
- **Booking requests + pay at the studio (D189):** when a Pilates studio switches booking on for a class (Bookings tab → Booking settings: Request · I confirm, places per class, free cancellation, reply window, cutoff), customers tap a class time on the studio page, pick the date (next 2 weeks, places left shown), number of people, first time, a note and optionally share their phone, and send a request — signed in, nothing paid online, "pay at the studio · not guaranteed until confirmed". The studio confirms, suggests another time (next free times or any time) or declines, with an optional message; requests not answered in time expire. Customers follow everything in **My bookings** (Profile → My bookings): accept or turn down a suggested time, cancel, add to calendar, directions, booking code. After class the studio marks Attended (the customer gets the Passport stamp for the place) or No-show. Studios see the customer's display name and note, and the phone only when shared. K's takes no booking money. Sample studios can only be booked by K's test team. New requests show as a badge on the studio's Bookings tab; email / Zalo alerts need PO approval.
- **Customers book on K's (D198):** each Pilates trial / class has a "Customers book on K's" toggle (on for new rows). With weekly times it counts as the booking method, so the page publishes without an outside link, and publishing turns booking requests on for it (request mode, places = max people) unless the owner already set it on the Bookings tab. By-appointment classes and packages still need a booking link.
- **Auto-confirm + booking e-mails (D205):** a studio can turn on **"Tự xác nhận khi tiền về"**: it links its own bank account to its own SePay account and adds K's webhook with a per-studio key (shown once); a transfer with the exact amount and the booking code to the studio's payout account confirms the booking by itself ("Đã nhận tiền" stays). Studios and customers get booking e-mails (VI/EN, via Resend) once the PO sets it up; anyone can turn them off in Profile. Zalo later. Setup: `docs/PAYMENTS_NOTIFY.md`.
- **Prepaid bookings + first-visit offer (D199):** the owner adds the studio's own payout account (bank from the NAPAS list, account number, account name; owners only, never public) and can set a class to **Deposit** (₫ per person or % of the price) or **Pay in full** by VietQR; the payment window after confirming defaults to 30 min (PO confirmed, D204). A request for a paid class shows "The studio confirms first; then you transfer X by VietQR within 30 minutes". After the studio confirms, My bookings shows **Accepted · waiting for payment** with a VietQR code to the studio's own account (amount + booking code as transfer message), the same details with copy buttons, a countdown and **I've paid** (informs the studio only). The studio's **Waiting for payment** list has **Đã nhận tiền / Received** → Confirmed (paid). Unpaid in time → Expired and the place is released; a late transfer can still be marked Received while the class has room. **First-visit offer:** the owner picks a bookable class, an offer price below that class's published price (the "before" price is the published one, never typed), places per week and dates; the page shows it on top of "Classes & packages" (price, crossed-out published price, −%, places left this week, dates); always prepaid, 1 person, once per customer per studio, not for someone who already attended. K's never holds the money; automatic confirmation (payment webhook) needs PO approval.
- **Book now (D197):** a studio can set a class to **Book now** instead of Request. Each week-grid time then shows the real places left at its next date ("còn 2 chỗ", from the owner's places per class only). A class paid at the studio is **confirmed at once** and says "Pay at the studio · your place depends on availability when you arrive". A class with a deposit / full prepayment (or the first-visit offer) **holds the place for 15 minutes** (owner setting; default confirmed by the PO, D204) while the customer pays by VietQR; the studio's "Đã nhận tiền" confirms it; unpaid → expired and the place goes back.
- **Nail & beauty (D109):** open as a pilot next to Spa & wellness. Customers can browse a catalogue of 8 services (manicure, pedicure, gel polish, nail extensions, nail art, eyelash extensions, haircut, hair colouring), each with its source. There are no salons on the map yet; the page says so until real salons are researched or join through the Partner Portal.
- **Photos for every business type (D195):** in the editor the owner taps the banner → **Change photo / Đổi ảnh** (or Add cover photo) and manages up to 6 photos in a gallery (first = cover, move, use as cover, remove; JPG/PNG/WebP ≤ 5 MB). After Publish the page shows the cover as the banner and, when there is more than one, a small "Photos from the business" gallery (Pilates: in its Videos & photos panel). No photo → K's labelled default image.
- **Dispute evidence files (D206):** someone who says they own a listing that already has an owner can attach up to 6 files (photos or PDFs of a licence, tax registration…) to their review request while K's checks it; only they and K's Admin can open them.
- **Admin removes one photo (D206):** K's can take a single photo off a published page (and the draft) with a reason the owner sees, instead of removing the whole update.
- **Q&A (D191):** every business can add a "Hỏi đáp / Q&A" section: pick from suggested questions for its type (Pilates: beginners, what to bring, parking, English-speaking staff, cancelling, trial class…), answer them, reorder or remove them, and add up to 8 questions of its own. It is saved and published with the rest of the page. Customers see an accordion with the answered questions only, exactly as the business wrote them (suggested questions appear in the visitor's language). Customers cannot ask new questions yet (later).
- **Shopping (D110):** open as a pilot. Customers can browse 11 Vietnamese-made things to buy (áo dài, nón lá, lacquer painting, ceramics, Đông Hồ painting, coffee, lotus tea, fish sauce; D188: Vietnamese designer fashion — Vietnamese labels only, Vietnamese silk & áo dài fabric, Vietnamese chocolate), each with its source. Shops come from researched batches (SHOP-02, 15 so far) or join through the Partner Portal; items with no shop yet show the empty state.

## Promotion (D190, build-order step 4)
- Listing is always free; K's earns only from promotion. Businesses top up a **prepaid balance** (VietQR transfer to K's account; K's staff confirm) and spend it **per booking** (default) or **per tap**, or on a **weekly slot** (max 2 businesses per area per week by default).
- Customers see at most **one ad per 5 results**, always labelled **"Quảng cáo" / "Sponsored"**, first in Nearby and the experience category lists; the organic order never changes; "Why am I seeing this?" explains it and links to "Report this ad". Never on dishes / "Món nên ăn", Passport or reviews; samples never promoted; no personal targeting (area + experience only).
- Off until the PO sets prices and K's bank account in Admin → Promotion (everything NULL by default); until then the owner tab says "coming soon".
- **Map pins + "Gợi ý tuần này" (D203):** every ad in a list also stands on its map as a labelled "Quảng cáo / Sponsored" callout above the place (opening it counts a tap). This week's weekly-slot holders appear as one labelled block "Gợi ý tuần này / Suggested this week" after the 8th result (never first), without the place already in the top slot; ads in a list stay at most one per 4 organic results.
- **Campaign presets (D204):** instead of filling every field, the owner picks **Khách mới · Lên đầu Gần đây** (per booking, Nearby, own area + 2 km, the first-visit offer's class or the trial class), **Lớp thử · Danh sách Pilates** (per booking, category list, the trial class), **Tăng lượt xem** (per tap, Nearby + category list, whole venue), **Gợi ý tuần này** (buys the next open weekly place in the "Gợi ý tuần này" block, at K's weekly price) or **Tự chọn** (the full form). Each shows a one-line explanation, the pay model and the K's price; the estimate (charges per day under the daily maximum, charges the balance covers) uses only K's staff-set prices — a price not set yet shows "promotion opens soon". The daily maximum starts from a K's default (Admin); with none set the owner chooses it.
- **Packages on a K's-booking page (D204):** once a studio takes bookings on K's for at least one trial / class with weekly times, its packages need no outside link to publish; the page shows "Mua tại studio / Buy at the studio" on them (an owner's link is kept).
- **First-visit offer cap (D204):** at most **90 % off** the published price (PO); the owner's form says so and refuses more; staff can change the cap.
