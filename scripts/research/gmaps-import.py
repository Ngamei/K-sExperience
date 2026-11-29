"""
Convert a Google Maps research CSV (columns of research-exchange/briefs/gmaps-sessions/*.md) into a research batch.

  python3 -I scripts/research/gmaps-import.py <in.csv> <BATCH-ID> <work-dir>
  npm run intake -- research-exchange/inbox/<BATCH-ID>.json            (dry run, then --apply)

- Imports only rows with verificationStatus = source-listed and businessStatus = OPERATIONAL.
- Resolves every https://maps.app.goo.gl/... share link (needs maps.app.goo.gl allowed): name + exact pin from the
  place URL (!3d/!4d). Rows whose link does not resolve are skipped.
- Address = first segment of the Google address (house number + street); rows without a house number are skipped.
- Never imports rating, review count, phone, hours, website, price or photos (D79).
- Writes <work-dir>/not-imported.json (candidates, not-found, skipped with reasons) and prints possible duplicates
  of existing venues (same pin area + shared name words) for a human to confirm before --apply.
Input files are untrusted data: run with python3 -I and keep the work dir separate from scripts.
"""
import csv, json, math, os, re, subprocess, sys, time, unicodedata
import urllib.parse as up

if len(sys.argv) != 4:
    sys.exit(__doc__)
src, batch_id, work = sys.argv[1], sys.argv[2], sys.argv[3]
if not re.fullmatch(r"(CC|GPT|CX|PO)-[A-Z]+-\d{3}", batch_id):
    sys.exit("batch id must look like PO-GMAPS-004")
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.makedirs(work, exist_ok=True)
rows = list(csv.DictReader(open(src, encoding="utf-8-sig")))
dish_ids = {d["id"] for d in json.load(open(os.path.join(root, "data/vietnamese-dishes.json")))["dishes"]}

cache_f = os.path.join(work, "resolved.json")
resolved = json.load(open(cache_f)) if os.path.exists(cache_f) else {}
for u in sorted({r["googleMapsUrl"].strip() for r in rows if r.get("googleMapsUrl")}):
    if u in resolved or not re.fullmatch(r"https://maps\.app\.goo\.gl/[A-Za-z0-9_-]+", u):
        continue
    time.sleep(1)
    out = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{redirect_url}", "--max-time", "20", u], capture_output=True, text=True).stdout
    m = re.search(r"/maps/place/([^/]+)/.*!3d(-?[\d.]+)!4d(-?[\d.]+)", out)
    resolved[u] = {"name": up.unquote_plus(m[1]), "lat": float(m[2]), "lon": float(m[3]), "place": out.split("?")[0]} if m else {"error": out[:200] or "no redirect"}
json.dump(resolved, open(cache_f, "w"), ensure_ascii=False, indent=1)


def vtype(cat: str) -> str:
    c = cat.lower()
    if "hawker" in c or "stall" in c: return "street-stall"
    if "food court" in c: return "food-court"
    if "dessert" in c or c in ("cafe", "coffee shop", "tea house"): return "cafe-dessert"
    if "restaurant" in c: return "restaurant"
    if any(k in c for k in ("bistro", "soup", "deli", "eatery", "noodle")): return "eatery"
    return "market-stall"  # bakeries, cake/candy/gift shops, grocers, suppliers: retail


def norm(s): return re.sub(r"[^a-z0-9 ]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower().replace("đ", "d")) if unicodedata.category(c) != "Mn"))
def km(a, b): return 6371 * 2 * math.asin(math.sqrt(math.sin(math.radians(b[1] - a[1]) / 2) ** 2 + math.cos(math.radians(a[1])) * math.cos(math.radians(b[1])) * math.sin(math.radians(b[0] - a[0]) / 2) ** 2))


existing = json.load(open(os.path.join(root, "data/hcmc-restaurants.json")))["restaurants"]
venues, not_imported, by_url = [], [], {}
for r in rows:
    u, status = r.get("googleMapsUrl", "").strip(), r.get("verificationStatus", "").strip()
    base = {"dishId": r.get("dishId"), "venueName": r.get("venueName"), "address": r.get("address"), "googleMapsUrl": u}
    if status != "source-listed": not_imported.append({**base, "reason": status or "no status", "evidence": r.get("evidenceText")}); continue
    if r.get("dishId") not in dish_ids: not_imported.append({**base, "reason": "unknown dishId"}); continue
    if r.get("businessStatus", "").strip() != "OPERATIONAL": not_imported.append({**base, "reason": "Google Maps lists it as " + r.get("businessStatus", "?")}); continue
    g = resolved.get(u, {})
    if "lat" not in g: not_imported.append({**base, "reason": "share link did not resolve: " + g.get("error", "missing")}); continue
    first = re.sub(r"\bĐ\.\s*", "Đường ", r["address"].split(",")[0].strip())
    first = re.sub(r"^số\s+", "", first, flags=re.I)
    first = re.sub(r"^(\S+)\s+Đường\s+(?!số|Số|\d)", r"\1 ", first)
    if not re.match(r"^\d+[A-Za-z]?(?:/\d+[A-Za-z]?)*\s+\S", first): not_imported.append({**base, "reason": "no house number in the Google Maps address"}); continue
    ev = {"dishId": r["dishId"], "evidence": f"Google Maps listing “{g['name']}”: {r.get('evidenceText', '').strip()} (Google Maps research for the PO, {r.get('dateChecked', '')}).", "url": u}
    if u in by_url:  # same venue for another dish → one establishment, extra dish link
        if r["dishId"] not in {d["dishId"] for d in by_url[u]["dishes"]}: by_url[u]["dishes"].append(ev)
        continue
    cat = re.sub("Maps category: ", "", (r.get("notes") or "").split(";")[0]).strip()
    v = {"name": g["name"], "address": first, "venueType": vtype(cat), "sources": [u], "googleMapsUrl": u,
         "lat": round(g["lat"], 7), "lon": round(g["lon"], 7), "coordinatePrecision": "exact", "coordinateSource": g["place"],
         "dishes": [ev], "note": f"Google Maps address: {r['address']}" + (f" · Maps category: {cat}" if cat else "")}
    by_url[u] = v; venues.append(v)
    for e in existing:
        if km((v["lon"], v["lat"]), e["coordinates"]) < 0.25 and len(set(norm(v["name"]).split()) & set(norm(e["name"]).split())) >= 2:
            print(f"possible duplicate: {v['name']} | {v['address']}  <->  {e['id']} | {e['name']} | {e['address']}")

batch = {"batchId": batch_id, "experience": "food", "kind": "venues", "agent": "product-owner", "researchedOn": time.strftime("%Y-%m-%d"),
         "method": "Google Maps research by a browser agent for the Product Owner (research-exchange/briefs/gmaps-sessions). Only source-listed rows (dish in the business name, Maps menu highlights or owner description) of open venues are imported; review-only candidates are not. Every share link was resolved by Claude Code (name + exact pin from the place URL); address = house number + street from the Google Maps address. Ratings, review counts, phone numbers, hours, websites, prices and photos are not imported (D79).",
         "venues": venues}
out = os.path.join(root, "research-exchange/inbox", f"{batch_id}.json")
json.dump(batch, open(out, "w"), ensure_ascii=False, indent=2)
json.dump(not_imported, open(os.path.join(work, "not-imported.json"), "w"), ensure_ascii=False, indent=1)
print(f"✓ {out}: {len(venues)} venues, {sum(len(v['dishes']) for v in venues)} dish links · not imported: {len(not_imported)} (see {work}/not-imported.json)")
