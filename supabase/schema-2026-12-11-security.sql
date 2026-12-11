-- AlgeBridge, 11 December 2026: the security check's database fixes.
--
-- NOT APPLIED. Run it once in the Supabase SQL editor, after every earlier
-- schema file (the newest is schema-2026-11-22-tutor-test.sql). Safe to run
-- more than once.
--
-- ORDER MATTERS for part 1: deploy the push Edge Function from this same
-- commit FIRST (supabase/functions/push). The new function asks for the
-- service-only lookups below and falls back to the old ones while they do
-- not exist, so pushes keep working before and after this file runs. Run this
-- file before that deploy and pushes stop until the deploy.
--
-- What it does:
--   1. Push devices. push_targets_for_message / push_targets_for_ring gave
--      the caller the other person's device endpoints and keys, and any
--      signed-in account could call them. The lookups now exist only for the
--      service role (the push Edge Function, after it has checked who is
--      calling); the old ones are closed to accounts.
--   2. Class controls. A teacher turning Messages, Group chats or Calls off
--      for a class was a rule in the app only. The database now refuses the
--      send itself for a student in such a class.
--   3. Profile photos: at most 5 MB, and only image types a browser shows as
--      a picture (no SVG, which can carry script).

-- ============================================================
-- 1. Push devices: lookups for the service role only
-- ============================================================

