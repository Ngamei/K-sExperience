"""D183 — turn the sourced dish research for Thailand / Malaysia into the app's catalogue format.

    python3 -I scripts/countries/build-dishes.py

Inputs : data/source/countries/<cc>-dishes.research.json (research agents, every item sourced)
         data/source/countries/<cc>-dishes-more-*.json (further batches; an id already present is skipped)
         data/countries/<cc>/{regions,provinces}.json (npm run data:geo-countries)
Output : data/source/countries/<cc>-catalogue.json (DishCatalogueSchema, the full researched catalogue). D189: the app's
         data/countries/<cc>/dishes.json is written by build-venues.py — only dishes with at least one sourced venue.

A dish the research calls "nationwide" is eaten across the country: it gets `nationwide: true`, every region in
`regionIds`, and sits by the capital on the map. When the research names a province/state, that is the primary origin.
"""
import glob, json, os, re, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TH_REGION = {"north": "th-north", "northeast": "th-northeast", "central": "th-central", "south": "th-south"}
CAPITAL = {"th": "th-bangkok", "my": "my-kuala-lumpur"}

def slug(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def photo_for(dish_id):
    """D185 — the PO's AI-generated images (same label as the Vietnamese set, D175), when the file exists."""
    if not os.path.exists(f"{ROOT}/public/images/dishes/{dish_id}.webp"):
        return []
    return [{"url": f"/images/dishes/{dish_id}.webp", "credit": "AI-generated illustration (OpenAI image generation) — not a real photo of this dish",
             "license": "Provided by K's Experience (AI-generated)"}]


def short_name(item, cc):
    # Title shown in the app: the common local name in Latin script.
    if cc == "my":
        return item["nameLocal"]
    return re.sub(r"\s*\(.*\)$", "", item["nameEn"]).strip()

def build(cc):
    regions = json.load(open(f"{ROOT}/data/countries/{cc}/regions.json"))["regions"]
    provinces = {p["id"]: p for p in json.load(open(f"{ROOT}/data/countries/{cc}/provinces.json"))["provinces"]}
    research = json.load(open(f"{ROOT}/data/source/countries/{cc}-dishes.research.json"))
    seen = {it["id"] for it in research}
    for extra in sorted(glob.glob(f"{ROOT}/data/source/countries/{cc}-dishes-more-*.json")):
        for it in json.load(open(extra)):
            if it["id"] in seen:
                print(f"  skip duplicate {it['id']} ({os.path.basename(extra)})")
                continue
            seen.add(it["id"])
            research.append(it)
    all_regions = [r["id"] for r in regions]
    dishes = []
    for it in research:
        where = it.get("province") if cc == "th" else it.get("state")
        nationwide = (it.get("region") == "nationwide") if cc == "th" else (it.get("state") == "nationwide")
        prov = None
        if where and where != "nationwide":
            prov = f"{cc}-{slug(where)}"
            if prov not in provinces:
                alias = {"th-phang-nga": "th-phang-nga", "th-ayutthaya": "th-phra-nakhon-si-ayutthaya", "th-lopburi": "th-lop-buri", "th-buriram": "th-buri-ram", "th-sisaket": "th-si-sa-ket",
                         "th-chonburi": "th-chon-buri", "th-prachinburi": "th-prachin-buri", "th-suphanburi": "th-suphan-buri", "th-kanchanaburi": "th-kanchanaburi", "th-korat": "th-nakhon-ratchasima",
                         "my-malacca": "my-melaka", "my-pulau-pinang": "my-penang"}.get(prov)
                if alias in provinces:
                    prov = alias
                else:
                    print(f"  {it['id']}: unknown province {where!r} — origin kept at region level")
                    prov = None
        if cc == "my" and (it.get("myRegion") or it.get("states")):
            # Sources name a region ("northern Peninsula") or several states, not one state.
            if it.get("states"):
                ps = [f"my-{slug(x)}" for x in it["states"]]
                origins = [{"provinceId": p, "regionId": provinces[p]["regionId"], "role": "primary" if i == 0 else "associated"} for i, p in enumerate(ps)]
            else:
                origins = [{"regionId": it["myRegion"], "role": "primary"}]
            region = origins[0]["regionId"]
            regions_of = sorted({o["regionId"] for o in origins})
        elif prov:
            region = provinces[prov]["regionId"]
            if cc == "th" and not nationwide and TH_REGION[it["region"]] != region:
                raise SystemExit(f"{it['id']}: {where} is not in {it['region']}")
            origins = [{"provinceId": prov, "regionId": region, "role": "primary"}]
        elif nationwide:
            region = provinces[CAPITAL[cc]]["regionId"]
            origins = [{"regionId": region, "role": "associated"}]
        elif cc == "th":
            region = TH_REGION[it["region"]]
            origins = [{"regionId": region, "role": "primary"}]
        else:  # Malaysia: unknown state → treated as nationwide (no claim about a region)
            nationwide = True
            region = provinces[CAPITAL[cc]]["regionId"]
            origins = [{"regionId": region, "role": "associated"}]
        name = short_name(it, cc)
        alt = [a for a in it.get("altNames", []) if a and a != name]
        for extra in (it.get("nameRomanized"), it.get("nameLocal") if cc == "th" else None):
            if extra and extra != name and extra not in alt:
                alt.append(extra)
        d = {
            "id": it["id"], "nameVi": name, "nameEn": it["nameEn"], "altNames": alt,
            "category": it["category"], "dishType": it["dishType"],
            "origins": origins, "regionIds": all_regions if nationwide else (regions_of if cc == "my" and (it.get("myRegion") or it.get("states")) else [region]),
            "ingredients": it.get("ingredients", []), "taste": it.get("taste", []),
            "dietary": it.get("dietary", []), "mealTimes": it.get("mealTimes", []),
            # English UI for these countries (D183): the Vietnamese text falls back to English.
            "description": {"en": it["description"]["en"], "vi": it["description"]["en"]},
            "photos": photo_for(it["id"]), "sources": it["sources"],
            "verification": {"status": "seed-unverified", "notes": f"D183 research: {it.get('originNote', '')}".strip()},
            "dataset": "seed", "prominence": it.get("prominence", 2),
            "country": cc,
        }
        if it.get("spiceLevel") is not None:
            d["spiceLevel"] = it["spiceLevel"]
        if cc == "th" and it.get("nameLocal"):
            d["nameScript"] = it["nameLocal"]
        if nationwide:
            d["nationwide"] = True
        if cc == "my" and it.get("halalCommon") is not None:
            d["halalCommon"] = it["halalCommon"]
        dishes.append(d)
    ids = [d["id"] for d in dishes]
    assert len(ids) == len(set(ids)), "duplicate ids"
    out = {"metadata": {"dataset": "seed", "label": f"SEED — {cc.upper()} dish research (D183), sourced, not yet reviewed", "generatedAt": "2026-12-02",
                        "sourceFile": f"data/source/countries/{cc}-dishes.research.json", "recordCount": len(dishes), "seedCount": len(dishes)},
           "dishes": dishes}
    # D189: the FULL researched catalogue goes to the source folder; scripts/countries/build-venues.py publishes to
    # data/countries/<cc>/dishes.json only the dishes that have at least one sourced venue (dish + venue + link together).
    with open(f"{ROOT}/data/source/countries/{cc}-catalogue.json", "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"✓ {cc}: {len(dishes)} dishes researched ({sum(1 for d in dishes if d.get('nationwide'))} nationwide) → data/source/countries/{cc}-catalogue.json; run build-venues.py {cc} to publish")

for cc in ("th", "my"):
    build(cc)
