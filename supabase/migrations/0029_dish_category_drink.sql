-- D176 (PO): coffee becomes part of Vietnamese Food — a fourth dish category "drink" (Đồ uống) beside savory, sweet
-- and snack. The Coffee module is retired on the live site; its Vietnamese drinks and the cafés serving them are
-- now Food dishes and venues (data/vietnamese-dishes.json, data/hcmc-restaurants.json).
alter table public.dishes drop constraint if exists dishes_category_check;
alter table public.dishes add constraint dishes_category_check check (category in ('savory', 'sweet', 'snack', 'drink'));
