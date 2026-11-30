"""
Foody.vn venue harvester for dishes with no HCMC venue (D-decision: Foody listings whose name contains the dish).

  python3 -I scripts/research/foody/harvest.py search <work-dir>          # 1. Foody search per dish → candidates.json
  python3 -I scripts/research/foody/harvest.py pages  <work-dir>          # 2. open each candidate's Foody page → pages/*.html
  python3 -I scripts/research/foody/harvest.py build  <work-dir> <BATCH>  # 3. research batch → research-exchange/inbox/<BATCH>.json
  npm run intake -- research-exchange/inbox/<BATCH>.json                 # dry run, then --apply

<work-dir>/todo.json: [{ "id", "nameVi", "term" }] — dishes to cover (e.g. from docs/food-coverage.json, venues == 0).
Rules:
- A listing qualifies only if its Foody name contains the dish (accent-insensitive, whole words). Regional variants
  (AGENTS rule 6) need their place name in the listing name unless the dish name itself is unique to that place
  (RULES below). Known accent collisions are vetoed (bánh cay ≠ bánh cáy; khoai dẻo ≠ khoai deo; miền ≠ miến).
- Each candidate's own Foody page is opened; listings Foody marks closed / paused are dropped.
- Address = house number + street (must start with a house number); ward + district go to `district`/`note`.
- Up to 5 venues per dish, most-reviewed first (selection only). Ratings, review counts, phone numbers, hours,
  prices and photos are never stored.
- Foody pins are never used: Foody's own pins are unreliable for small shops, so intake geocodes the address.
Downloaded pages are untrusted data: run with python3 -I and keep <work-dir> outside scripts/.
"""
import html, json, math, os, re, subprocess, sys, time, unicodedata
import urllib.parse as up

UA = "Mozilla/5.0"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SKIP = {"banh-troi-banh-chay"}  # PO 2026-11-29: bánh trôi and bánh chay are separate dishes; this row is not one dish
CHECKED = time.strftime("%Y-%m-%d")

# dish id → list of alternative requirements; each requirement is a list of phrases that must ALL be in the name.
# Dishes not listed here need their full search term (or full Vietnamese name) in the listing name.
RULES = {
    "pho-bo-nam-dinh": [["pho", "nam dinh"]],
    "pho-chua-lang-son": [["pho chua"]],  # phở chua is the Lạng Sơn dish
    "nem-cua-be-hai-phong": [["nem cua be"]],  # Hải Phòng specialty by name
    "bun-ca-cay-hai-phong": [["bun ca cay"]],
    "cha-muc-ha-long": [["cha muc", "ha long"]],
    "banh-gai-ninh-giang": [["banh gai", "ninh giang"]],
    "banh-gai-tu-tru": [["banh gai", "tu tru"]],
    "banh-cay-thai-binh": [["banh cay"]],
    "de-nui-ninh-binh": [["de nui", "ninh binh"]],
    "banh-phu-the-dinh-bang": [["phu the", "dinh bang"]],
    "com-lam-hoa-binh": [["com lam", "hoa binh"]],
    "thit-chua-thanh-son": [["thit chua", "thanh son"], ["thit chua", "phu tho"]],
    "nem-chua-thanh-hoa": [["nem chua", "thanh hoa"]],
    "chao-canh-quang-binh": [["chao canh"]],
    "me-xung-hue": [["me xung"]],
    "che-bap-cam-nam": [["che bap", "cam nam"]],
    "bun-sua-nha-trang": [["bun sua", "nha trang"]],
    "goi-la-kon-tum": [["goi la", "kon tum"]],
    "banh-trang-phoi-suong-trang-bang": [["banh trang phoi suong"]],
    "goi-ga-mang-cut-lai-thieu": [["goi ga mang cut"]],
    "hat-dieu-rang-muoi-binh-phuoc": [["hat dieu", "binh phuoc"]],
    "ba-khia-muoi-rach-goc": [["ba khia", "rach goc"]],
    "bun-ken-phu-quoc": [["bun ken", "phu quoc"]],  # bún kèn is also Khmer / Nam Vang style
    "keo-guong-quang-ngai": [["keo guong"]],
    "banh-it-la-gai-binh-dinh": [["banh it la gai", "binh dinh"]],
    "canh-chua-dau-ca-dieu-hong-nau-dau-rong": [["canh chua dau ca", "dieu hong"]],
    "canh-hoa-thien-ly-nau-cua-dong": [["thien ly", "cua dong"]],
    "hoa-thien-ly-xao-thit-bo": [["thien ly xao", "bo"]],
    "ca-com-sua-rim-dau-phong": [["ca com", "rim"]],
    "muc-nhoi-thit-sot-ca-chua": [["muc nhoi thit"]],
}
# accent-sensitive vetoes / requirements (checked on the lower-cased NFC name)
MUST = {"banh-cay-thai-binh": ["bánh cáy"], "mien-ga": ["miến gà"], "khoai-deo": ["khoai deo"], "banh-da-ke": ["đa kế"], "banh-mi-trung": ["mì trứng"]}
VETO = {"khoai-deo": ["dẻo"]}

