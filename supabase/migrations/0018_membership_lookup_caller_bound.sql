-- 0018 · KEX-01 (29 Nov production QA, P1): membership lookups are bound to the caller.
--
-- 0014/0016 granted EXECUTE on member_tier(uid), member_limit(uid, key) and member_stored_tier(uid) to every signed-in
-- user. They are SECURITY DEFINER, so any member could pass ANOTHER member's id and learn that member's tier and quota —
-- more than the user_memberships "read own" policy allows.
--
-- * The uid-taking functions become internal only: no API role may call them. Every existing caller is itself
--   SECURITY DEFINER (enforce_saved_quota trigger, menu_unlock_usage, unlock_menu, claim_founding_membership), so it
--   runs as the owner and keeps working unchanged.
-- * my_member_tier() / my_member_limit(key) answer the same questions for the caller (auth.uid()) only.
set search_path = public, extensions;

revoke execute on function member_tier(uuid) from public, anon, authenticated;
revoke execute on function member_limit(uuid, text) from public, anon, authenticated;
revoke execute on function member_stored_tier(uuid) from public, anon, authenticated;

create or replace function my_member_tier() returns text
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return member_tier(uid);
end $$;

create or replace function my_member_limit(key text) returns integer
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  return member_limit(uid, key);
end $$;

revoke execute on function my_member_tier() from public, anon;
revoke execute on function my_member_limit(text) from public, anon;
grant execute on function my_member_tier() to authenticated;
grant execute on function my_member_limit(text) to authenticated;
