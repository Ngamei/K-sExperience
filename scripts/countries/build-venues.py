"""D179 — turn sourced venue research for Bangkok / Kuala Lumpur into the app's venue + link files.

    python3 -I scripts/countries/build-venues.py th   # Bangkok   (data/source/countries/bkk-venues.research.json)
    python3 -I scripts/countries/build-venues.py my   # Kuala Lumpur (data/source/countries/kl-venues.research.json)

Pins come from OpenStreetMap Nominatim (cached in data/source/countries/<cc>-geocoded.json; at most 1 request a second):
the venue's own name + address first ("exact" when OSM has the place itself), then the street address ("building"
for a house number, "street" for only the road). A pin outside the city's administrative boundary
(data/countries/<cc>/city-boundary.geojson) is rejected, as is a venue with no pin. Nothing is invented: every venue and
every dish link keeps its research source; Google Maps links are plain searches (name + address).
Writes data/countries/<cc>/{restaurants,mapping}.json and research-exchange/reports/CC-<CITY>-001.md.
"""
import json, math, os, re, sys, time, unicodedata, urllib.parse, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CC = sys.argv[1]
CITY = {"th": ("bkk", "Bangkok", "th"), "my": ("kl", "Kuala Lumpur", "my")}[CC]
TODAY = "2026-12-02"
VENUE_TYPES = {"street-stall", "eatery", "restaurant", "market-stall", "cafe-dessert", "food-court", "bar"}

research = json.load(open(f"{ROOT}/data/source/countries/{CITY[0]}-venues.research.json"))
dishes = {d["id"] for d in json.load(open(f"{ROOT}/data/countries/{CC}/dishes.json"))["dishes"]}
boundary = json.load(open(f"{ROOT}/data/countries/{CC}/city-boundary.geojson"))["features"][0]["geometry"]
cache_file = f"{ROOT}/data/source/countries/{CC}-geocoded.json"
cache = json.load(open(cache_file)) if os.path.exists(cache_file) else {}


def polys(g):
    return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]


def in_ring(x, y, r):
    inside = False
    j = len(r) - 1
    for i in range(len(r)):
        xi, yi = r[i][:2]
        xj, yj = r[j][:2]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def in_city(pt):
    return any(in_ring(pt[0], pt[1], p[0]) and not any(in_ring(pt[0], pt[1], h) for h in p[1:]) for p in polys(boundary))


last = [0.0]


def nominatim(q):
    if q in cache:
        return cache[q]
    for k in range(3):
        wait = 1.2 - (time.time() - last[0])
        if wait > 0:
            time.sleep(wait)
        last[0] = time.time()
        try:
            u = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode({"q": q, "format": "json", "limit": 3, "countrycodes": CITY[2], "addressdetails": 1})
            res = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "ks-experience-research/1.0"}), timeout=20))
            cache[q] = [{"lon": float(r["lon"]), "lat": float(r["lat"]), "class": r.get("class"), "type": r.get("type"), "addresstype": r.get("addresstype"), "name": r.get("name"), "osm": f"https://www.openstreetmap.org/{r['osm_type']}/{r['osm_id']}"} for r in res]
            json.dump(cache, open(cache_file, "w"), ensure_ascii=False, indent=0)
            return cache[q]
        except Exception as e:  # rate limit / network: back off
            print("  retry", q[:60], e, file=sys.stderr)
            time.sleep(4 * (k + 1))
    return []


def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if unicodedata.category(c) != "Mn").lower()).strip()


def name_match(a, b):
    a, b = set(norm(a).split()) - {"restaurant", "restoran", "kedai", "makan", "the", "shop", "cafe"}, set(norm(b).split())
    return bool(a) and len(a & b) >= max(1, min(2, len(a)))


def address_pin(addr):
    short = re.sub(r",?\s*\b\d{5}\b", "", addr)
    short = re.sub(r",\s*(Wilayah Persekutuan|Federal Territory of)?\s*(Kuala Lumpur|Bangkok)\b.*$", "", short, flags=re.I).strip(" ,")
    variants = [f"{short}, {CITY[1]}"]
    if re.match(r"^(no\.?\s*)?[\w/-]*\d", short, re.I):
        variants.append(re.sub(r"^(no\.?\s*)?[\w/-]*\d[\w/-]*,?\s*", "", short, flags=re.I) + f", {CITY[1]}")
    # The street on its own ("Jalan Pudu", "Charoen Krung Road") — approximate. A bare "Soi 7" is ambiguous: skipped.
    for part in re.split(r",|\(|\)", short):
        m = re.search(r"\b(Jalan|Lorong|Persiaran|Lebuh|Changkat|Thanon|Soi|Trok)\b[\w .'/-]*|[\w .'-]*\b(Road|Rd|Street|St)\b", part.strip(), re.I)
        if m:
            street = re.sub(r"^\d+[\w/-]*\s+", "", m.group(0).strip())
            if not re.fullmatch(r"(Soi|Lorong|Jalan)\s*\d+[A-Z]?", street, re.I):
                variants.append(f"{street}, {CITY[1]}")
            break
    for q in dict.fromkeys(variants):
        for r in nominatim(q):
            pt = [r["lon"], r["lat"]]
            if not in_city(pt):
                continue
            exactish = r["addresstype"] in ("building", "house", "amenity", "shop") or r["class"] in ("building", "amenity", "shop") or r["type"] == "house"
            return pt, ("building" if exactish and q == variants[0] else "street"), r["osm"]
    return None, None, None


