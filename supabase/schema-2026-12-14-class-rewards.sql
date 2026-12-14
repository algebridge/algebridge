-- Dec 14 2026: class rewards. A teacher lists perks for their class (a
-- homework pass, picking a seat); students spend Bridgeys on them; the
-- teacher hands each one over in class and marks it given, or declines it.
--
-- Bridgeys live in the student's own saved progress, so the app takes the
-- cost when the request is made, and gives it back when a request is declined
-- or cancelled (claim_class_reward_refunds pays each refund once).
--
-- Both tables are reachable only through the functions below.

-- ---- 1. Tables ---------------------------------------------------

create table if not exists public.class_rewards (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes(id) on delete cascade,
  title      text not null,
  cost       integer not null,
  active     boolean not null default true,
  removed    boolean not null default false,
  created_at timestamptz not null default now(),
  constraint class_rewards_title_check check (char_length(btrim(title)) between 1 and 60),
  constraint class_rewards_cost_check check (cost between 1 and 5000)
);
create index if not exists class_rewards_class_idx on public.class_rewards (class_id, created_at);

create table if not exists public.class_reward_requests (
  id          uuid primary key default gen_random_uuid(),
  reward_id   uuid references public.class_rewards(id) on delete set null,
  class_id    uuid not null references public.classes(id) on delete cascade,
  student_id  uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  cost        integer not null,
  charged     boolean not null default true,
  status      text not null default 'pending',
  created_at  timestamptz not null default now(),
  decided_at  timestamptz,
  refunded_at timestamptz,
  constraint class_reward_requests_status_check check (status in ('pending', 'given', 'declined', 'cancelled'))
);
create index if not exists class_reward_requests_class_idx on public.class_reward_requests (class_id, status, created_at desc);
create index if not exists class_reward_requests_student_idx on public.class_reward_requests (student_id, created_at desc);

alter table public.class_rewards         enable row level security;
alter table public.class_reward_requests enable row level security;
revoke all on table public.class_rewards, public.class_reward_requests from anon, authenticated;

-- ---- 2. Reading the list ------------------------------------------------
-- The teacher sees every reward that is not removed; a student in the class
-- sees the ones that are on.

create or replace function public.class_rewards_for(p_class uuid)
returns table (id uuid, title text, cost integer, active boolean)
language plpgsql security definer stable
set search_path = public
as $$
#variable_conflict use_column
declare
  teacher boolean := public.is_class_teacher(p_class);
begin
  if not teacher and not public.is_class_member(p_class) then
    return;
  end if;
  return query
    select r.id, r.title, r.cost, r.active
      from public.class_rewards r
     where r.class_id = p_class and not r.removed and (teacher or r.active)
     order by r.cost, r.created_at;
end;
$$;

-- ---- 3. The teacher's list ----------------------------------------------
-- p_id null adds a reward; otherwise it changes one. p_removed hides it for
-- good (requests keep their own copy of the title and cost).

create or replace function public.save_class_reward(
  p_class uuid, p_id uuid, p_title text, p_cost integer, p_active boolean, p_removed boolean default false)
returns uuid
language plpgsql security definer volatile
set search_path = public
as $$
declare
  t   text := btrim(coalesce(p_title, ''));
  rid uuid;
begin
  if not public.is_class_teacher(p_class) then
    raise exception 'Only this class''s teacher can change its rewards' using errcode = '42501';
  end if;
  if char_length(t) not between 1 and 60 then
    raise exception 'Give the reward a name of up to 60 letters' using errcode = '22023';
  end if;
  if p_cost is null or p_cost not between 1 and 5000 then
    raise exception 'A price is 1 to 5000 Bridgeys' using errcode = '22023';
  end if;
  if p_id is null then
    if (select count(*) from public.class_rewards r where r.class_id = p_class and not r.removed) >= 12 then
      raise exception 'A class can have 12 rewards' using errcode = '22023';
    end if;
    insert into public.class_rewards (class_id, title, cost, active)
    values (p_class, t, p_cost, coalesce(p_active, true))
    returning id into rid;
    return rid;
  end if;
  update public.class_rewards r
     set title = t, cost = p_cost, active = coalesce(p_active, r.active), removed = coalesce(p_removed, false)
   where r.id = p_id and r.class_id = p_class
  returning r.id into rid;
  return rid;
end;
$$;

-- ---- 4. A student asks for one --------------------------------------------