# Claude Code review 2026-11-30 ("<dishId> <Foody name>" → reason): listings whose name matched but that are not this dish.
REVIEW = {
    **{f"khau-nhuc {n}": "Hoa (Hakka) khâu nhục rice/xôi shop, not the Lạng Sơn dish" for n in [
        "Cơm Nhà Bà Mũi - Cơm Khâu Nhục - Trần Văn Quang", "HẢI VÂN Quán - Súp & Cơm Khâu Nhục", "Xôi Khâu Nhục - Nguyễn Du",
        "Tày Ký - Khâu Nhục Cơm Gà", "A Nhì - Cơm Chiên & Mì Xào Khâu Nhục - Gò Dầu", "Xôi Khâu Nhục - 627 Điện Biên Phủ"]},
    **{f"chao-canh-quang-binh {n}": "Nghệ An cháo canh, not the Quảng Bình dish" for n in [
        "Bánh Canh Xương Tiểu Cường - Bánh Canh & Cháo Canh Xứ Nghệ - Ni Sư Huỳnh Liên", "Cháo Canh Hầm Nghệ An & Xôi Vinh - Gò Vấp"]},
    **{f"banh-trang-phoi-suong-trang-bang {n}": "bánh tráng phơi sương snack (trộn / mỡ hành / bơ), not the Trảng Bàng rolled dish" for n in [
        "Ăn Vặt Trinh Nguyễn - Bánh Tráng Phơi Sương, Cá Viên Chiên & Trà Sữa", "Bánh Tráng Tư Dung - Bánh Tráng Phơi Sương Muối Nhuyễn & Bánh Tráng Bơ",
        "Bánh Tráng Đào Đào - Bánh Tráng Phơi Sương Trộn Mỡ Hành Tóp Mỡ - Kênh 19/5", "Tiệm Trà Sữa & Bánh Tráng Phơi Sương - Mẹ Bun",
        "Khô Ngon, Bánh Tráng Phơi Sương & Ăn Vặt Sạch - Tuyền Minh CN2", "Ăn Vặt Sương Sương - Bánh Tráng Phơi Sương Mỡ Hành - Tỉnh Lộ 15",
        "8 Ghiền - Bánh Tráng Phơi Sương, Combo Bơ & Combo Me - Trần Hữu Trang", "Uyên Bánh Tráng Phơi Sương - Bánh Tráng Abi & Ăn Vặt - Đường 47",
        "Ghiền Ăn Vặt - Bánh Tráng Phơi Sương Trộn & Trái Cây Cắt Sẵn", "8 Ghiền - Bánh Tráng Phơi Sương Tây Ninh, Bánh Tráng Hành Phi Cuốn Bơ - Nguyễn Công Trứ",
        "Ăn Vặt & Bánh Tráng Phơi Sương Trộn - Cô Thanh - Đường Số 10"]},
    "hu-tieu-sa-dec Quán Chay - Hủ Tiếu Sa Đéc & Bún Riêu": "vegetarian version, not the Sa Đéc dish",
    "banh-chuoi-nuong Bếp Nhà Dì Út - Chè Bánh & Chuối Nướng - Nơ Trang Long": "chè chuối nướng, not bánh chuối nướng",
    "hu-tieu-ho Phở Hương Giang - Bún Bò, Bò Kho & Hủ Tiếu - Hồ Học Lãm": "'Hồ' is the street (Hồ Học Lãm), not hủ tiếu hồ",
    "hu-tieu-bo-kho Vinh Ký - Hủ Tiếu & Bò Kho": "sells hủ tiếu and bò kho; hủ tiếu bò kho not named",
    "ca-com-sua-rim-dau-phong Cá Cơm Rim Trang Của Chang - Nguyễn Công Hoan": "cá cơm rim, not cá cơm sữa rim đậu phộng",
    "nem-cho-huyen Nem Chợ Huyện Ôlala - Phước Lộc": "same address as Quán Nem Chợ Huyện - Đặc Sản Bình Định (100A Bạch Đằng)",
    "pho-chua-lang-son Phở Chua Lạng Sơn - Nguyễn Thiện Thuật": "already in the atlas as pho-chua-thanh-242-101-nguyen-thien-thuat (same address, already linked)",
    "banh-trang-cuon-thit-heo Bánh Tráng Cuốn Thịt Heo Hoàng Bèo - Tú Xương": "6C Tú Xương is listed in the atlas as Bún bò Huế Út Hưng; which business is there now is unclear",
}
# Foody listing name → existing establishment id (same house number + street, same business): the dish link is merged into it.
MERGE = {"Thăng Long - Bún Chả & Nem Cua Bể": "bun-cha-thang-long-52-duong-so-10"}


