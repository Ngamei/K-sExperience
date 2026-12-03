-- 0039 · Book now (instant booking with spot holds) (D197, WS3 of the booking plan; PO approved 03/12/2026).
--
--   * booking_settings.mode gains 'instant' ("Đặt ngay / Book now"), next to 'off' and 'request' (0035).
--   * Book now on a class that needs payment (deposit / full, or the first-visit offer): the place is HELD for
--     hold_min minutes (owner setting, default 15 — needs PO confirmation) while the customer pays by VietQR to the
--     studio (0038); status 'held' with pay_deadline. The studio's "Đã nhận tiền / Received" (or, later, an approved
--     payment webhook through booking_confirm_paid) → 'confirmed'. Not paid in time → 'expired', the place is released;
--     a late transfer can still be marked Received while the class has room (as 0038).
--   * Book now on a class paid at the studio: 'confirmed' at once. PO rule "not paid = not guaranteed": the app says
--     "Pay at the studio · your place depends on availability when you arrive"; the place is still counted.
--   * Places left ("còn 2 chỗ") come only from the owner's places per class minus open bookings; capacity is checked
--     under the same advisory lock as 0035.
--   * Promotion (0036, D190): promotion_booking_confirmed() runs only when a booking becomes 'confirmed' — at once for
--     an at-studio Book now, at Received for a held one; never while held.
-- Functions below start from their latest definitions (0038, which built on 0036 / 0037). Same security model as 0035.
set search_path = public, extensions;

-- New in-app notification kind for a Book now booking (kept with every earlier kind, as in 0038).
do $$
declare kinds text[];
begin
  select array_agg(distinct k order by k) into kinds from (
    select (regexp_matches(pg_get_constraintdef(c.oid), '([a-z0-9]+(?:-[a-z0-9]+)+)', 'g'))[1] k from pg_constraint c
    where c.conrelid = 'public.partner_notifications'::regclass and c.conname = 'partner_notifications_kind_check'
    union all select unnest(array['booking-instant'])) x;
  alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
  execute format('alter table partner_notifications add constraint partner_notifications_kind_check check (kind = any (%L::text[]))', kinds);
end $$;

-- ---------------------------------------------------------------- settings + statuses
alter table booking_settings drop constraint if exists booking_settings_mode_check;
alter table booking_settings add constraint booking_settings_mode_check check (mode in ('off', 'request', 'instant'));
alter table booking_settings add column if not exists hold_min integer not null default 15 check (hold_min between 5 and 60);

alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check check (status in ('requested', 'suggested', 'held', 'awaiting_payment', 'confirmed', 'declined', 'expired',
  'cancelled_by_customer', 'cancelled_by_studio', 'attended', 'no_show'));
alter table bookings add column if not exists instant boolean not null default false;   -- booked with Book now (no studio answer)

drop index if exists bookings_slot_idx;
create index if not exists bookings_slot_idx on bookings (establishment_id, offer_key, slot_start) where status in ('requested', 'held', 'awaiting_payment', 'confirmed');
drop index if exists bookings_one_per_slot_idx;
create unique index if not exists bookings_one_per_slot_idx on bookings (customer_id, establishment_id, offer_key, slot_start)
  where status in ('requested', 'suggested', 'held', 'awaiting_payment', 'confirmed');

-- Re-defined (0038): held places expire at their deadline too.
create or replace function booking_expire() returns void
language sql volatile security definer set search_path = public as $$
  update bookings set status = 'expired', updated_at = now()
  where (status = 'requested' and (reply_deadline <= now() or slot_start <= now()))
     or (status in ('held', 'awaiting_payment') and (pay_deadline <= now() or slot_start <= now()))
     or (status = 'suggested' and suggested_start <= now() + make_interval(hours => coalesce(
          (select s.cutoff_hours from booking_settings s where s.establishment_id = bookings.establishment_id and s.offer_key = bookings.offer_key), 0)))
