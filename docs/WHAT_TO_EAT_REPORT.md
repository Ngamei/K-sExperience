# Hôm nay ăn gì? — data completeness

Generated 2026-12-03 by `npm run data:what-to-eat`. Do not edit by hand.

Provenance: **sourced** = recorded with a citation (catalogue tags count as sourced); **estimate** = recorded, marked as an estimate;
**derived** = inferred from existing tags (e.g. proteins from `contains-*`, cooking method from dish type); **unknown** = not recorded — the engine never assumes a value.

Dishes recommendable with at least one real HCMC venue: **134 / 204**. All 188 dishes can be suggested; the other 54 appear only as "no HCMC place listed yet".

## Dish attributes

| Attribute | Sourced | Estimate | Derived | Unknown |
| --- | ---: | ---: | ---: | ---: |
| Meal times | 156 (76%) | 0 | 0 (0%) | 48 (24%) |
| Dietary tags | 171 (84%) | 0 | 0 (0%) | 33 (16%) |
| Taste | 160 (78%) | 0 | 0 (0%) | 44 (22%) |
| Ingredients | 168 (82%) | 0 | 0 (0%) | 36 (18%) |
| Proteins | 1 (0%) | 0 | 164 (80%) | 39 (19%) |
| Cooking methods | 0 (0%) | 0 | 101 (50%) | 103 (50%) |
| Allergens | 1 (0%) | 0 | 203 (100%) | 0 (0%) |
| Allergen list complete | 0 (0%) | 0 | 0 (0%) | 204 (100%) |
| Portion | 1 (0%) | 0 | 52 (25%) | 151 (74%) |
| Vegetables | 0 (0%) | 0 | 11 (5%) | 193 (95%) |
| Occasions | 0 (0%) | 0 | 0 (0%) | 204 (100%) |
| Service styles | 0 (0%) | 0 | 0 (0%) | 204 (100%) |
| Nutrition | 0 (0%) | 0 | 0 (0%) | 204 (100%) |

## Venue attributes (real HCMC establishments)

| Attribute | Known | Coverage |
| --- | ---: | ---: |
| Price range | 22 / 1052 | 2% |
| Opening hours | 292 / 1052 | 28% |
| Delivery links | 0 / 1052 | 0% |
| Dining attributes (atmosphere, occasions) | 0 / 1052 | 0% |
| Dish price at venue (link) | 41 / 1104 | 4% |

Unknown venue values never exclude a dish: budget, open-now, delivery and atmosphere filters add a caution instead.

## Dishes supporting each recommendation filter

| Filter | Value | Dishes | With an HCMC place | Note |
| --- | --- | ---: | ---: | --- |
| meal | breakfast | 52 | 46 |  |
| meal | lunch | 68 | 56 |  |
| meal | dinner | 59 | 39 |  |
| meal | snack | 58 | 40 |  |
| meal | late-night | 19 | 12 |  |
| diet | vegetarian | 38 | 22 |  |
| diet | vegan | 24 | 9 |  |
| diet | no-pork | 146 | 96 |  |
| diet | no-beef | 191 | 134 |  |
| diet | no-seafood | 145 | 95 |  |
| diet | no-peanut | 191 | 135 |  |
| diet | no-offal | 198 | 140 |  |
| goal | balanced | 81 | 60 | derived from taste/cooking tags |
| goal | weight | 71 | 52 | derived; no calorie data |
| goal | protein | 127 | 102 | derived from contains-* tags |
| goal | quick | 91 | 68 |  |
| goal | budget | 113 | 93 | dish type only — prices mostly unknown |
| budget | u30 | 7 | 7 | dishes with a RECORDED price in range |
| budget | u50 | 10 | 10 | dishes with a RECORDED price in range |
| budget | u100 | 16 | 16 | dishes with a RECORDED price in range |
| budget | 100-300 | 4 | 4 | dishes with a RECORDED price in range |
| budget | 300+ | 0 | 0 | dishes with a RECORDED price in range |
| spice | recorded (0–3) | 155 | 113 |  |
| spice | no spice (0) | 95 | 66 | unknown intensity never matches |
| spice | unknown | 49 | 31 | excluded by any spice limit below 'any' |
| allergens | known (derived) | 204 | 144 |  |
| allergens | complete (sourced) | 0 | 0 |  |
| occasion | special dining (needs a place) | 144 | 144 |  |
| atmosphere | recorded | 0 | 0 |  |
| nutrition | recorded | 0 | 0 |  |

## Meal × diet combinations with no results (meal set to “only this meal”)

By default meal time only ranks, so these combinations still return dishes; they show where metadata or venue research is missing. Dietary restrictions are never relaxed.

| Meal | Diet | Eligible dishes | With an HCMC place |
| --- | --- | ---: | ---: |
| dinner | vegetarian | 1 | 0 |
| dinner | vegan | 1 | 0 |
| late-night | vegetarian | 0 | 0 |
| late-night | vegan | 0 | 0 |

## Collections and modes (default context: central HCMC, no history)

| Preset | Eligible dishes | Shown |
| --- | ---: | ---: |
| Cơm trưa văn phòng (`com-trua-van-phong`) | 188 | 6 |
| Ăn ngon tiết kiệm (`an-ngon-tiet-kiem`) | 188 | 6 |
| Ăn ngon, ăn cân bằng (`an-can-bang`) | 188 | 6 |
| Bữa ăn giàu protein (`giau-protein`) | 188 | 6 |
| Cơm nhà (`com-nha`) | 188 | 6 |
| Hôm nay ăn chay (`an-chay`) | 36 | 6 |
| Hẹn hò tối nay (`hen-ho`) | 134 | 6 |
| Đi ăn cùng bạn bè (`ban-be`) | 188 | 6 |
| Tự thưởng cho mình (`tu-thuong`) | 134 | 6 |
| Hôm nay ăn món lạ (`mon-la`) | 188 | 6 |
| Ăn khuya Sài Gòn (`an-khuya`) | 188 | 6 |
| Món ăn nhẹ nhàng (`nhe-nhang`) | 133 | 6 |
| Ăn hằng ngày (`hang-ngay`) | 188 | 6 |
| Ăn nhanh (`nhanh-gon`) | 188 | 6 |
| Giữ dáng lành mạnh (`giu-dang`) | 188 | 6 |
| Ăn cùng gia đình (`gia-dinh`) | 134 | 6 |
| Ăn sang (`cao-cap`) | 134 | 6 |
| Khám phá vùng miền (`vung-mien`) | 112 | 6 |