def norm(s: str) -> str:
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("đ", "d")) if unicodedata.category(c) != "Mn")
    return " " + re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", s)).strip() + " "


def has(name: str, phrase: str) -> bool:
    return norm(phrase) in norm(name)


def qualifies(d: dict, name: str) -> bool:
    low = unicodedata.normalize("NFC", name.lower())
    if any(v in low for v in VETO.get(d["id"], [])) or not all(m in low for m in MUST.get(d["id"], [low])):
        return False
    reqs = RULES.get(d["id"]) or [[d["term"]], [d["nameVi"]]]
    return any(all(has(name, p) for p in req) for req in reqs)


def get(url: str) -> str:
    time.sleep(1.6)
    return subprocess.run(["curl", "-s", "-L", "-A", UA, "--max-time", "30", url], capture_output=True, text=True).stdout


def json_data(page: str):
    i = page.find("var jsonData = ")
    return json.JSONDecoder().raw_decode(page[i + 15:])[0] if i >= 0 else None


def search(work: str):
    todo = [d for d in json.load(open(os.path.join(work, "todo.json"))) if d["id"] not in SKIP]
    out = {}
    for d in todo:
        rows = {}
        for q in dict.fromkeys([d["nameVi"], d["term"]]):
            data = json_data(get("https://www.foody.vn/ho-chi-minh/food/dia-diem?q=" + up.quote_plus(q))) or {}
            for r in data.get("searchItems") or []:
                url = r.get("DetailUrl") or ""
                if not url.startswith("/ho-chi-minh/") or url in rows:
                    continue
                rows[url] = {"name": html.unescape(r.get("Name") or ""), "url": "https://www.foody.vn" + url, "address": html.unescape(r.get("Address") or ""),
                             "district": r.get("District") or "", "status": r.get("Status"), "reviews": r.get("TotalReview") or 0,
                             "categories": [c.get("Name") for c in r.get("Categories") or []], "query": q}
        hits = [r for r in rows.values() if qualifies(d, r["name"])]
        out[d["id"]] = {"nameVi": d["nameVi"], "term": d["term"], "searched": len(rows), "hits": hits}
        print(f"{d['id']}: {len(rows)} results, {len(hits)} name matches", flush=True)
    json.dump(out, open(os.path.join(work, "candidates.json"), "w"), ensure_ascii=False, indent=1)


CLOSED = re.compile(r"đã đóng cửa|tạm đóng cửa|đóng cửa vĩnh viễn|ngừng hoạt động|ngừng kinh doanh|tạm ngưng|ngưng hoạt động|chuyển địa điểm", re.I)


def page_file(work: str, url: str) -> str:
    return os.path.join(work, "pages", re.sub(r"[^a-z0-9.-]", "_", url.rsplit("/", 1)[-1]) + ".html")


def pages(work: str):
    os.makedirs(os.path.join(work, "pages"), exist_ok=True)
    cand = json.load(open(os.path.join(work, "candidates.json")))
    urls = sorted({h["url"] for c in cand.values() for h in c["hits"]})
    for u in urls:
        f = page_file(work, u)
        if not os.path.exists(f) or os.path.getsize(f) < 5000:
            open(f, "w", encoding="utf-8").write(get(u))
    print(f"{len(urls)} pages in {work}/pages")