$$;
revoke execute on function booking_expire() from public, anon, authenticated;

-- Re-defined (0038): a held place counts.
create or replace function booking_taken(est text, okey text, at timestamptz, except_id uuid default null) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(party_size), 0)::integer from bookings
  where establishment_id = est and offer_key = okey and id is distinct from except_id
    and ((status in ('requested', 'held', 'awaiting_payment', 'confirmed') and slot_start = at) or (status = 'suggested' and suggested_start = at))
$$;
revoke execute on function booking_taken(text, text, timestamptz, uuid) from public, anon, authenticated;

-- Re-defined (0038): 'instant' mode (the mode check above) + hold_min.
create or replace function set_booking_settings(est text, okey text, settings jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; pm text := coalesce(settings->>'payment_mode', 'at_studio');
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  o := booking_published_offer(est, okey);
  if o is null then raise exception 'booking_refused:offer_not_published' using errcode = 'P0001'; end if;
  if coalesce(settings->>'mode', 'off') <> 'off' and jsonb_array_length(coalesce(o->'slots', '[]')) = 0 then
    raise exception 'booking_refused:offer_has_no_times' using errcode = 'P0001';
  end if;
  if pm <> 'at_studio' then
    if jsonb_typeof(o->'price_vnd') is distinct from 'number' or (o->>'price_vnd')::numeric <= 0 then
      raise exception 'booking_refused:price_unpublished' using errcode = 'P0001';
    end if;
    if not exists (select 1 from partner_payout_accounts a where a.establishment_id = est) then
      raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
    end if;
  end if;
  insert into booking_settings (establishment_id, offer_key, mode, spots, free_cancel_hours, reply_hours, cutoff_hours, payment_mode,
                                deposit_type, deposit_value, pay_window_min, hold_min, updated_at, updated_by)
  values (est, okey, coalesce(settings->>'mode', 'off'), coalesce((settings->>'spots')::integer, 1), coalesce((settings->>'free_cancel_hours')::integer, 12),
          coalesce((settings->>'reply_hours')::integer, 12), coalesce((settings->>'cutoff_hours')::integer, 2), pm,
          case when pm = 'deposit' then settings->>'deposit_type' end, case when pm = 'deposit' then (settings->>'deposit_value')::integer end,
          coalesce((settings->>'pay_window_min')::integer, 30), coalesce((settings->>'hold_min')::integer, 15), now(), uid)
  on conflict (establishment_id, offer_key) do update set mode = excluded.mode, spots = excluded.spots, free_cancel_hours = excluded.free_cancel_hours,
    reply_hours = excluded.reply_hours, cutoff_hours = excluded.cutoff_hours, payment_mode = excluded.payment_mode,
    deposit_type = excluded.deposit_type, deposit_value = excluded.deposit_value, pay_window_min = excluded.pay_window_min, hold_min = excluded.hold_min, updated_at = now(), updated_by = uid;
  if coalesce(settings->>'mode', 'off') = 'off' then update first_visit_offers set active = false where establishment_id = est and offer_key = okey; end if;
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'booking_refused:bad_settings' using errcode = 'P0001';
end $$;
revoke execute on function set_booking_settings(text, text, jsonb) from public, anon;
grant execute on function set_booking_settings(text, text, jsonb) to authenticated;

-- Re-defined (0038): + hold_min; held places are taken.
create or replace function booking_offer_settings(est text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare fv jsonb; uid uuid := auth.uid();
begin
  perform booking_expire();
  if not exists (select 1 from restaurants r where r.id = est and (not r.is_sample or is_partner_of(est) or is_staff())) then
    return jsonb_build_object('offers', '[]'::jsonb, 'taken', '[]'::jsonb, 'first_visit', null);
  end if;
  fv := booking_first_visit(est);
  if fv is not null then
    fv := fv || jsonb_build_object(
      'used', coalesce((select jsonb_agg(jsonb_build_object('week', w.week, 'n', booking_first_visit_used(est, w.week)))
                        from (select distinct booking_week_of(now() + make_interval(days => d)) week from generate_series(0, 15) d) w), '[]'::jsonb),
      -- has the signed-in caller already had (or booked) this business's offer, or been here before?
      'mine_used', uid is not null and (exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.first_visit_offer
                                                  and b.status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio'))
                                        or exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.status = 'attended')));
  end if;
  return jsonb_build_object(
    'offers', coalesce((select jsonb_agg(jsonb_build_object('offer_key', k.okey, 'title', k.o->>'title', 'kind', k.o->>'kind',
        'max_people', k.o->'max_people', 'has_times', jsonb_array_length(coalesce(k.o->'slots', '[]')) > 0,
        'price_vnd', case when jsonb_typeof(k.o->'price_vnd') = 'number' then (k.o->>'price_vnd')::integer end,
        'mode', coalesce(s.mode, 'off'), 'spots', coalesce(s.spots, (k.o->>'max_people')::integer, 1),
        'free_cancel_hours', coalesce(s.free_cancel_hours, 12), 'reply_hours', coalesce(s.reply_hours, 12),
        'cutoff_hours', coalesce(s.cutoff_hours, 2), 'payment_mode', coalesce(s.payment_mode, 'at_studio'),
        'deposit_type', s.deposit_type, 'deposit_value', s.deposit_value, 'pay_window_min', coalesce(s.pay_window_min, 30), 'hold_min', coalesce(s.hold_min, 15)) order by k.n)
      from (select o, n, booking_offer_key(o->>'title') okey from partner_publications p, jsonb_array_elements(coalesce(p.content->'offers', '[]')) with ordinality x(o, n)
            where p.establishment_id = est and not p.hidden and coalesce(o->>'kind', '') in ('trial', 'class')) k
      left join booking_settings s on s.establishment_id = est and s.offer_key = k.okey), '[]'::jsonb),
    'taken', coalesce((select jsonb_agg(jsonb_build_object('offer_key', t.offer_key, 'slot_start', t.at, 'taken', t.n))
      from (select b.offer_key, coalesce(b.suggested_start, b.slot_start) as at, sum(b.party_size)::integer as n from bookings b
            where b.establishment_id = est and b.status in ('requested', 'held', 'awaiting_payment', 'confirmed', 'suggested')
              and coalesce(b.suggested_start, b.slot_start) between now() and now() + interval '15 days'
            group by 1, 2) t), '[]'::jsonb),
    'first_visit', fv);
end $$;
revoke execute on function booking_offer_settings(text) from public;
grant execute on function booking_offer_settings(text) to anon, authenticated;

-- Re-defined (0038): Book now — confirmed at once (at the studio) or held while paying.
create or replace function request_booking(est text, okey text, slot timestamptz, party integer default 1, first boolean default false,
                                           customer_note text default null, share boolean default false, phone text default null,
                                           first_visit boolean default false) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; s booking_settings; fv jsonb; nm text; dl timestamptz; c text; bid uuid; st text; pd timestamptz; nb bookings;
        price integer; pub integer; due integer; pm text; d date := (slot at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  if not booking_can_book(est) then raise exception 'booking_refused:unknown_listing' using errcode = 'P0001'; end if;
  o := booking_published_offer(est, okey);
  select * into s from booking_settings where establishment_id = est and offer_key = okey;
  if o is null or s is null or s.mode not in ('request', 'instant') then raise exception 'booking_refused:booking_off' using errcode = 'P0001'; end if;
  if slot is null or not (booking_slot_of(slot) in (select jsonb_array_elements_text(coalesce(o->'slots', '[]')))) then
    raise exception 'booking_refused:not_a_class_time' using errcode = 'P0001';
  end if;
  if slot <= now() + make_interval(hours => s.cutoff_hours) then raise exception 'booking_refused:too_late' using errcode = 'P0001'; end if;
  if slot > now() + interval '15 days' then raise exception 'booking_refused:too_far' using errcode = 'P0001'; end if;
  if party is null or party < 1 or party > 20 then raise exception 'booking_refused:party_size' using errcode = 'P0001'; end if;
  if share and (phone is null or phone !~ '^\+?[0-9 .-]{8,20}$') then raise exception 'booking_refused:phone' using errcode = 'P0001'; end if;
  if (select count(*) from bookings where customer_id = uid and status in ('requested', 'suggested', 'held', 'awaiting_payment')) >= 10 then
    raise exception 'booking_refused:too_many_open' using errcode = 'P0001';
  end if;
  if exists (select 1 from bookings where customer_id = uid and establishment_id = est and offer_key = okey and slot_start = slot and status in ('requested', 'suggested', 'held', 'awaiting_payment', 'confirmed')) then
    raise exception 'booking_refused:already_booked' using errcode = 'P0001';
  end if;
  pub := case when jsonb_typeof(o->'price_vnd') = 'number' then (o->>'price_vnd')::integer end;
  price := pub; pm := s.payment_mode;
  if coalesce(first_visit, false) then
    fv := booking_first_visit(est);
    if fv is null or fv->>'offer_key' <> okey then raise exception 'booking_refused:offer_unavailable' using errcode = 'P0001'; end if;
    if d < (fv->>'starts_on')::date or d > (fv->>'ends_on')::date then raise exception 'booking_refused:offer_dates' using errcode = 'P0001'; end if;
    if party <> 1 then raise exception 'booking_refused:offer_one_person' using errcode = 'P0001'; end if;
    if exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.status = 'attended') then
      raise exception 'booking_refused:not_first_visit' using errcode = 'P0001';
    end if;
    if exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.first_visit_offer
               and b.status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio')) then
      raise exception 'booking_refused:offer_used' using errcode = 'P0001';
    end if;
    perform pg_advisory_xact_lock(hashtext('first-visit|' || est || '|' || booking_week_of(slot)::text));
    if booking_first_visit_used(est, booking_week_of(slot)) >= (fv->>'spots_per_week')::integer then
      raise exception 'booking_refused:offer_full' using errcode = 'P0001';
    end if;
    price := (fv->>'price_vnd')::integer; pm := 'full';   -- always prepaid
  elsif pm <> 'at_studio' and coalesce(pub, 0) <= 0 then
    raise exception 'booking_refused:price_unpublished' using errcode = 'P0001';
  end if;
  due := booking_amount_due(pm, s.deposit_type, s.deposit_value, price, party);
  perform pg_advisory_xact_lock(hashtext(est || '|' || okey || '|' || slot::text));
  if booking_taken(est, okey, slot) + party > s.spots then raise exception 'booking_refused:full' using errcode = 'P0001'; end if;
  nm := coalesce(nullif(btrim((select display_name from user_profiles where user_id = uid)), ''), 'Khách');
  dl := least(now() + make_interval(hours => s.reply_hours), slot - make_interval(hours => s.cutoff_hours));
  c := booking_new_code();
  -- Book now: confirmed at once when paid at the studio; held for hold_min minutes while the customer pays otherwise.
  st := 'requested'; pd := null;
  if s.mode = 'instant' then
    if due is null then st := 'confirmed';
    else
      if not exists (select 1 from partner_payout_accounts a where a.establishment_id = est) then
        raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
      end if;
      st := 'held'; pd := least(now() + make_interval(mins => s.hold_min), slot);
    end if;
  end if;
  insert into bookings (code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, first_time,
                        note, share_phone, customer_phone, payment_mode, price_vnd, published_price_vnd, price_unit, free_cancel_hours, reply_deadline,
                        amount_due_vnd, first_visit_offer, status, pay_deadline, instant, decided_at)
  values (c, est, uid, left(nm, 80), okey, o->>'title', o->>'kind', slot, slot + make_interval(mins => coalesce((o->>'duration_min')::integer, 60)), party,
          coalesce(first, false) or coalesce(first_visit, false),
          nullif(btrim(coalesce(customer_note, '')), ''), coalesce(share, false), case when share then btrim(phone) end, pm,
          price, pub, o->>'unit', s.free_cancel_hours, dl, due, coalesce(first_visit, false), st, pd, s.mode = 'instant',
          case when s.mode = 'instant' then now() end)
  returning * into nb;
  bid := nb.id;
  if st = 'confirmed' then perform promotion_booking_confirmed(nb); end if;  -- D190 seam: charged only once confirmed
  perform partner_notify_all(est, case when st = 'requested' then 'booking-requested' else 'booking-instant' end, jsonb_build_object('booking', bid, 'code', c));
  return jsonb_build_object('id', bid, 'code', c, 'status', st, 'reply_deadline', dl, 'pay_deadline', pd, 'amount_due_vnd', due, 'pay_window_min', s.pay_window_min);
end $$;
revoke execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text, boolean) from public, anon;
grant execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text, boolean) to authenticated;

