-- Dec 14 2026: who signs up. The login page now asks "I am a Student /
-- Teacher / Parent / Tutor" and keeps the answer in the auth user's metadata
-- (signed_up_as, and school_name for a teacher waiting for a check). The
-- answer grants nothing: role stays student until a code or an admin changes
-- it. This only lets the admin console read the answer back.
--
-- Same columns as the 2026-09-22 version plus two at the end, so an app
-- without this change keeps working against it.

drop function if exists public.admin_user_rows();
create or replace function public.admin_user_rows()
returns table (
  id uuid,
  email text,
  display_name text,
  role text,
  avatar_url text,
  created_at timestamptz,
  last_seen_at timestamptz,
  is_admin boolean,
  unlimited_bridgeys boolean,
  signed_up_as text,
  school_name text
)
language plpgsql security definer stable
set search_path = public, auth
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return query
    select p.id, p.email, p.display_name, p.role, p.avatar_url,
           p.created_at, p.last_seen_at,
           exists (select 1 from public.admins a where a.user_id = p.id) as is_admin,
           p.unlimited_bridgeys,
           case when u.raw_user_meta_data->>'signed_up_as' in ('student', 'teacher', 'parent', 'tutor')
                then u.raw_user_meta_data->>'signed_up_as' end as signed_up_as,
           left(nullif(btrim(u.raw_user_meta_data->>'school_name'), ''), 120) as school_name
    from public.profiles p
    left join auth.users u on u.id = p.id
    order by p.last_seen_at desc nulls last;
end;
$$;
revoke all on function public.admin_user_rows() from public;
grant execute on function public.admin_user_rows() to authenticated;