def page_facts(page: str) -> dict:
    m = lambda rx: (lambda x: html.unescape(re.sub(r"<[^>]+>", "", x[1])).strip() if x else "")(re.search(rx, page, re.S))
    name = m(r'itemprop="name"[^>]*style="width: 600px;"[^>]*>(.*?)<')
    street = m(r'itemprop="streetAddress">(.*?)</span>')
    locality = m(r'itemprop="addressLocality">(.*?)</span>')
    # closure markers in the listing's own text: title, name and the status area (not the generic opening-hours template)
    head = " ".join([name, m(r"<title>(.*?)</title>"), m(r'class="micro-status-label">(.*?)</div>')])
    status = re.findall(r'"RestaurantStatus":(\d+)', page)  # 2 on every open listing seen; anything else is treated as closed
    label = m(r'class="micro-status-label">(.*?)</div>')  # Foody's closed / paused stamp under the name
    return {"name": name, "street": street, "locality": locality,
            "closed": bool(CLOSED.search(head)) or bool(label) or not status or any(x != "2" for x in status)}


VENUE_TYPES = [(r"\bnhà hàng\b|\brestaurant\b", "restaurant"), (r"\bchè\b|\bcafe\b|\bcà phê\b|\bcoffee\b|\btrà sữa\b", "cafe-dessert"),
               (r"\bxe\b|\bgánh\b|vỉa hè|\bxe đẩy\b", "street-stall"), (r"\bchợ\b", "market-stall")]


def venue_type(name: str, categories: list) -> str:
    text = (name + " " + " ".join(categories)).lower()
    if any(c in ("Shop/Cửa hàng", "Shop Online", "Ăn vặt/vỉa hè") for c in categories):
        return "street-stall" if "Ăn vặt/vỉa hè" in categories else "market-stall"
    for rx, t in VENUE_TYPES:
        if re.search(rx, text):
            return t
    if "Nhà hàng" in categories:
        return "restaurant"
    if any(c in ("Café/Dessert", "Tiệm bánh") for c in categories):
        return "cafe-dessert"
    return "eatery"


# Former-district names the geocoder knows (scripts/geocode-venue-research.mjs DISTRICTS); others (Quận 2, 9, Củ Chi…) search all HCMC.
GEO_DISTRICTS = {"Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 6", "Quận 7", "Quận 8", "Quận 10", "Quận 11", "Quận 12", "Bình Thạnh", "Phú Nhuận",
                 "Tân Bình", "Tân Phú", "Gò Vấp", "Bình Tân", "Thủ Đức", "Nhà Bè", "Bình Chánh"}


def geo_district(locality: str):
    d = re.sub(r"^(Quận|Huyện|Tp\.|TP\.)\s+(?=\D)", "", locality.strip())
    return d if d in GEO_DISTRICTS else None


def km(a, b):
    return 6371 * 2 * math.asin(math.sqrt(math.sin(math.radians(b[1] - a[1]) / 2) ** 2 + math.cos(math.radians(a[1])) * math.cos(math.radians(b[1])) * math.sin(math.radians(b[0] - a[0]) / 2) ** 2))


