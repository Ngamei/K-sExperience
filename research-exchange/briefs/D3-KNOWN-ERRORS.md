# D3 — fix three known data errors (Sprint 5, QA KEX-05 / KEX-06)

**For:** research (ChatGPT / PO). **Applied by:** Claude Code through the Sport source batch (`data/source/experiences/sport/`) and `npm run data:research` — module venues cannot go through `intake --apply` yet (S4-ENR-02).
**Rule:** never guess. A field you cannot confirm from a source stays blank and is listed in *Not found*.

## What is wrong today (`data/experiences/sport.json`, checked 2026-11-30)

| Id | Name | Recorded now | Problem |
| --- | --- | --- | --- |
| `ufitu-pilates-thao-dien-3-38-quoc-huong` | UFiTU Pilates+ (Thảo Điền) | address **3/38 Quốc Hương** · street-level pin · Maps *search* link · no contact / booking | KEX-05: address should be **3/38A** Quốc Hương; booking link missing; approximate pin |
| `pickoland-thao-dien` | PickoLand Thảo Điền Pickleball Club | 188A6 Nguyễn Văn Hưởng · pin **[106.728262, 10.81642]** (street) | KEX-06: identical pin to Bang Bang although the addresses differ |
| `bang-bang-pickleball-club` | Bang Bang Pickleball Club | 247 Nguyễn Văn Hưởng · pin **[106.728262, 10.81642]** (street) | KEX-06: identical pin to PickoLand |
| `ufitu-pilates-dang-thi-nhu` | UFiTU Pilates+ (Đặng Thị Nhu) | 41 Đặng Thị Nhu, Quận 1 · street-level pin | same brand, same gap (approximate pin, no booking link) — check while you are there |

The app already lets people pick between PickoLand and Bang Bang on the shared pin (C6); this fixes the data itself.

## What to find for each venue

1. **Address** exactly as the venue publishes it (house number incl. letter suffix, street, ward if given).
2. **Google Maps place link**: open the venue's own place page in Google Maps → *Share* → copy (`https://maps.app.goo.gl/…` or `https://www.google.com/maps/place/…`). Not a search link.
3. **Exact pin**: latitude, longitude of the entrance / place marker from that page (6 decimals).
4. **Booking link**: the venue's own booking page (website, app, Reclub, Zalo/Instagram booking) — whatever the venue itself points customers to.
5. **Phone** if published by the venue.
6. **Source** for each field (URL) and the date you checked it.

Acceptable sources: the venue's own website / social page / booking page, its Google Maps place page (address, pin, phone, hours), a booking platform listing. Not acceptable: listicles or AI summaries for addresses or pins.

## Return format

Save as `research-exchange/incoming/D3-KNOWN-ERRORS.csv` (UTF-8, one row per venue, header exactly):

```csv
id,address,lat,lon,maps_place_url,booking_url,phone,source_urls,checked_on,notes
ufitu-pilates-thao-dien-3-38-quoc-huong,,,,,,,,,"QA (KEX-05) reports 3/38A Quốc Hương — confirm from the venue's own page"
pickoland-thao-dien,,,,,,,,,
bang-bang-pickleball-club,,,,,,,,,
ufitu-pilates-dang-thi-nhu,,,,,,,,,
```

- `source_urls`: space-separated, one per field you filled.
- Leave a cell blank when not confirmed; say why in `notes` (e.g. "no booking page found; venue takes bookings by phone only").
- If a venue has **closed or moved**, say so in `notes` with the source — do not edit the address to a new location without one.

## Not found

List here (or in `notes`) every field you looked for and could not confirm, with where you looked.
