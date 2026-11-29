# Google Maps venue research — session 6: Mekong Delta (Tây Nam Bộ) (14 dishes)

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

**Output:** one CSV named `ks-gmaps-session-6.csv` with these columns (same as the previous 24-dish research):
`dishId,dishNameVi,venueName,address,district,googleMapsUrl,rating,reviewCount,priceRange,phone,openingHours,website,businessStatus,serviceStyle,evidenceType,evidenceText,evidenceUrl,verificationStatus,dateChecked,notes`
- `businessStatus`: OPERATIONAL / CLOSED_TEMPORARILY / CLOSED_PERMANENTLY.
- `evidenceType`: business-name / maps-menu-highlight / maps-listing / customer-review. `verificationStatus`: source-listed / candidate / not-found (one `not-found` row per dish with no venue, with the search terms tried in `notes`).
- Put the Google Maps category (e.g. "Maps category: Pho restaurant") in `notes`.
- Rating, review count, phone, hours and website may be filled for selection, but **they are not imported** (Google terms, D79). Do not download photos, contact businesses or make bookings.

**Dishes:**
1. Hủ tiếu Sa Đéc — id `hu-tieu-sa-dec` — search: “Hủ tiếu Sa Đéc, Hồ Chí Minh”
2. Cá kho tộ — id `ca-kho-to` — search: “Cá kho tộ, Hồ Chí Minh”
3. Cá lóc nướng trui — id `ca-loc-nuong-trui` — search: “Cá lóc nướng, Hồ Chí Minh”
4. Bánh tằm bì Bạc Liêu — id `banh-tam-bi-bac-lieu` — search: “Bánh tằm bì, Hồ Chí Minh”
5. Ba khía muối Rạch Gốc — id `ba-khia-muoi-rach-goc` — search: “Ba khía, Hồ Chí Minh”
6. Bún cá Châu Đốc — id `bun-ca-chau-doc` — search: “Bún cá Châu Đốc, Hồ Chí Minh”
7. Bánh bò thốt nốt — id `banh-bo-thot-not` — search: “Bánh bò thốt nốt, Hồ Chí Minh”
8. Bún kèn Phú Quốc — id `bun-ken-phu-quoc` — search: “Bún kèn, Hồ Chí Minh”
9. Gỏi cá trích Phú Quốc — id `goi-ca-trich-phu-quoc` — search: “Gỏi cá trích, Hồ Chí Minh”
10. Bánh tét Trà Cuôn — id `banh-tet-tra-cuon` — search: “Bánh tét Trà Cuôn, Hồ Chí Minh”
11. Bánh canh Bến Có — id `banh-canh-ben-co` — search: “Bánh canh Bến Có, Hồ Chí Minh”
12. Cá tai tượng chiên xù — id `ca-tai-tuong-chien-xu` — search: “Cá tai tượng chiên xù, Hồ Chí Minh”
13. Lạp xưởng Cần Đước — id `lap-xuong-can-duoc` — search: “Lạp xưởng Cần Đước, Hồ Chí Minh”
14. Bánh chuối nướng — id `banh-chuoi-nuong` — search: “Bánh chuối nướng, Hồ Chí Minh”