def build(work: str, batch_id: str):
    cand = json.load(open(os.path.join(work, "candidates.json")))
    rejected = {**REVIEW, **(json.load(open(os.path.join(work, "reject.json"))) if os.path.exists(os.path.join(work, "reject.json")) else {})}
    existing = json.load(open(os.path.join(ROOT, "data/hcmc-restaurants.json")))["restaurants"]
    by_url, venues, dropped = {}, [], []
    for dish_id, c in cand.items():
        kept, brands, addresses = 0, {}, set()
        for h in sorted(c["hits"], key=lambda r: -r["reviews"]):
            if kept >= 5:
                break
            brand = norm(h["name"].split(" - ")[0])
            why = rejected.get(f"{dish_id} {h['name']}") or rejected.get(h["name"])
            if not why and "Shop Online" in h.get("categories", []):
                why = "online shop (no place to eat)"
            if not why and norm(h["address"].split(",")[0]) in addresses:
                why = "same address as a venue already kept for this dish"
            if not why and brands.get(brand, 0) >= 2:
                why = "third branch of the same brand for this dish (max 2)"
            if why:
                dropped.append({**h, "dishId": dish_id, "reason": why}); continue
            f = page_file(work, h["url"])
            facts = page_facts(open(f, encoding="utf-8").read()) if os.path.exists(f) else None
            if not facts or not facts["street"]:
                dropped.append({**h, "dishId": dish_id, "reason": "Foody page not readable"}); continue
            if facts["closed"] or h.get("status") not in (2, None):
                dropped.append({**h, "dishId": dish_id, "reason": f"Foody marks it closed/paused (status {h.get('status')})"}); continue
            parts = [p.strip() for p in facts["street"].split(",")]
            street = re.sub(r"^(Số|số)\s+", "", parts[0])
            if not re.match(r"^\d+[A-Za-z]?(?:[/-]\d+[A-Za-z]?)*\s+\S", street):
                dropped.append({**h, "dishId": dish_id, "reason": "no house number in the Foody address"}); continue
            ev = {"dishId": dish_id, "evidence": f"Foody.vn listing name “{facts['name'] or h['name']}” (open per its Foody page, checked {CHECKED}).", "url": h["url"]}
            if h["url"] in by_url:
                v = by_url[h["url"]]
                if dish_id not in {x["dishId"] for x in v["dishes"]}:
                    v["dishes"].append(ev)
                kept += 1; brands[brand] = brands.get(brand, 0) + 1; addresses.add(norm(h["address"].split(",")[0])); continue
            district = geo_district(facts["locality"] or h["district"])
            full = ", ".join([facts["street"], facts["locality"] or h["district"], "TP. HCM"])
            v = {**({"id": MERGE[h["name"]]} if h["name"] in MERGE else {}), "name": facts["name"] or h["name"], "address": street, **({"district": district} if district else {}), "venueType": venue_type(h["name"], h.get("categories", [])),
                 "sources": [h["url"]], "dishes": [ev], "note": f"Foody.vn address: {full}" + (f" · Foody category: {', '.join(h['categories'])}" if h.get("categories") else "")}
            by_url[h["url"]] = v; venues.append(v); kept += 1
            brands[brand] = brands.get(brand, 0) + 1; addresses.add(norm(h["address"].split(",")[0]))
    batch = {"batchId": batch_id, "experience": "food", "kind": "venues", "agent": "claude-code", "researchedOn": CHECKED,
             "method": "Foody.vn HCMC place search (<= 1 request / 1.6 s) for dishes with no HCMC venue, by the dish's Vietnamese name and its Google Maps search term. A listing is kept only when its Foody name contains the dish (accent-insensitive, whole words); regional dishes also need the place name unless the dish name is unique to that place (scripts/research/foody/harvest.py RULES). Each listing's own Foody page was opened and listings marked closed or paused were dropped. Up to 5 per dish, most-reviewed first (selection only). Name and address (house number + street; ward and district in the note) from the Foody page; pins by geocoding. No ratings, review counts, phones, hours, prices or photos. Status: source-listed — not yet verified on site. Reviewed by Claude Code (off-dish listings dropped, listed in the intake report).",
             "venues": venues}
    out = os.path.join(ROOT, "research-exchange/inbox", f"{batch_id}.json")
    json.dump(batch, open(out, "w"), ensure_ascii=False, indent=2)
    json.dump(dropped, open(os.path.join(work, "dropped.json"), "w"), ensure_ascii=False, indent=1)
    for v in venues:  # possible duplicates of existing venues: same house number + street (intake re-checks with pins)
        for e in existing:
            if "id" not in v and norm(v["address"]).replace(" duong ", " ") == norm(e["address"].split(",")[0]).replace(" duong ", " "):
                print(f"possible duplicate: {v['name']} | {v['address']}  <->  {e['id']} | {e['name']} | {e['address']}")
    covered = {x["dishId"] for v in venues for x in v["dishes"]}
    print(f"✓ {out}: {len(venues)} venues, {sum(len(v['dishes']) for v in venues)} dish links, {len(covered)} dishes covered · dropped {len(dropped)} (see {work}/dropped.json)")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("search", "pages", "build"):
        sys.exit(__doc__)
    cmd, work = sys.argv[1], sys.argv[2]
    if cmd == "build":
        if len(sys.argv) != 4 or not re.fullmatch(r"(CC|GPT|CX|PO)-[A-Z]+-\d{3}", sys.argv[3]):
            sys.exit("build needs a batch id like CC-FOODY-001")
        build(work, sys.argv[3])
    else:
        {"search": search, "pages": pages}[cmd](work)