def km(a, b):
    return math.dist(a, b) * 111


def pin(v):
    addr = re.sub(r"\s+", " ", v["address"]).strip()
    apt, aprec, aosm = address_pin(addr)
    # The venue itself in OpenStreetMap (exact) — only when it is this branch: within 1 km of its address. Chains have
    # several branches with the same name, so a name match far from the address is never used.
    for r in nominatim(f"{v['name']}, {CITY[1]}") + (nominatim(f"{v['nameLocal']}, {CITY[1]}") if v.get("nameLocal") else []):
        named = r["class"] in ("amenity", "shop", "tourism", "leisure") and name_match(v["name"], r.get("name") or "") or (v.get("nameLocal") and r.get("name") == v.get("nameLocal"))
        pt = [r["lon"], r["lat"]]
        if named and in_city(pt) and apt and km(pt, apt) <= 1.0:
            return pt, "exact", r["osm"]
    return apt, aprec, aosm


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", norm(s)).strip("-")[:60]


restaurants, links, rejected, seen = [], [], [], set()
for v in research["venues"]:
    offers = [o for o in v.get("offerings", []) if o["item"] in dishes]
    if not offers:
        rejected.append((v["name"], "no catalogue dish"))
        continue
    pt, prec, osm = pin(v)
    if not pt:
        rejected.append((v["name"], f"no pin inside {CITY[1]} for “{v['address']}”"))
        continue
    rid = f"{CITY[0]}-{slug(v['name'])}"
    while rid in seen:
        rid += "-2"
    seen.add(rid)
    area = v.get("district") or v.get("area") or CITY[1]
    src = [{"title": urllib.parse.urlparse(u).netloc.replace("www.", ""), "url": u, "accessed": TODAY} for u in dict.fromkeys(v["sources"] + [o["url"] for o in offers if o.get("url")])]
    src.append({"title": "OpenStreetMap / Nominatim (coordinates)", "url": osm or "https://www.openstreetmap.org/", "accessed": TODAY})
    halal = {"certified": "Halal-certified (per source)", "muslim-owned": "Muslim-owned (per source)", "pork-free": "Pork-free (per source)", "non-halal": "Not halal (per source)"}.get(v.get("halal") or "")
    r = {
        "id": rid, "name": v["name"], "isSample": False, "address": v["address"], "neighbourhood": area,
        "coordinates": [round(pt[0], 7), round(pt[1], 7)], "coordinatePrecision": prec,
        "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(f"{v['name']}, {v['address']}"),
        "deliveryLinks": [], "sources": src, "lastVerified": TODAY,
        "venueType": v["venueType"] if v.get("venueType") in VENUE_TYPES else "eatery",
    }
    hl = [h for h in v.get("highlights", []) if h] + ([halal] if halal else [])
    if hl:
        r["highlights"] = hl
    if v.get("priceRange") in ("$", "$$", "$$$", "$$$$"):
        r["priceRange"] = v["priceRange"]
    restaurants.append(r)
    for o in offers:
        links.append({"dishId": o["item"], "restaurantId": rid, "status": "source-listed", "isSample": False,
                      "menuEvidence": {"type": "published-source", "note": o["evidence"], **({"url": o["url"]} if o.get("url") else {})}, "lastVerified": TODAY})

json.dump({"metadata": {"note": f"D179 — real {CITY[1]} venues from research batch {research['batchId']} (sourced; pins from OpenStreetMap).", "coverage": f"{CITY[1]} (administrative area). Real, sourced venues only."}, "restaurants": restaurants},
          open(f"{ROOT}/data/countries/{CC}/restaurants.json", "w"), ensure_ascii=False, indent=2)
json.dump({"metadata": {"note": f"D179 — dish ↔ venue links for {CITY[1]} (batch {research['batchId']})."}, "links": links},
          open(f"{ROOT}/data/countries/{CC}/mapping.json", "w"), ensure_ascii=False, indent=2)
covered = {l["dishId"] for l in links}
os.makedirs(f"{ROOT}/research-exchange/reports", exist_ok=True)
with open(f"{ROOT}/research-exchange/reports/{research['batchId']}.md", "w") as f:
    f.write(f"# {research['batchId']} — {CITY[1]} venues (D179)\n\n")
    f.write(f"- Researched: {research['researchedOn']} · venues in batch: {len(research['venues'])}\n")
    f.write(f"- Accepted: **{len(restaurants)}** venues, **{len(links)}** dish links; pins: " + ", ".join(f"{k} {sum(1 for r in restaurants if r['coordinatePrecision'] == k)}" for k in ("exact", "building", "street")) + "\n")
    f.write(f"- Dishes with at least one venue: {len(covered)}/{len(dishes)}\n- Without a venue: {', '.join(sorted(dishes - covered)) or '—'}\n\n## Rejected\n\n")
    f.writelines(f"- {n}: {why}\n" for n, why in rejected)
print(f"✓ {CITY[1]}: {len(restaurants)} venues, {len(links)} links, {len(covered)}/{len(dishes)} dishes; rejected {len(rejected)}")
for n, why in rejected:
    print("  ✗", n, "—", why)
