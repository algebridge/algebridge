-- Dec 14 2026: invite links and where sign-ups come from.
--
-- 1. Every account can get one invite code (my_referral_code). A link with
--    ?r=<code> is remembered by the browser; when that browser makes a new
--    account, record_referral ties the two accounts together.
-- 2. A referral counts once the new friend finishes their first skill
--    (leaderboard_stats.completed_skills, saved by the app for every student),
--    so an empty account made to farm Bridgeys earns nothing.
-- 3. claim_referral_rewards pays each counted referral once: 100 Bridgeys to
--    the person who invited, at most 5 friends in any 7 days (the rest wait
--    and pay later), and 50 to the friend. Bridgeys live in the student's own
--    saved progress, so the app adds what this returns.
-- 4. admin_user_rows gains signup_source (from the auth metadata the app
--    writes at sign-up), referred_by, and each account's invite counts.
--
-- Nothing here is readable through the API except through these functions.

-- ---- 1. Tables ---------------------------------------------------

create table if not exists public.referral_codes (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  code       text not null unique,
  created_at timestamptz not null default now(),
  constraint referral_codes_code_check check (code ~ '^[a-z0-9]{6,12}$')
);

create table if not exists public.referrals (
  referred_id      uuid primary key references auth.users(id) on delete cascade,
  referrer_id      uuid not null references auth.users(id) on delete cascade,
  created_at       timestamptz not null default now(),
  qualified_at     timestamptz,
  referrer_paid_at timestamptz,
  referred_paid_at timestamptz,
  constraint referrals_not_self check (referrer_id <> referred_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id, created_at desc);

alter table public.referral_codes enable row level security;
alter table public.referrals      enable row level security;
revoke all on table public.referral_codes, public.referrals from anon, authenticated;

-- ---- 2. My invite code ---------------------------------------------

create or replace function public.my_referral_code()
returns text
language plpgsql security definer volatile
set search_path = public
as $$
declare
  uid  uuid := auth.uid();
  c    text;
  i    integer := 0;
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  select code into c from public.referral_codes where user_id = uid;
  if c is not null then
    return c;
  end if;
  loop
    i := i + 1;
    c := substr(md5(gen_random_uuid()::text), 1, 8);
    begin
      insert into public.referral_codes (user_id, code) values (uid, c);
      return c;
    exception when unique_violation then
      -- Either the code was taken (try another) or this account got one in a
      -- race (return it).
      select code into c from public.referral_codes where user_id = uid;
      if c is not null then
        return c;
      end if;
      if i >= 5 then
        raise;
      end if;
    end;
  end loop;
end;
$$;

-- ---- 3. Recording who invited a new account --------------------------

create or replace function public.record_referral(p_code text)
returns boolean
language plpgsql security definer volatile
set search_path = public, auth
as $$
declare
  uid      uuid := auth.uid();
  made     timestamptz;
  inviter  uuid;
  inviter_made timestamptz;
begin
  if uid is null or p_code is null or p_code !~ '^[a-z0-9]{6,12}$' then
    return false;
  end if;
  select u.created_at into made from auth.users u where u.id = uid;
  -- Only a brand new account can say who invited it.
  if made is null or made < now() - interval '2 days' then
    return false;
  end if;
  select rc.user_id into inviter from public.referral_codes rc where rc.code = p_code;
  if inviter is null or inviter = uid then
    return false;
  end if;
  select u.created_at into inviter_made from auth.users u where u.id = inviter;
  if inviter_made is null or inviter_made >= made then
    return false;
  end if;
  -- A generous daily ceiling per inviter, so a leaked code cannot flood.
  if (select count(*) from public.referrals r
       where r.referrer_id = inviter and r.created_at > now() - interval '1 day') >= 30 then
    return false;
  end if;
  insert into public.referrals (referred_id, referrer_id) values (uid, inviter)
  on conflict (referred_id) do nothing;
  return found;
end;
$$;

-- ---- 4. What my invites have done ------------------------------------

create or replace function public.referral_status()
returns jsonb
language plpgsql security definer stable
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return null;
  end if;
  return jsonb_build_object(
    'code',     (select code from public.referral_codes where user_id = uid),
    'joined',   (select count(*) from public.referrals r where r.referrer_id = uid),
    'counted',  (select count(*) from public.referrals r
                   join public.leaderboard_stats ls on ls.user_id = r.referred_id
                  where r.referrer_id = uid and (r.qualified_at is not null or ls.completed_skills >= 1)),
    'paid',     (select count(*) from public.referrals r where r.referrer_id = uid and r.referrer_paid_at is not null),
    'invited',  exists (select 1 from public.referrals r where r.referred_id = uid),
    'welcome_paid', exists (select 1 from public.referrals r where r.referred_id = uid and r.referred_paid_at is not null)
  );
end;
$$;

-- ---- 5. Paying out ------------------------------------------------------

create or replace function public.claim_referral_rewards()
returns jsonb
language plpgsql security definer volatile
set search_path = public
as $$
declare
  uid        uuid := auth.uid();
  per_friend constant integer := 100;
  welcome    constant integer := 50;
  week_cap   constant integer := 5;
  room       integer;
  friends    integer := 0;
  got_welcome boolean := false;
begin
  if uid is null then
    return jsonb_build_object('bridgeys', 0, 'friends', 0, 'welcome', false);
  end if;

  -- A referral counts once the friend has finished a skill.
  update public.referrals r
     set qualified_at = now()
   where r.qualified_at is null
     and (r.referrer_id = uid or r.referred_id = uid)
     and exists (select 1 from public.leaderboard_stats ls
                  where ls.user_id = r.referred_id and ls.completed_skills >= 1);

  -- The inviter: oldest counted referrals first, within this week's room.
  room := week_cap - (select count(*) from public.referrals r
                       where r.referrer_id = uid and r.referrer_paid_at > now() - interval '7 days');
  if room > 0 then
    with pay as (
      select r.referred_id from public.referrals r
       where r.referrer_id = uid and r.qualified_at is not null and r.referrer_paid_at is null
       order by r.qualified_at, r.created_at
       limit room
       for update
    )
    update public.referrals r set referrer_paid_at = now()
      from pay where r.referred_id = pay.referred_id;
    get diagnostics friends = row_count;
  end if;

  -- The friend: a welcome gift for finishing that first skill.
  update public.referrals r set referred_paid_at = now()
   where r.referred_id = uid and r.qualified_at is not null and r.referred_paid_at is null;
  got_welcome := found;

  return jsonb_build_object(
    'bridgeys', friends * per_friend + case when got_welcome then welcome else 0 end,
    'friends',  friends,
    'welcome',  got_welcome
  );
end;
$$;

revoke all on function public.my_referral_code()       from public, anon;
revoke all on function public.record_referral(text)    from public, anon;
revoke all on function public.referral_status()        from public, anon;
revoke all on function public.claim_referral_rewards() from public, anon;
grant execute on function public.my_referral_code()       to authenticated;
grant execute on function public.record_referral(text)    to authenticated;
grant execute on function public.referral_status()        to authenticated;
grant execute on function public.claim_referral_rewards() to authenticated;

-- ---- 6. The admin list -----------------------------------------------
-- Same columns as schema-2026-12-14-signup-as.sql plus four at the end.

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
  school_name text,
  signup_source text,
  referred_by text,
  invites_joined integer,
  invites_counted integer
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
           left(nullif(btrim(u.raw_user_meta_data->>'school_name'), ''), 120) as school_name,
           case when u.raw_user_meta_data->>'signup_source' ~ '^[a-z0-9.-]{1,80}$'
                then u.raw_user_meta_data->>'signup_source' end as signup_source,
           (select coalesce(nullif(btrim(rp.display_name), ''), 'Someone')
              from public.referrals r join public.profiles rp on rp.id = r.referrer_id
             where r.referred_id = p.id) as referred_by,
           (select count(*)::integer from public.referrals r where r.referrer_id = p.id) as invites_joined,
           (select count(*)::integer from public.referrals r
             where r.referrer_id = p.id and r.qualified_at is not null) as invites_counted
    from public.profiles p
    left join auth.users u on u.id = p.id
    order by p.last_seen_at desc nulls last;
end;
$$;
revoke all on function public.admin_user_rows() from public, anon;
grant execute on function public.admin_user_rows() to authenticated;