create or replace function public.request_class_reward(p_reward uuid, p_charged boolean default true)
returns jsonb
language plpgsql security definer volatile
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  r   public.class_rewards%rowtype;
  rid uuid;
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  select * into r from public.class_rewards where id = p_reward;
  if r.id is null or r.removed or not r.active
     or not exists (select 1 from public.class_members m where m.class_id = r.class_id and m.student_id = uid) then
    raise exception 'That reward is no longer on offer' using errcode = '22023';
  end if;
  -- Three waiting at once per class keeps a teacher's list short.
  if (select count(*) from public.class_reward_requests q
       where q.class_id = r.class_id and q.student_id = uid and q.status = 'pending') >= 3 then
    raise exception 'You have 3 rewards waiting for your teacher already' using errcode = '22023';
  end if;
  insert into public.class_reward_requests (reward_id, class_id, student_id, title, cost, charged)
  values (r.id, r.class_id, uid, r.title, r.cost, coalesce(p_charged, true))
  returning id into rid;
  return jsonb_build_object('id', rid, 'title', r.title, 'cost', r.cost);
end;
$$;

-- ---- 5. Requests: the student's own, the teacher's class ----------------

create or replace function public.my_class_reward_requests(p_class uuid)
returns table (id uuid, title text, cost integer, status text, created_at timestamptz, decided_at timestamptz)
language sql security definer stable
set search_path = public
as $$
  select q.id, q.title, q.cost, q.status, q.created_at, q.decided_at
    from public.class_reward_requests q
   where q.class_id = p_class and q.student_id = auth.uid()
     and (q.status = 'pending' or q.created_at > now() - interval '30 days')
   order by q.created_at desc
   limit 20;
$$;

create or replace function public.class_reward_requests_for(p_class uuid)
returns table (id uuid, student_id uuid, student_name text, title text, cost integer, status text,
               created_at timestamptz, decided_at timestamptz)
language plpgsql security definer stable
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_class_teacher(p_class) then
    return;
  end if;
  return query
    select q.id, q.student_id, coalesce(nullif(btrim(p.display_name), ''), 'A student'),
           q.title, q.cost, q.status, q.created_at, q.decided_at
      from public.class_reward_requests q
      left join public.profiles p on p.id = q.student_id
     where q.class_id = p_class
       and q.student_id in (select m.student_id from public.class_members m where m.class_id = p_class)
       and (q.status = 'pending' or q.decided_at > now() - interval '14 days')
     order by (q.status = 'pending') desc, coalesce(q.decided_at, q.created_at) desc
     limit 100;
end;
$$;

-- ---- 6. Deciding, cancelling, refunds ------------------------------------

create or replace function public.decide_class_reward(p_request uuid, p_status text)
returns boolean
language plpgsql security definer volatile
set search_path = public
as $$
declare
  cid uuid;
begin
  if p_status not in ('given', 'declined') then
    raise exception 'Mark it given or declined' using errcode = '22023';
  end if;
  select q.class_id into cid from public.class_reward_requests q where q.id = p_request;
  if cid is null or not public.is_class_teacher(cid) then
    raise exception 'Only this class''s teacher can do that' using errcode = '42501';
  end if;
  update public.class_reward_requests q
     set status = p_status, decided_at = now()
   where q.id = p_request and q.status = 'pending';
  return found;
end;
$$;

create or replace function public.cancel_class_reward(p_request uuid)
returns boolean
language plpgsql security definer volatile
set search_path = public
as $$
begin
  update public.class_reward_requests q
     set status = 'cancelled', decided_at = now()
   where q.id = p_request and q.student_id = auth.uid() and q.status = 'pending';
  return found;
end;
$$;

-- Bridgeys to give back: declined or cancelled requests that took Bridgeys,
-- each paid once.
create or replace function public.claim_class_reward_refunds()
returns integer
language plpgsql security definer volatile
set search_path = public
as $$
declare
  total integer;
begin
  -- A request still waiting when its student left the class (or the class
  -- was closed) can never be handed over, so it is cancelled and given back.
  update public.class_reward_requests q
     set status = 'cancelled', decided_at = now()
   where q.student_id = auth.uid() and q.status = 'pending'
     and not exists (select 1 from public.class_members m
                      where m.class_id = q.class_id and m.student_id = q.student_id);
  with back as (
    update public.class_reward_requests q
       set refunded_at = now()
     where q.student_id = auth.uid() and q.charged and q.refunded_at is null
       and q.status in ('declined', 'cancelled')
    returning q.cost
  )
  select coalesce(sum(cost), 0)::integer into total from back;
  return total;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.class_rewards_for(uuid)',
    'public.save_class_reward(uuid, uuid, text, integer, boolean, boolean)',
    'public.request_class_reward(uuid, boolean)',
    'public.my_class_reward_requests(uuid)',
    'public.class_reward_requests_for(uuid)',
    'public.decide_class_reward(uuid, text)',
    'public.cancel_class_reward(uuid)',
    'public.claim_class_reward_refunds()'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