-- Re-defined (0038): a held place can be cancelled (by the customer, or the studio).
create or replace function cancel_booking(bid text, message text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not (b.customer_id = uid or is_partner_of(b.establishment_id)) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.slot_start <= now() then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if b.customer_id = uid then
    if b.status not in ('requested', 'suggested', 'held', 'awaiting_payment', 'confirmed') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
    update bookings set status = 'cancelled_by_customer', updated_at = now(),
      late_cancel = (b.status = 'confirmed' and now() > b.slot_start - make_interval(hours => b.free_cancel_hours)) where id = b.id;
    if b.status in ('confirmed', 'held', 'awaiting_payment') then perform partner_notify_all(b.establishment_id, 'booking-cancelled', jsonb_build_object('booking', b.id, 'code', b.code)); end if;
    return 'cancelled_by_customer';
  end if;
  if b.status not in ('confirmed', 'suggested', 'held', 'awaiting_payment') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  update bookings set status = 'cancelled_by_studio', studio_message = coalesce(nullif(btrim(coalesce(message, '')), ''), studio_message), updated_at = now(), decided_at = now() where id = b.id;
  return 'cancelled_by_studio';
end $$;
revoke execute on function cancel_booking(text, text) from public, anon;
grant execute on function cancel_booking(text, text) to authenticated;

-- Re-defined (0038): Received (or an approved webhook) also confirms a held place.
create or replace function booking_confirm_paid(b bookings, by_user uuid) returns text
language plpgsql volatile security definer set search_path = public as $$
declare s booking_settings;
begin
  if b.amount_due_vnd is null then raise exception 'booking_refused:nothing_to_pay' using errcode = 'P0001'; end if;
  if not (b.status in ('held', 'awaiting_payment') or (b.status = 'expired' and b.pay_deadline is not null and b.paid_at is null)) then
    raise exception 'booking_refused:bad_transition' using errcode = 'P0001';
  end if;
  if b.status = 'expired' then
    if b.slot_start <= now() then raise exception 'booking_refused:too_late' using errcode = 'P0001'; end if;
    select * into s from booking_settings where establishment_id = b.establishment_id and offer_key = b.offer_key;
    perform pg_advisory_xact_lock(hashtext(b.establishment_id || '|' || b.offer_key || '|' || b.slot_start::text));
    if booking_taken(b.establishment_id, b.offer_key, b.slot_start, b.id) + b.party_size > coalesce(s.spots, 1) then
      raise exception 'booking_refused:full' using errcode = 'P0001';
    end if;
  end if;
  update bookings set status = 'confirmed', paid_at = now(), paid_marked_by = by_user, updated_at = now() where id = b.id;
  perform promotion_booking_confirmed(b);  -- D190 seam: never before the money arrived (an unpaid booking can still expire)
  return 'confirmed';
end $$;
revoke execute on function booking_confirm_paid(bookings, uuid) from public, anon, authenticated;

create or replace function booking_customer_paid(bid text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or b.customer_id <> uid then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status not in ('held', 'awaiting_payment') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if b.customer_paid_at is null then
    update bookings set customer_paid_at = now(), updated_at = now() where id = b.id;
    perform partner_notify_all(b.establishment_id, 'booking-paid', jsonb_build_object('booking', b.id, 'code', b.code));
  end if;
end $$;
revoke execute on function booking_customer_paid(text) from public, anon;
grant execute on function booking_customer_paid(text) to authenticated;

create or replace function booking_payment(bid text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; a partner_payout_accounts;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid);
  if b is null or not (b.customer_id = uid or is_partner_of(b.establishment_id)) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status not in ('held', 'awaiting_payment') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  select * into a from partner_payout_accounts where establishment_id = b.establishment_id;
  if a is null then raise exception 'booking_refused:no_payout_account' using errcode = 'P0001'; end if;
  return jsonb_build_object('bank_bin', a.bank_bin, 'account_no', a.account_no, 'account_name', a.account_name,
    'amount_vnd', b.amount_due_vnd, 'message', replace(b.code, '-', ''), 'pay_deadline', b.pay_deadline);
end $$;
revoke execute on function booking_payment(text) from public, anon;
grant execute on function booking_payment(text) to authenticated;

-- Re-defined (0038): held places are payments due too.
create or replace function partner_booking_badges() returns table (establishment_id text, new_requests integer, payments_due integer)
language plpgsql volatile security definer set search_path = public as $$
begin
  perform booking_expire();
  return query select a.establishment_id,
      (select count(*)::integer from bookings b where b.establishment_id = a.establishment_id and b.status = 'requested'),
      (select count(*)::integer from bookings b where b.establishment_id = a.establishment_id and b.status in ('held', 'awaiting_payment'))
    from partner_access a where a.user_id = auth.uid() and a.revoked_at is null;
end $$;
revoke execute on function partner_booking_badges() from public, anon;
grant execute on function partner_booking_badges() to authenticated;

create or replace function set_payout_account(est text, bin text, account text, holder text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text := upper(btrim(coalesce(holder, '')));
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  if bin is null and account is null and holder is null then
    if exists (select 1 from booking_settings s where s.establishment_id = est and s.payment_mode <> 'at_studio')
       or exists (select 1 from first_visit_offers f where f.establishment_id = est and f.active)
       or exists (select 1 from bookings b where b.establishment_id = est and b.status in ('held', 'awaiting_payment')) then
      raise exception 'booking_refused:payout_in_use' using errcode = 'P0001';
    end if;
    delete from partner_payout_accounts where establishment_id = est;
    return;
  end if;
  if coalesce(bin, '') !~ '^[0-9]{6}$' then raise exception 'booking_refused:bad_bank' using errcode = 'P0001'; end if;
  if coalesce(btrim(account), '') !~ '^[0-9A-Za-z]{4,19}$' then raise exception 'booking_refused:bad_account' using errcode = 'P0001'; end if;
  if nm !~ '^[A-Z0-9 .-]{2,50}$' then raise exception 'booking_refused:bad_account_name' using errcode = 'P0001'; end if;
  insert into partner_payout_accounts (establishment_id, bank_bin, account_no, account_name, updated_at, updated_by)
  values (est, bin, btrim(account), nm, now(), uid)
  on conflict (establishment_id) do update set bank_bin = excluded.bank_bin, account_no = excluded.account_no, account_name = excluded.account_name,
    -- a changed account must be checked again
    verified_by_ks = partner_payout_accounts.verified_by_ks and partner_payout_accounts.bank_bin = excluded.bank_bin and partner_payout_accounts.account_no = excluded.account_no,
    updated_at = now(), updated_by = uid;
end $$;
revoke execute on function set_payout_account(text, text, text, text) from public, anon;
grant execute on function set_payout_account(text, text, text, text) to authenticated;
