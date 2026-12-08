# Experience profiles

A profile describes only what is **specific** to one type of business. Everything shared (joining, publishing, team,
booking, payments, promotion…) lives once in `../capabilities/` and `../platform/`.

Every profile has the same six sections:
1. **Catalogue entities:** what the owner lists (classes, services, dishes…) and the fields each has.
2. **Publication requirements:** what “complete” means for this type, on top of BR-PUB-03.
3. **Booking model:** bookable on K’s today or not, and what booking would need.
4. **Resource constraints:** what limits capacity (places, staff, chairs, courts, tables).
5. **Industry rules:** `BR-<TYPE>-nn` in [../BUSINESS_RULES.md](../BUSINESS_RULES.md), each with its source.
6. **Stories:** only stories that exist for this type alone (e.g. Flow 8 for Pilates). Shared flows are not copied.

| Profile | Business types | Status | File |
| --- | --- | --- | --- |
| Pilates | `pilates` | Built (D184); bookable (D189–D199) | [pilates.md](pilates.md) |
| Nail salon | `nail-salon` | Built (D107, D109); not bookable | [nail.md](nail.md) |
| Restaurant | `restaurant` (and `cafe`, `bar` for drinks) | Built (D108); not bookable | [restaurant.md](restaurant.md) |
| Pickleball | `pickleball` | Listings only; editor uses the services menu (D107); not bookable | [pickleball.md](pickleball.md) |
| — | Canvas NS-/RS- aliases → shared stories | — | [aliases.md](aliases.md) |
| Spa, head spa, boutique | `spa`, `head-spa`, `boutique` | Editor and photos built (D107, D195); no profile written yet | — |
