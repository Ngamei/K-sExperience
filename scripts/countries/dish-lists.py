"""D179 — readable dish lists per country, for the PO: dish-lists/<country>.md and .csv.

    python3 -I scripts/countries/dish-lists.py

Reads data/countries/<cc>/{dishes,regions,provinces,mapping}.json and data/vietnamese-dishes.json.
"""
import csv, json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = f"{ROOT}/dish-lists"
os.makedirs(OUT, exist_ok=True)
CAT = {"savory": "Savory", "sweet": "Sweet", "snack": "Snack", "drink": "Drinks"}
COUNTRIES = [("th", "Thailand", "Bangkok"), ("my", "Malaysia", "Kuala Lumpur")]

index = ["# Dish lists\n", "Generated from the app's data (`python3 -I scripts/countries/dish-lists.py`). Every dish is sourced; the sources are in the app on each dish page and in the CSV.\n"]
for cc, country, city in COUNTRIES:
    dishes = json.load(open(f"{ROOT}/data/countries/{cc}/dishes.json"))["dishes"]
    regions = {r["id"]: r["nameEn"] for r in json.load(open(f"{ROOT}/data/countries/{cc}/regions.json"))["regions"]}
    provinces = {p["id"]: p["nameEn"] for p in json.load(open(f"{ROOT}/data/countries/{cc}/provinces.json"))["provinces"]}
    links = json.load(open(f"{ROOT}/data/countries/{cc}/mapping.json"))["links"]
    places = {}
    for l in links:
        places.setdefault(l["dishId"], set()).add(l["restaurantId"])

    def origin(d):
        if d.get("nationwide"):
            p = next((o.get("provinceId") for o in d["origins"] if o.get("provinceId")), None)
            return f"Nationwide{' (esp. ' + provinces[p] + ')' if p else ''}"
        o = d["origins"][0]
        return f"{provinces[o['provinceId']]} · {regions[o['regionId']]}" if o.get("provinceId") else regions[o["regionId"]]

    rows = sorted(dishes, key=lambda d: (list(CAT).index(d["category"]), d["nameVi"].lower()))
    with open(f"{OUT}/{country.lower()}.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["#", "id", "name", "local script", "english", "category", "type", "origin", "halal", f"{city} places", "sources"])
        for i, d in enumerate(rows, 1):
            halal = "" if d.get("halalCommon") is None else ("usually halal" if d["halalCommon"] else "traditionally pork")
            w.writerow([i, d["id"], d["nameVi"], d.get("nameScript", ""), d["nameEn"], CAT[d["category"]], d["dishType"], origin(d), halal, len(places.get(d["id"], ())), " | ".join(s["url"] for s in d["sources"] if s.get("url"))])
    md = [f"# {country} — {len(dishes)} dishes & drinks\n",
          f"{sum(1 for d in dishes if d['id'] in places)} of them have at least one sourced place in {city}. Columns: name · English · type · origin{' · halal' if cc == 'my' else ''} · places in {city}.\n"]
    for cat, label in CAT.items():
        group = [d for d in rows if d["category"] == cat]
        if not group:
            continue
        md.append(f"\n## {label} ({len(group)})\n\n| # | Name | English | Type | Origin |{' Halal |' if cc == 'my' else ''} {city} places |\n|---|---|---|---|---|{'---|' if cc == 'my' else ''}---|")
        for i, d in enumerate(group, 1):
            name = d["nameVi"] + (f" ({d['nameScript']})" if d.get("nameScript") else "")
            halal = (" " + ("" if d.get("halalCommon") is None else ("usually halal" if d["halalCommon"] else "pork")) + " |") if cc == "my" else ""
            md.append(f"| {i} | {name} | {d['nameEn']} | {d['dishType']} | {origin(d)} |{halal} {len(places.get(d['id'], ())) or '—'} |")
    open(f"{OUT}/{country.lower()}.md", "w").write("\n".join(md) + "\n")
    index.append(f"- [{country}]({country.lower()}.md) — {len(dishes)} dishes & drinks ([CSV]({country.lower()}.csv))")
    print(f"✓ {country}: {len(dishes)}")
open(f"{OUT}/README.md", "w").write("\n".join(index) + "\n")
