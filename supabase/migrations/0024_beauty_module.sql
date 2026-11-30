-- 0024 · Nail & beauty split from Spa & wellness (D103, PO 2026-11-30: "Nail and beauty can be split from Spa and
-- wellness", "go"). Registers the new module as coming-soon and keeps the registry order. No venues move: K's has no
-- nail or beauty venues yet; the seed manicure/pedicure items move with the research pipeline when Beauty opens.
insert into experience_modules (id, status, sort_order) values
  ('food','active',0), ('bars','coming-soon',1), ('coffee','coming-soon',2), ('spa','coming-soon',3), ('beauty','coming-soon',4),
  ('shopping','coming-soon',5), ('sport','pilot-planned',6)
on conflict (id) do update set sort_order = excluded.sort_order;
