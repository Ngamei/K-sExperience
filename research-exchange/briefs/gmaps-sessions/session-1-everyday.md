# Google Maps venue research — session 1: New everyday dishes (41 dishes)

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

**Output:** one CSV named `ks-gmaps-session-1.csv` with these columns (same as the previous 24-dish research):
`dishId,dishNameVi,venueName,address,district,googleMapsUrl,rating,reviewCount,priceRange,phone,openingHours,website,businessStatus,serviceStyle,evidenceType,evidenceText,evidenceUrl,verificationStatus,dateChecked,notes`
- `businessStatus`: OPERATIONAL / CLOSED_TEMPORARILY / CLOSED_PERMANENTLY.
- `evidenceType`: business-name / maps-menu-highlight / maps-listing / customer-review. `verificationStatus`: source-listed / candidate / not-found (one `not-found` row per dish with no venue, with the search terms tried in `notes`).
- Put the Google Maps category (e.g. "Maps category: Pho restaurant") in `notes`.
- Rating, review count, phone, hours and website may be filled for selection, but **they are not imported** (Google terms, D79). Do not download photos, contact businesses or make bookings.

**Dishes:**
1. Cơm gà xối mỡ — id `com-ga-xoi-mo` — search: “Cơm gà xối mỡ, Hồ Chí Minh”
2. Bún riêu chay — id `bun-rieu-chay` — search: “Bún riêu chay, Hồ Chí Minh”
3. Gỏi cuốn — id `goi-cuon` — search: “Gỏi cuốn, Hồ Chí Minh”
4. Bún bò cuốn lá lốt — id `bun-bo-cuon-la-lot` — search: “Bún bò cuốn lá lốt, Hồ Chí Minh”
5. Nộm hoa chuối — id `nom-hoa-chuoi` — search: “Nộm hoa chuối, Hồ Chí Minh”
6. Xôi mặn — id `xoi-man` — search: “Xôi mặn, Hồ Chí Minh”
7. Đậu hũ sốt cà chua — id `dau-hu-sot-ca-chua` — search: “Đậu hũ sốt cà chua, Hồ Chí Minh”
8. Rau muống xào tỏi — id `rau-muong-xao-toi` — search: “Rau muống xào tỏi, Hồ Chí Minh”
9. Bánh mì trứng — id `banh-mi-trung` — search: “Bánh mì trứng, Hồ Chí Minh”
10. Phở chay — id `pho-chay` — search: “Phở chay, Hồ Chí Minh”
11. Bánh mì chay — id `banh-mi-chay` — search: “Bánh mì chay, Hồ Chí Minh”
12. Bò kho — id `bo-kho` — search: “Bò kho, Hồ Chí Minh”
13. Thịt kho trứng — id `thit-kho-trung` — search: “Thịt kho trứng, Hồ Chí Minh”
14. Xíu mại — id `xiu-mai` — search: “Xíu mại, Hồ Chí Minh”
15. Canh hoa thiên lý nấu cua đồng — id `canh-hoa-thien-ly-nau-cua-dong` — search: “Canh hoa thiên lý, Hồ Chí Minh”
16. Hoa thiên lý xào thịt bò — id `hoa-thien-ly-xao-thit-bo` — search: “Hoa thiên lý xào bò, Hồ Chí Minh”
17. Thịt kho măng khô — id `thit-kho-mang-kho` — search: “Thịt kho măng khô, Hồ Chí Minh”
18. Hủ tiếu hồ — id `hu-tieu-ho` — search: “Hủ tiếu hồ, Hồ Chí Minh”
19. Hủ tiếu bò kho — id `hu-tieu-bo-kho` — search: “Hủ tiếu bò kho, Hồ Chí Minh”
20. Phở chiên phồng — id `pho-chien-phong` — search: “Phở chiên phồng, Hồ Chí Minh”
21. Mướp xào lòng gà — id `muop-xao-long-ga` — search: “Mướp xào lòng gà, Hồ Chí Minh”
22. Bún bò Nam Bộ — id `bun-bo-nam-bo` — search: “Bún bò Nam Bộ, Hồ Chí Minh”
23. Miến gà — id `mien-ga` — search: “Miến gà, Hồ Chí Minh”
24. Miến lươn trộn — id `mien-luon-tron` — search: “Miến lươn trộn, Hồ Chí Minh”
25. Mì vằn thắn — id `mi-van-than` — search: “Mì vằn thắn, Hồ Chí Minh”
26. Bánh gối — id `banh-goi` — search: “Bánh gối, Hồ Chí Minh”
27. Cá cơm sữa rim đậu phộng — id `ca-com-sua-rim-dau-phong` — search: “Cá cơm rim, Hồ Chí Minh”
28. Canh chua đầu cá diêu hồng nấu đậu rồng — id `canh-chua-dau-ca-dieu-hong-nau-dau-rong` — search: “Canh chua đầu cá, Hồ Chí Minh”
29. Cá trích kho cà chua — id `ca-trich-kho-ca-chua` — search: “Cá trích kho cà chua, Hồ Chí Minh”
30. Canh rau sắn nấu cá — id `canh-rau-san-nau-ca` — search: “Canh rau sắn nấu cá, Hồ Chí Minh”
31. Chân gà trộn xì dầu — id `chan-ga-tron-xi-dau` — search: “Chân gà trộn xì dầu, Hồ Chí Minh”
32. Bò tái chanh — id `bo-tai-chanh` — search: “Bò tái chanh, Hồ Chí Minh”
33. Ốc om chuối đậu — id `oc-om-chuoi-dau` — search: “Ốc om chuối đậu, Hồ Chí Minh”
34. Tôm rang thịt ba chỉ — id `tom-rang-thit-ba-chi` — search: “Tôm rang thịt ba chỉ, Hồ Chí Minh”
35. Mực nhồi thịt sốt cà chua — id `muc-nhoi-thit-sot-ca-chua` — search: “Mực nhồi thịt, Hồ Chí Minh”
36. Ba chỉ rang cháy cạnh — id `ba-chi-rang-chay-canh` — search: “Ba chỉ rang cháy cạnh, Hồ Chí Minh”
37. Cá lóc kho tiêu — id `ca-loc-kho-tieu` — search: “Cá lóc kho tiêu, Hồ Chí Minh”
38. Cá chim sốt nấm linh chi — id `ca-chim-sot-nam-linh-chi` — search: “Cá chim sốt nấm linh chi, Hồ Chí Minh”
39. Canh bò nấu khế — id `canh-bo-nau-khe` — search: “Canh bò nấu khế, Hồ Chí Minh”
40. Nham trám — id `nham-tram` — search: “Nham trám, Hồ Chí Minh”
41. Gỏi cà đắng — id `goi-ca-dang` — search: “Gỏi cà đắng, Hồ Chí Minh”
