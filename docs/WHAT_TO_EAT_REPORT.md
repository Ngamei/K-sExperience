# Hôm nay ăn gì? — data completeness

Generated 2026-11-30 by `npm run data:what-to-eat`. Do not edit by hand.

Provenance: **sourced** = recorded with a citation (catalogue tags count as sourced); **estimate** = recorded, marked as an estimate;
**derived** = inferred from existing tags (e.g. proteins from `contains-*`, cooking method from dish type); **unknown** = not recorded — the engine never assumes a value.

Dishes recommendable with at least one real HCMC venue: **120 / 181**. All 181 dishes can be suggested; the other 61 appear only as "no HCMC place listed yet".

## Dish attributes

| Attribute | Sourced | Estimate | Derived | Unknown |
| --- | ---: | ---: | ---: | ---: |
| Meal times | 140 (77%) | 0 | 0 (0%) | 41 (23%) |
| Dietary tags | 157 (87%) | 0 | 0 (0%) | 24 (13%) |
| Taste | 141 (78%) | 0 | 0 (0%) | 40 (22%) |
| Ingredients | 161 (89%) | 0 | 0 (0%) | 20 (11%) |
| Proteins | 1 (1%) | 0 | 154 (85%) | 26 (14%) |
| Cooking methods | 0 (0%) | 0 | 98 (54%) | 83 (46%) |
| Allergens | 1 (1%) | 0 | 180 (99%) | 0 (0%) |
| Allergen list complete | 0 (0%) | 0 | 0 (0%) | 181 (100%) |
| Portion | 1 (1%) | 0 | 51 (28%) | 129 (71%) |
| Vegetables | 0 (0%) | 0 | 11 (6%) | 170 (94%) |
| Occasions | 0 (0%) | 0 | 0 (0%) | 181 (100%) |
| Service styles | 0 (0%) | 0 | 0 (0%) | 181 (100%) |
| Nutrition | 0 (0%) | 0 | 0 (0%) | 181 (100%) |

## Venue attributes (real HCMC establishments)

| Attribute | Known | Coverage |
| --- | ---: | ---: |
| Price range | 22 / 793 | 3% |
| Opening hours | 246 / 793 | 31% |
| Delivery links | 0 / 793 | 0% |
| Dining attributes (atmosphere, occasions) | 0 / 793 | 0% |
| Dish price at venue (link) | 27 / 805 | 3% |

Unknown venue values never exclude a dish: budget, open-now, delivery and atmosphere filters add a caution instead.

## Dishes supporting each recommendation filter

| Filter | Value | Dishes | With an HCMC place | Note |
| --- | --- | ---: | ---: | --- |
| meal | breakfast | 46 | 40 |  |
| meal | lunch | 68 | 55 |  |
| meal | dinner | 51 | 37 |  |
| meal | snack | 50 | 32 |  |
| meal | late-night | 11 | 10 |  |
| diet | vegetarian | 34 | 17 | includes dishes with a common vegetarian version |
| diet | vegan | 22 | 7 |  |
| diet | no-pork | 123 | 74 |  |
| diet | no-beef | 168 | 111 |  |
| diet | no-seafood | 123 | 73 |  |
| diet | no-peanut | 168 | 112 |  |
| diet | no-offal | 175 | 117 |  |
| goal | balanced | 71 | 54 | derived from taste/cooking tags |
| goal | weight | 61 | 46 | derived; no calorie data |
| goal | protein | 125 | 99 | derived from contains-* tags |
| goal | quick | 87 | 61 |  |
| goal | budget | 107 | 84 | dish type only — prices mostly unknown |
| budget | u30 | 6 | 6 | dishes with a RECORDED price in range |
| budget | u50 | 8 | 8 | dishes with a RECORDED price in range |
| budget | u100 | 10 | 10 | dishes with a RECORDED price in range |
| budget | 100-300 | 2 | 2 | dishes with a RECORDED price in range |
| budget | 300+ | 0 | 0 | dishes with a RECORDED price in range |
| spice | recorded (0–3) | 139 | 102 |  |
| spice | no spice (0) | 79 | 55 | unknown intensity never matches |
| spice | unknown | 42 | 19 | excluded by any spice limit below 'any' |
| allergens | known (derived) | 181 | 121 |  |
| allergens | complete (sourced) | 0 | 0 |  |
| occasion | special dining (needs a place) | 121 | 121 |  |
| atmosphere | recorded | 0 | 0 |  |
| nutrition | recorded | 0 | 0 |  |

## Meal × diet combinations with no results (meal set to “only this meal”)

By default meal time only ranks, so these combinations still return dishes; they show where metadata or venue research is missing. Dietary restrictions are never relaxed.

| Meal | Diet | Eligible dishes | With an HCMC place |
| --- | --- | ---: | ---: |
| breakfast | vegan | 2 | 0 |
| lunch | vegan | 2 | 0 |
| dinner | vegetarian | 1 | 0 |
| dinner | vegan | 1 | 0 |
| late-night | vegan | 0 | 0 |

## Collections and modes (default context: central HCMC, no history)

| Preset | Eligible dishes | Shown |
| --- | ---: | ---: |
| Cơm trưa văn phòng (`com-trua-van-phong`) | 181 | 6 |
| Ăn ngon tiết kiệm (`an-ngon-tiet-kiem`) | 181 | 6 |
| Ăn ngon, ăn cân bằng (`an-can-bang`) | 181 | 6 |
| Bữa ăn giàu protein (`giau-protein`) | 181 | 6 |
| Cơm nhà (`com-nha`) | 181 | 6 |
| Hôm nay ăn chay (`an-chay`) | 34 | 6 |
| Hẹn hò tối nay (`hen-ho`) | 120 | 6 |
| Đi ăn cùng bạn bè (`ban-be`) | 181 | 6 |
| Tự thưởng cho mình (`tu-thuong`) | 120 | 6 |
| Hôm nay ăn món lạ (`mon-la`) | 181 | 6 |
| Ăn khuya Sài Gòn (`an-khuya`) | 181 | 6 |
| Món ăn nhẹ nhàng (`nhe-nhang`) | 133 | 6 |
| Ăn hằng ngày (`hang-ngay`) | 181 | 6 |
| Ăn nhanh (`nhanh-gon`) | 181 | 6 |
| Giữ dáng lành mạnh (`giu-dang`) | 181 | 6 |
| Ăn cùng gia đình (`gia-dinh`) | 120 | 6 |
| Ăn sang (`cao-cap`) | 120 | 6 |
| Khám phá vùng miền (`vung-mien`) | 112 | 6 |
