-- 2026-12-01 (D121): "Phở Lệ đạt sao Michelin danh tiếng" (413-415 Nguyễn Trãi, Q5) was the same restaurant as
-- "Phở Lệ" (pho-le-415-nguyen-trai): identical coordinates, same name (the longer one is an article headline).
-- The kept record now carries the 413-415 address and both sources (seed). The duplicate row is removed; its
-- sources, dish link and experience link go with it (on delete cascade). Checked beforehand: no partner, photo,
-- report or user data referenced it. Idempotent.
delete from restaurants where id = 'pho-le-dat-sao-michelin-danh-tieng-413-415-nguyen-trai';
