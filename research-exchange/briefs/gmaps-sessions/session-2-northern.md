# Google Maps venue research — session 2: Northern Vietnam (Miền Bắc) (31 dishes)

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

**Output:** one CSV named `ks-gmaps-session-2.csv` with these columns (same as the previous 24-dish research):
`dishId,dishNameVi,venueName,address,district,googleMapsUrl,rating,reviewCount,priceRange,phone,openingHours,website,businessStatus,serviceStyle,evidenceType,evidenceText,evidenceUrl,verificationStatus,dateChecked,notes`
- `businessStatus`: OPERATIONAL / CLOSED_TEMPORARILY / CLOSED_PERMANENTLY.
- `evidenceType`: business-name / maps-menu-highlight / maps-listing / customer-review. `verificationStatus`: source-listed / candidate / not-found (one `not-found` row per dish with no venue, with the search terms tried in `notes`).
- Put the Google Maps category (e.g. "Maps category: Pho restaurant") in `notes`.
- Rating, review count, phone, hours and website may be filled for selection, but **they are not imported** (Google terms, D79). Do not download photos, contact businesses or make bookings.

**Dishes:**
1. Phở bò Nam Định — id `pho-bo-nam-dinh` — search: “Phở Nam Định, Hồ Chí Minh”
2. Phở chua Lạng Sơn — id `pho-chua-lang-son` — search: “Phở chua, Hồ Chí Minh”
3. Cốm làng Vòng — id `com-lang-vong` — search: “Cốm làng Vòng, Hồ Chí Minh”
4. Bánh chay — id `banh-troi-banh-chay` — search: “Bánh chay, Hồ Chí Minh”
5. Nem cua bể Hải Phòng — id `nem-cua-be-hai-phong` — search: “Nem cua bể, Hồ Chí Minh”
6. Bún cá cay Hải Phòng — id `bun-ca-cay-hai-phong` — search: “Bún cá cay, Hồ Chí Minh”
7. Chả mực Hạ Long — id `cha-muc-ha-long` — search: “Chả mực, Hồ Chí Minh”
8. Bánh gai Ninh Giang — id `banh-gai-ninh-giang` — search: “Bánh gai, Hồ Chí Minh”
9. Bánh cáy Thái Bình — id `banh-cay-thai-binh` — search: “Bánh cáy, Hồ Chí Minh”
10. Canh cá Quỳnh Côi — id `canh-ca-quynh-coi` — search: “Canh cá Quỳnh Côi, Hồ Chí Minh”
11. Cá kho làng Vũ Đại — id `ca-kho-lang-vu-dai` — search: “Cá kho làng Vũ Đại, Hồ Chí Minh”
12. Nem nắm Giao Thủy — id `nem-nam-giao-thuy` — search: “Nem nắm Giao Thủy, Hồ Chí Minh”
13. Cơm cháy Ninh Bình — id `com-chay-ninh-binh` — search: “Cơm cháy Ninh Bình, Hồ Chí Minh”
14. Dê núi Ninh Bình — id `de-nui-ninh-binh` — search: “Dê núi, Hồ Chí Minh”
15. Bánh phu thê Đình Bảng — id `banh-phu-the-dinh-bang` — search: “Bánh phu thê, Hồ Chí Minh”
16. Gà Đông Tảo — id `ga-dong-tao` — search: “Gà Đông Tảo, Hồ Chí Minh”
17. Thắng cố — id `thang-co` — search: “Thắng cố, Hồ Chí Minh”
18. Cháo ấu tẩu — id `chao-au-tau` — search: “Cháo ấu tẩu, Hồ Chí Minh”
19. Bánh cuốn Cao Bằng — id `banh-cuon-cao-bang` — search: “Bánh cuốn Cao Bằng, Hồ Chí Minh”
20. Vịt quay Lạng Sơn — id `vit-quay-lang-son` — search: “Vịt quay Lạng Sơn, Hồ Chí Minh”
21. Khâu nhục — id `khau-nhuc` — search: “Khâu nhục, Hồ Chí Minh”
22. Xôi ngũ sắc — id `xoi-ngu-sac` — search: “Xôi ngũ sắc, Hồ Chí Minh”
23. Bánh coóc mò — id `banh-cooc-mo` — search: “Bánh coóc mò, Hồ Chí Minh”
24. Pa pỉnh tộp — id `pa-pinh-top` — search: “Pa pỉnh tộp, Hồ Chí Minh”
25. Nậm pịa — id `nam-pia` — search: “Nậm pịa, Hồ Chí Minh”
26. Xôi Tú Lệ — id `xoi-tu-le` — search: “Xôi Tú Lệ, Hồ Chí Minh”
27. Cơm lam Hòa Bình — id `com-lam-hoa-binh` — search: “Cơm lam, Hồ Chí Minh”
28. Thịt chua Thanh Sơn — id `thit-chua-thanh-son` — search: “Thịt chua, Hồ Chí Minh”
29. Bánh đa Kế — id `banh-da-ke` — search: “Bánh đa Kế, Hồ Chí Minh”
30. Cá thính Lập Thạch — id `ca-thinh-lap-thach` — search: “Cá thính Lập Thạch, Hồ Chí Minh”
31. Bánh trôi — id `banh-troi` — search: “Bánh trôi, Hồ Chí Minh”
