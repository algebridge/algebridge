-- Dec 21 2026: an admin approves each teacher.
--
-- Until now anyone holding the shared teacher code could make a teacher
-- account, and that code went out in outreach emails. A teacher account can
-- make classes and read the names, emails and progress of the students in
-- them, so claim_role no longer takes a code for it. set_user_role (admins
-- only, schema-safety-2026-09.sql) is the one way to become a teacher.
--
-- Teachers who already have the role keep it. The tutor code works as before.
-- The old teacher code stays in role_codes and opens nothing.
--
-- Run it right after the app update is live: the app before it sends a
-- teacher's code to claim_role, and would show them this refusal.
-- Running it twice is fine.

create or replace function public.claim_role(target_role text, code text default null)
returns json
language plpgsql security definer
set search_path = public, auth
as $$
declare
  me    uuid := auth.uid();
  wrong integer;
begin
  if me is null then raise exception 'You must be signed in'; end if;
  if target_role not in ('student', 'teacher', 'tutor') then raise exception 'Unknown role'; end if;
  if target_role = 'teacher' and not public.is_admin() then
    raise exception 'A person at Algebridge approves each teacher account. Ask for yours on the account page.' using errcode = '42501';
  end if;
  if target_role = 'tutor' and not public.is_admin() then
    select count(*) into wrong
      from public.role_code_attempts a
     where a.user_id = me and a.at > now() - interval '1 hour';
    if wrong >= 5 then
      raise exception 'Too many wrong access codes. Try again in an hour.' using errcode = '54000';
    end if;
    -- Qualified as claim_role.code: a bare `code` collides with role_codes.code.
    if not exists (select 1 from public.role_codes rc where rc.role = target_role and rc.code = coalesce(claim_role.code, '')) then
      insert into public.role_code_attempts (user_id) values (me);
      if random() < 0.05 then
        delete from public.role_code_attempts a where a.at < now() - interval '1 day';
      end if;
      perform set_config('response.status', '400', true);
      return json_build_object(
        'code', 'P0001',
        'message', format('That access code is not valid for the %s role.', target_role),
        'details', null,
        'hint', null);
    end if;
  end if;
  update public.profiles set role = target_role where id = me;
  if target_role = 'tutor' then perform public.join_all_tutors_group(); end if;
  return to_json(target_role);
end;
$$;
revoke all on function public.claim_role(text, text) from public, anon;
grant execute on function public.claim_role(text, text) to authenticated;

-- "Not a teacher" in the admin console. The answer given at sign-up is what
-- puts an account on the waiting list, so this sets it back to student. The
-- account keeps its role and everything in it, and can ask again.
create or replace function public.decline_teacher(target uuid)
returns void
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  update auth.users
     set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"signed_up_as":"student"}'::jsonb
   where id = target
     and raw_user_meta_data->>'signed_up_as' = 'teacher';
end;
$$;
revoke all on function public.decline_teacher(uuid) from public, anon;
grant execute on function public.decline_teacher(uuid) to authenticated;

notify pgrst, 'reload schema';