-- The devices of a message's recipient. Same rule as before, with the sender
-- named by the Edge Function (which has checked the caller's session) in
-- place of auth.uid().
create or replace function public.push_targets_for_message_as(p_sender uuid, p_message uuid)
returns table (endpoint text, p256dh text, auth text, sender_id uuid, sender_name text, body text)
language plpgsql security definer
set search_path = public
as $$
declare m record;
begin
  if p_sender is null then return; end if;
  select dm.sender_id, dm.recipient_id, dm.body into m
  from public.direct_messages dm
  where dm.id = p_message and dm.sender_id = p_sender and dm.created_at > now() - interval '2 minutes';
  if not found or public.push_blocked(m.sender_id, m.recipient_id) then return; end if;
  update public.push_subscriptions s set last_sent_at = now() where s.user_id = m.recipient_id;
  return query
    select s.endpoint, s.p256dh, s.auth, m.sender_id,
           coalesce(nullif(trim(p.display_name), ''), 'Your tutor'), m.body
    from public.push_subscriptions s
    left join public.profiles p on p.id = m.sender_id
    where s.user_id = m.recipient_id;
end;
$$;
revoke all on function public.push_targets_for_message_as(uuid, uuid) from public, anon, authenticated;
grant execute on function public.push_targets_for_message_as(uuid, uuid) to service_role;

-- The devices of someone being rung into a call room. Same rule as before.
create or replace function public.push_targets_for_ring_as(p_sender uuid, p_target uuid, p_room text)
returns table (endpoint text, p256dh text, auth text, caller_name text, members int)
language plpgsql security definer
set search_path = public
as $$
declare ids text[];
begin
  if p_sender is null or p_target is null or p_target = p_sender then return; end if;
  ids := string_to_array(p_room, '--');
  if array_length(ids, 1) is null or array_length(ids, 1) < 2 or array_length(ids, 1) > 8 then return; end if;
  if not (p_sender::text = any(ids) and p_target::text = any(ids)) then return; end if;
  if not (public.profile_is_staff(p_sender) or public.profile_is_staff(p_target)) then return; end if;
  if public.push_blocked(p_sender, p_target) then return; end if;
  -- Calls turned off for the caller's class (part 2).
  if public.class_blocks(p_sender, 'calls') then return; end if;
  update public.push_subscriptions s set last_sent_at = now() where s.user_id = p_target;
  return query
    select s.endpoint, s.p256dh, s.auth,
           coalesce(nullif(trim(p.display_name), ''), 'Your tutor'), array_length(ids, 1)
    from public.push_subscriptions s
    left join public.profiles p on p.id = p_sender
    where s.user_id = p_target;
end;
$$;

-- A push service said a device is gone (404/410): the Edge Function forgets
-- it, whoever it belonged to. Accounts keep forget_push_endpoint, which only
-- forgets their own.
create or replace function public.forget_dead_push_endpoint(p_endpoint text)
returns void
language sql security definer
set search_path = public
as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;
revoke all on function public.forget_dead_push_endpoint(text) from public, anon, authenticated;
grant execute on function public.forget_dead_push_endpoint(text) to service_role;


-- ============================================================
-- 2. Class controls the database keeps
-- ============================================================

-- Is this feature turned off for a class the student is in? Internal: the
-- policies below and the push lookup use it. Accounts ask only about
-- themselves, through my_class_blocks().
create or replace function public.class_blocks(p_user uuid, p_feature text)
returns boolean
language sql security definer stable
set search_path = public
as $$
  select exists (
    select 1
      from public.class_members cm
      join public.class_controls cc on cc.class_id = cm.class_id
     where cm.student_id = p_user
       and p_feature = any (cc.blocked_features)
  );
$$;
revoke all on function public.class_blocks(uuid, text) from public, anon, authenticated;
grant execute on function public.class_blocks(uuid, text) to service_role;

create or replace function public.my_class_blocks(p_feature text)
returns boolean
language sql security definer stable
set search_path = public
as $$
  select auth.uid() is not null and public.class_blocks(auth.uid(), p_feature);
$$;
revoke all on function public.my_class_blocks(text) from public, anon;
grant execute on function public.my_class_blocks(text) to authenticated;

-- The ring lookup above uses class_blocks, so its grants come after it.
revoke all on function public.push_targets_for_ring_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.push_targets_for_ring_as(uuid, uuid, text) to service_role;

-- Restrictive policies: they only ever take away, on top of the contact
-- rules already there (schema-2026-10-03-safety.sql).
drop policy if exists "Class controls: messages off" on public.direct_messages;
create policy "Class controls: messages off"
  on public.direct_messages as restrictive for insert to authenticated
  with check (not public.my_class_blocks('messages'));

drop policy if exists "Class controls: group chats off" on public.group_messages;
create policy "Class controls: group chats off"
  on public.group_messages as restrictive for insert to authenticated
  with check (not public.my_class_blocks('groups'));

-- Rings and call rooms ride on Realtime. Every other topic (Alge Carts
-- lobbies) passes straight through.
drop policy if exists "Class controls: calls off" on realtime.messages;
create policy "Class controls: calls off"
  on realtime.messages as restrictive for insert to authenticated
  with check (
    (realtime.topic() not like 'ring-%' and realtime.topic() not like 'room-%')
    or not public.my_class_blocks('calls')
  );


-- ============================================================
-- 3. Profile photos: size and type
-- ============================================================
update storage.buckets
   set file_size_limit = 5 * 1024 * 1024,
       allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/heic', 'image/heif']
 where id = 'avatars';


-- ============================================================
-- 1, finished: close the old lookups to accounts
-- ============================================================
-- Last, so that a failure above leaves pushes working as before.
revoke all on function public.push_targets_for_message(uuid) from public, anon, authenticated;
revoke all on function public.push_targets_for_ring(uuid, text) from public, anon, authenticated;

notify pgrst, 'reload schema';

-- ============================================================
-- What happened
-- ============================================================
select 'classes with messages, groups or calls off' as what, count(*)::text as n
  from public.class_controls
 where blocked_features && array['messages', 'groups', 'calls']
union all
select 'avatars bucket size limit', coalesce((select file_size_limit::text from storage.buckets where id = 'avatars'), 'no bucket')
union all
select 'accounts may call the old push lookups',
       (has_function_privilege('authenticated', 'public.push_targets_for_message(uuid)', 'execute')
        or has_function_privilege('authenticated', 'public.push_targets_for_ring(uuid, text)', 'execute'))::text;
