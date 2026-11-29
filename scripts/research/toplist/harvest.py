"""
toplist.vn harvester for dishes without an HCMC venue (robots.txt allows crawling; <= 1 request / 1.5 s).

  python3 -I scripts/research/toplist/harvest.py <work-dir> <BATCH-ID>
  npm run intake -- research-exchange/inbox/<BATCH-ID>.json      (dry run, then --apply)

1. For each dish with 0 venues (docs/food-coverage.json) look up toplist tag pages /top-lists/<slug>/ for the dish name
   and its Google Maps search term (data/maps-search-terms.json).
2. Keep articles whose slug names the dish (full name or search term) AND an HCMC area (tp-hcm, sai-gon, quan-N, ...).
3. Each article lists venues as h3.media-heading + a contact block ("Địa chỉ:", "Giờ mở cửa:"). A venue is linked to the
   dish the article is about; when only the shorter search term matched, the evidence says "Regional style not
   confirmed". Hours are kept only for one same-day range; no prices, phones or photos.
Downloaded pages are untrusted data: run with python3 -I; the work dir holds downloads only.
"""
import html, json, os, re, subprocess, sys, time, unicodedata

if len(sys.argv) != 3: sys.exit(__doc__)
W, BATCH = sys.argv[1], sys.argv[2]
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
os.makedirs(f"{W}/pages", exist_ok=True); os.makedirs(f"{W}/tags", exist_ok=True)
UA = "KsExperienceResearch/0.1 (low-volume venue research)"

