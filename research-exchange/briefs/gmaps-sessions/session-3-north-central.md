# Google Maps venue research — session 3: North-central (Bắc Trung Bộ) (11 dishes)

Paste everything below the line into a **Claude in Chrome** session (one session per file). When it finishes, send the CSV to Claude Code (attach it or save it to `research-exchange/incoming/`). Generated from `docs/food-coverage.json` on 2026-11-29.

---

You are the Google Maps venue research agent for K's Experience (https://k-s-experience.vercel.app/). Find real establishments **in Ho Chi Minh City** that serve each dish below. None of these dishes has an HCMC venue in our catalogue yet.

**Target:** up to 5 good venues per dish (up to 10 for very common dishes). Never invent a venue, link or address. "Not found" is a valid result.

**For each dish:**
1. Open `https://www.google.com/maps/search/?api=1&query=<search term below, URL-encoded>` (or the dish page on the K's Experience site → "Tìm trên Google Maps"). If results are thin, try one simpler or alternative Vietnamese name.
2. Keep a venue only if it is **open** (not "Permanently/Temporarily closed"), in HCMC, reasonably reviewed (as a guide ≥ 4.0 from ≥ 20 reviews), and **shows this exact dish**: in the business name, in the Maps *Menu* tab / menu highlights, or in the owner's description. A dish mentioned only in customer reviews = `candidate`, not `source-listed`.
3. Regional variants are different dishes: e.g. a generic "bún chả cá" shop is not "Bún chả cá Đà Nẵng" unless its name/menu says so. Note it in `notes` if unsure.
4. Open the venue → **Share → Copy link** (`https://maps.app.goo.gl/…`). One link per physical branch. Never a search URL.
5. Copy the address line **exactly** as shown, including the house number.

**Output:** one CSV named `ks-gmaps-session-3.csv` with these columns (same as the previous 24-dish research):
`dishId,dishNameVi,venueName,address,district,googleMapsUrl,rating,reviewCount,priceRange,phone,openingHours,website,businessStatus,serviceStyle,evidenceType,evidenceText,evidenceUrl,verificationStatus,dateChecked,notes`
- `businessStatus`: OPERATIONAL / CLOSED_TEMPORARILY / CLOSED_PERMANENTLY.
- `evidenceType`: business-name / maps-menu-highlight / maps-listing / customer-review. `verificationStatus`: source-listed / candidate / not-found (one `not-found` row per dish with no venue, with the search terms tried in `notes`).
- Put the Google Maps category (e.g. "Maps category: Pho restaurant") in `notes`.
- Rating, review count, phone, hours and website may be filled for selection, but **they are not imported** (Google terms, D79). Do not download photos, contact businesses or make bookings.

**Dishes:**
1. Nem chua Thanh Hóa — id `nem-chua-thanh-hoa` — search: “Nem chua, Hồ Chí Minh”
2. Bánh gai Tứ Trụ — id `banh-gai-tu-tru` — search: “Bánh gai, Hồ Chí Minh”
3. Cháo lươn Nghệ An — id `chao-luon-nghe-an` — search: “Cháo lươn, Hồ Chí Minh”
4. Bánh mướt Nghệ An — id `banh-muot-nghe-an` — search: “Bánh mướt, Hồ Chí Minh”
5. Ram Hà Tĩnh — id `ram-ha-tinh` — search: “Ram Hà Tĩnh, Hồ Chí Minh”
6. Cháo canh Quảng Bình — id `chao-canh-quang-binh` — search: “Cháo canh, Hồ Chí Minh”
7. Khoai deo — id `khoai-deo` — search: “Khoai deo, Hồ Chí Minh”
8. Cháo vạt giường — id `chao-vat-giuong` — search: “Cháo vạt giường, Hồ Chí Minh”
9. Chè hạt sen long nhãn — id `che-hat-sen-long-nhan` — search: “Chè hạt sen long nhãn, Hồ Chí Minh”
10. Mè xửng Huế — id `me-xung-hue` — search: “Mè xửng, Hồ Chí Minh”
11. Bánh canh Nam Phổ — id `banh-canh-nam-pho` — search: “Bánh canh Nam Phổ, Hồ Chí Minh”
