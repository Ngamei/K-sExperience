-- 0023 · Team: the owner invites managers (D102, PO 2026-11-30: "build the team manager invite").
--
-- Like Google Business Profile, the verified owner adds managers directly — no K's review: K's already verified the
-- owner, and the owner answers for their team. The invitation is the same single-use, 7-day, one-email link as 0020
-- (only its SHA-256 hash is stored), role 'manager'. A manager edits and publishes the branch but cannot transfer
-- ownership or manage the team. The owner can remove a manager or cancel a pending invite; Admin sees everything.
set search_path = public, extensions;

alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
alter table partner_notifications add constraint partner_notifications_kind_check check (kind in ('name-address-changed', 'update-removed',
  'page-hidden', 'page-unhidden', 'invitation-request-declined', 'dispute-opened', 'dispute-more-evidence', 'dispute-access-moved',
  'dispute-owner-kept', 'transfer-declined', 'transfer-completed', 'access-granted', 'manager-removed'));

-- Internal: the caller is an active owner of the branch.
create or replace function partner_is_owner(est text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from partner_access a where a.establishment_id = est and a.user_id = auth.uid() and a.role = 'owner' and a.revoked_at is null)
$$;
revoke execute on function partner_is_owner(text) from public, anon, authenticated;

create or replace function invite_partner_manager(est text, invite_email text) returns text
language plpgsql volatile security definer set search_path = public, extensions, auth as $$
declare uid uuid := partner_require_contact(); em text := lower(btrim(coalesce(invite_email, ''))); tok text; days integer; n integer;
begin
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  if em !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(em) > 254 then raise exception 'partner_refused:bad_email' using errcode = 'P0001'; end if;
  if exists (select 1 from partner_access a join auth.users u on u.id = a.user_id
             where a.establishment_id = est and a.revoked_at is null and lower(u.email) = em) then
    raise exception 'partner_refused:already_member' using errcode = 'P0001';
  end if;
  select count(*) into n from partner_invitations where establishment_id = est and role = 'manager' and accepted_at is null and revoked_at is null and expires_at > now();
  if n >= 10 then raise exception 'partner_refused:too_many_invites' using errcode = 'P0001'; end if;
  -- One open invite per email: a new one replaces the old link.
  update partner_invitations set revoked_at = now() where establishment_id = est and email = em and role = 'manager' and accepted_at is null and revoked_at is null;
  select invitation_days into days from partner_settings;
  tok := encode(gen_random_bytes(24), 'hex');
  insert into partner_invitations (establishment_id, email, role, token_hash, verification_note, created_by, expires_at)
  values (est, em, 'manager', encode(digest(tok, 'sha256'), 'hex'), 'Invited by the owner (team)', uid, now() + make_interval(days => days));
  return tok;
end $$;
revoke execute on function invite_partner_manager(text, text) from public, anon;
grant execute on function invite_partner_manager(text, text) to authenticated;

-- Who manages this branch, and pending manager invites. Members of the branch (and staff) only.
create or replace function partner_team(est text) returns jsonb
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return jsonb_build_object(
    'members', coalesce((select jsonb_agg(jsonb_build_object('user_id', a.user_id, 'email', u.email, 'role', a.role, 'since', a.created_at, 'is_me', a.user_id = auth.uid())
                                          order by a.role desc, a.created_at)
                         from partner_access a join auth.users u on u.id = a.user_id where a.establishment_id = est and a.revoked_at is null), '[]'),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'email', i.email, 'created_at', i.created_at, 'expires_at', i.expires_at) order by i.created_at desc)
                         from partner_invitations i where i.establishment_id = est and i.role = 'manager' and i.accepted_at is null and i.revoked_at is null and i.expires_at > now()), '[]'));
end $$;
revoke execute on function partner_team(text) from public, anon;
grant execute on function partner_team(text) to authenticated;

create or replace function remove_partner_manager(est text, member text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare a partner_access;
begin
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  update partner_access set revoked_at = now(), revoked_reason = 'removed by owner'
    where establishment_id = est and user_id = member::uuid and role = 'manager' and revoked_at is null returning * into a;
  if a.id is null then raise exception 'partner_refused:not_a_manager' using errcode = 'P0001'; end if;
  perform partner_notify(est, a.user_id, 'manager-removed', '{}');
end $$;
revoke execute on function remove_partner_manager(text, text) from public, anon;
grant execute on function remove_partner_manager(text, text) to authenticated;

create or replace function revoke_partner_manager_invite(inv text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare est text;
begin
  select establishment_id into est from partner_invitations where id = inv::uuid and role = 'manager';
  if est is null or not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  update partner_invitations set revoked_at = now() where id = inv::uuid and accepted_at is null and revoked_at is null;
end $$;
revoke execute on function revoke_partner_manager_invite(text) from public, anon;
grant execute on function revoke_partner_manager_invite(text) to authenticated;