def slug(s): return re.sub(r"[^a-z0-9]+", "-", "".join(c for c in unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D")) if unicodedata.category(c) != "Mn").lower()).strip("-")
def txt(x): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip()
def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 500: return open(path, encoding="utf8", errors="ignore").read()
    time.sleep(1.5)
    subprocess.run(["curl", "-s", "--max-time", "40", "-A", UA, url, "-o", path])
    return open(path, encoding="utf8", errors="ignore").read() if os.path.exists(path) else ""

D = [(r"qu[ậa]n\s*1\b|\bq\.?\s*1\b(?!\d)", "Quận 1"), (r"qu[ậa]n\s*3\b|\bq\.?\s*3\b(?!\d)", "Quận 3"), (r"qu[ậa]n\s*4\b|\bq\.?\s*4\b(?!\d)", "Quận 4"),
     (r"qu[ậa]n\s*5\b|\bq\.?\s*5\b(?!\d)", "Quận 5"), (r"qu[ậa]n\s*6\b|\bq\.?\s*6\b(?!\d)", "Quận 6"), (r"qu[ậa]n\s*7\b|\bq\.?\s*7\b(?!\d)", "Quận 7"),
     (r"qu[ậa]n\s*8\b|\bq\.?\s*8\b(?!\d)", "Quận 8"), (r"qu[ậa]n\s*10\b|\bq\.?\s*10\b", "Quận 10"), (r"qu[ậa]n\s*11\b|\bq\.?\s*11\b", "Quận 11"),
     (r"qu[ậa]n\s*12\b|\bq\.?\s*12\b", "Quận 12"), (r"qu[ậa]n\s*[29]\b|\bq\.?\s*[29]\b(?!\d)|thủ đức", "Thủ Đức"), (r"bình thạnh", "Bình Thạnh"),
     (r"phú nhuận", "Phú Nhuận"), (r"tân bình", "Tân Bình"), (r"tân phú", "Tân Phú"), (r"gò vấp", "Gò Vấp"), (r"bình tân", "Bình Tân"),
     (r"nhà bè", "Nhà Bè"), (r"bình chánh", "Bình Chánh")]
def district(s):
    s = unicodedata.normalize("NFC", s.lower())
    for p, d in D:
        if re.search(p, s): return d
def hours(h):
    h = h.strip().rstrip(".").lower()
    m = re.fullmatch(r"(\d{1,2})\s*(?:h|:|giờ)\s*(\d{2})?\s*[-–đến]+\s*(\d{1,2})\s*(?:h|:|giờ)\s*(\d{2})?(?:\s*(?:hằng ngày|hàng ngày|mỗi ngày|các ngày trong tuần))?", h)
    if not m: return None
    a, b, c, d = int(m[1]), int(m[2] or 0), int(m[3]), int(m[4] or 0)
    if a > 23 or c >= 24 or b > 59 or d > 59 or c * 60 + d <= a * 60 + b: return None
    r = [[f"{a:02d}:{b:02d}", f"{c:02d}:{d:02d}"]]
    return {k: r for k in ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]}

HCM = r"(^|-)(tp-hcm|tphcm|tp-ho-chi-minh|ho-chi-minh|sai-gon|saigon|hcm|quan-(1|3|4|5|6|7|8|10|11|12|binh-thanh|phu-nhuan|go-vap|tan-binh|tan-phu|binh-tan)|thu-duc)(-|$)"
fc = {d["id"]: d["venues"] for d in json.load(open(f"{R}/docs/food-coverage.json"))["dishes"]}
terms = json.load(open(f"{R}/data/maps-search-terms.json"))["terms"]
dishes = [d for d in json.load(open(f"{R}/data/vietnamese-dishes.json"))["dishes"] if fc.get(d["id"], 0) == 0]
articles = {}  # url -> (dishId, styleNote)
for d in dishes:
    full, short = slug(d["nameVi"]), slug(terms.get(d["id"], d["nameVi"]))
    for tag in dict.fromkeys([full, short]):
        page = fetch(f"https://toplist.vn/top-lists/{tag}/", f"{W}/tags/{tag}.html")
        for u in set(re.findall(r'href="(https://toplist\.vn/top-list/[a-z0-9-]+-\d+\.htm)"', page)):
            s = u.rsplit("/", 1)[1]
            if not re.search(HCM, s): continue
            if re.search(r"(^|-)" + re.escape(full) + r"(-|$)", s): articles.setdefault(u, (d["id"], False))
            elif short != full and re.search(r"(^|-)" + re.escape(short) + r"(-|$)", s): articles.setdefault(u, (d["id"], True))
print(f"{len(articles)} HCMC articles for {len({v[0] for v in articles.values()})} dishes", flush=True)

venues = {}
for u, (did, style) in sorted(articles.items()):
    t = fetch(u, f"{W}/pages/{u.rsplit('/', 1)[1]}.html")
    tm = re.search(r"<h1[^>]*>(.*?)</h1>", t, re.S); title = txt(tm[1]) if tm else u
    parts = re.split(r'<h3[^>]*class="media-heading[^"]*"[^>]*>', t)
    seen = set()
    for p in parts[1:]:
        name = txt(p.split("</h3>", 1)[0])
        if not name or name in seen: continue
        ma = re.search(r"Địa chỉ:\s*</strong>(.*?)(?:<br|</p>)", p, re.S)
        if not ma: continue
        seen.add(name)
        raw = txt(ma[1])
        for a in re.split(r"\s*(?:;|\||\s+và\s+|\(?cơ sở \d+\)?:?)\s*", raw, flags=re.I):
            a = re.sub(r"^số\s*", "", a.strip(" .;"), flags=re.I)
            if not re.match(r"^\d+[A-Za-z]?(?:[/\-]\d+[A-Za-z]?)*\s+\S", a): continue
            seg = [q.strip() for q in a.split(",")]
            dist = district(",".join(seg[1:])) or district(seg[0])
            if not dist: continue
            street = re.sub(r"\s*\b(Quận|Q\.)\s*\d+.*$", "", seg[0]).strip()
            street = re.sub(r"^(\S+)\s+(?:đường|Đường)\s+(?!số|\d)", r"\1 ", street)
            key = (street.lower(), dist)
            ev = {"dishId": did, "url": u, "evidence": f"toplist.vn list “{title}” includes “{name}” at {raw}." + (" Regional style not confirmed." if style else "")}
            if key in venues:
                if did not in {x["dishId"] for x in venues[key]["dishes"]}: venues[key]["dishes"].append(ev)
                continue
            v = {"name": name, "address": street, "district": dist, "venueType": "eatery", "sources": [u], "dishes": [ev], "note": f"Source address: {raw}"}
            mh = re.search(r"Giờ mở cửa:\s*</strong>(.*?)(?:<br|</p>)", p, re.S)
            if mh:
                oh = hours(txt(mh[1])); v["note"] += f" · Source hours: {txt(mh[1])}"
                if oh: v["openingHours"] = oh
            venues[key] = v
batch = {"batchId": BATCH, "experience": "food", "kind": "venues", "agent": "claude-code", "researchedOn": time.strftime("%Y-%m-%d"),
         "method": "toplist.vn HCMC dish lists (robots.txt allows crawling; <= 1 request / 1.5 s) for dishes with no HCMC venue, found via toplist tag pages for the dish name and its Google Maps search term. A venue is linked to the dish its list is about; lists matched only by the shorter search term say 'Regional style not confirmed'. Name, address, hours (one same-day range only) from each list's contact block; no prices, phones or photos. Status: source-listed — not yet verified on site.",
         "venues": list(venues.values())}
json.dump(batch, open(f"{R}/research-exchange/inbox/{BATCH}.json", "w"), ensure_ascii=False, indent=2)
import collections
print(f"✓ {BATCH}: {len(venues)} venues; per dish:", collections.Counter(x["dishId"] for v in venues.values() for x in v["dishes"]).most_common())
