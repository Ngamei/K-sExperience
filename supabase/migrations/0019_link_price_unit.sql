-- 0019 · Food dish ↔ establishment links record what the price buys (Sprint 5 C1, D94).
--
-- price_unit: the unit as the source states it ("bowl", "plate", "portion", "piece", "set", "person" …), so a branch card
-- can show "45,000 ₫ / bowl". Optional and never guessed: existing prices keep a null unit until research records one.
-- A unit is meaningless without a price, so the check requires price_min_vnd. Same free-text shape as offerings.price_unit
-- (0006). No data changes.
set search_path = public, extensions;

alter table dish_restaurant_links add column if not exists price_unit text;
alter table dish_restaurant_links drop constraint if exists dish_restaurant_links_price_unit_check;
alter table dish_restaurant_links add constraint dish_restaurant_links_price_unit_check
  check (price_unit is null or (char_length(btrim(price_unit)) between 1 and 40 and price_min_vnd is not null and price_max_vnd is not null));
