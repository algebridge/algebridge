-- Dec 14 2026: class rewards. A teacher lists perks for their class (a
-- homework pass, picking a seat); students spend Bridgeys on them; the
-- teacher hands each one over in class and marks it given, or declines it.
--
-- Bridgeys live in the student's own saved progress, so the app takes the
-- cost when the request is made, and gives it back when a request is declined
-- or cancelled (claim_class_reward_refunds pays each refund once).
--
-- Every class starts with the full list of ideas on (seeded the first time
-- its rewards are read); the teacher turns off what they do not want. Class
-- goals are rewards the whole class chips in for: each gift is kept, the
-- goal fills, and the teacher hands it over or declines it (gifts go back).
--
-- Also: class_controls.blocked_games, the arcade games a teacher turns off.
--
-- The tables are reachable only through the functions below.

-- ---- 1. Tables ---------------------------------------------------

create table if not exists public.class_rewards (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes(id) on delete cascade,
  title      text not null,
  cost       integer not null,
  kind       text not null default 'student',
  idea       boolean not null default false,
  active     boolean not null default true,
  removed    boolean not null default false,
  raised     integer not null default 0,
  round      integer not null default 1,
  created_at timestamptz not null default now(),
  constraint class_rewards_title_check check (char_length(btrim(title)) between 1 and 60),
  constraint class_rewards_cost_check check (cost between 1 and 20000),
  constraint class_rewards_kind_check check (kind in ('student', 'class')),
  constraint class_rewards_raised_check check (raised >= 0)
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
  for_class   boolean not null default false,
  round       integer,
  status      text not null default 'pending',
  created_at  timestamptz not null default now(),
  decided_at  timestamptz,
  refunded_at timestamptz,
  constraint class_reward_requests_status_check check (status in ('pending', 'given', 'declined', 'cancelled'))
);
create index if not exists class_reward_requests_class_idx on public.class_reward_requests (class_id, status, created_at desc);
create index if not exists class_reward_requests_student_idx on public.class_reward_requests (student_id, created_at desc);

-- One student's Bridgeys toward one round of a class goal.
create table if not exists public.class_reward_gifts (
  id          uuid primary key default gen_random_uuid(),
  reward_id   uuid not null references public.class_rewards(id) on delete cascade,
  class_id    uuid not null references public.classes(id) on delete cascade,
  student_id  uuid not null references auth.users(id) on delete cascade,
  round       integer not null,
  amount      integer not null,
  returned    boolean not null default false,
  refunded_at timestamptz,
  created_at  timestamptz not null default now(),
  constraint class_reward_gifts_amount_check check (amount > 0)
);
create index if not exists class_reward_gifts_reward_idx on public.class_reward_gifts (reward_id, round);
create index if not exists class_reward_gifts_student_idx on public.class_reward_gifts (student_id) where returned and refunded_at is null;

alter table public.class_rewards         enable row level security;
alter table public.class_reward_requests enable row level security;
alter table public.class_reward_gifts    enable row level security;
revoke all on table public.class_rewards, public.class_reward_requests, public.class_reward_gifts from anon, authenticated;

alter table public.class_controls add column if not exists blocked_games text[] not null default '{}';

-- ---- 2. The starting list, and reading it ------------------------------
-- The same ideas as REWARD_IDEAS in src/lib/class-rewards.ts. A class gets
-- them once, the first time its rewards are read; a class that has any row
-- (even a removed one) is never seeded again.

create or replace function public.seed_class_rewards(p_class uuid)
returns void
language plpgsql security definer volatile
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('class_rewards:' || p_class::text));
  if exists (select 1 from public.class_rewards r where r.class_id = p_class) then
    return;
  end if;
  insert into public.class_rewards (class_id, title, cost, kind, idea, created_at)
  select p_class, v.title, v.cost, v.kind, true, now() + (v.n * interval '1 microsecond')
    from (values
      (1, 'Music for the whole period', 1150, 'class'),
      (2, 'Five minutes of free time for everyone', 1400, 'class'),
      (3, 'Hat day for the whole class', 1400, 'class'),
      (4, 'Class picks the brain break all week', 1700, 'class'),
      (5, 'Review game day', 2300, 'class'),
      (6, 'Everyone picks their seat for a day', 2300, 'class'),
      (7, 'Class outside for a period', 2900, 'class'),
      (8, 'No homework for one night', 3500, 'class'),
      (9, 'Movie or video day', 4600, 'class'),
      (10, 'Snack party', 4600, 'class'),
      (11, 'Pizza party', 6900, 'class'),
      (12, 'Music while you work', 115, 'student'),
      (13, 'Pick the brain break', 115, 'student'),
      (14, 'Wear a hat in class', 140, 'student'),
      (15, 'Earbuds in during work time', 175, 'student'),
      (16, 'Five minutes of free time', 175, 'student'),
      (17, 'Be the class DJ for the day', 230, 'student'),
      (18, 'Choose the class game', 230, 'student'),
      (19, 'Pick a dance the teacher has to try', 290, 'student'),
      (20, 'Pick your seat for a day', 175, 'student'),
      (21, 'Sit in the comfy chair', 175, 'student'),
      (22, 'Choose your group partner', 175, 'student'),
      (23, 'Use the teacher''s chair for a day', 230, 'student'),
      (24, 'Sit at the teacher''s desk', 290, 'student'),
      (25, 'Sit with a friend for a week', 460, 'student'),
      (26, 'Extra hall pass', 115, 'student'),
      (27, 'Swap one homework problem', 115, 'student'),
      (28, 'Skip one homework problem', 175, 'student'),
      (29, 'One-day late pass', 230, 'student'),
      (30, 'Retry one quiz question', 230, 'student'),
      (31, '50/50 on one test question', 290, 'student'),
      (32, '5 extra credit points', 290, 'student'),
      (33, 'Homework pass', 350, 'student'),
      (34, 'Drop your lowest homework score', 575, 'student'),
      (35, 'Write the warm-up on the board', 90, 'student'),
      (36, 'Teacher''s helper for a day', 140, 'student'),
      (37, 'Host the review game', 230, 'student'),
      (38, 'Teach the class for 5 minutes', 350, 'student'),
      (39, 'Sign the class wall of fame', 70, 'student'),
      (40, 'A good-news note home', 90, 'student'),
      (41, 'A good-news call home', 140, 'student'),
      (42, 'Keep the class trophy for a week', 230, 'student'),
      (43, 'Pick a sticker', 60, 'student'),
      (44, 'A fun pencil or gel pen', 70, 'student'),
      (45, 'Chew gum in class', 90, 'student'),
      (46, 'Pick from the snack box', 115, 'student'),
      (47, 'Snack during class', 140, 'student'),
      (48, 'Hot chocolate', 175, 'student'),
      (49, 'Pick from the prize box', 175, 'student')
    ) as v(n, title, cost, kind);
end;
$$;

-- The teacher sees every reward that is not removed; a student in the class
-- sees the ones that are on. For a class goal: what is raised so far this
-- round, the caller's own share of it, and whether a filled one waits for
-- the teacher.
create or replace function public.class_rewards_for(p_class uuid)
returns table (id uuid, title text, cost integer, active boolean, kind text, custom boolean,
               raised integer, mine integer, waiting boolean)
language plpgsql security definer volatile
set search_path = public
as $$
#variable_conflict use_column
declare
  teacher boolean := public.is_class_teacher(p_class);
begin
  if not teacher and not public.is_class_member(p_class) then
    return;
  end if;
  perform public.seed_class_rewards(p_class);
  return query
    select r.id, r.title, r.cost, r.active, r.kind, not r.idea, r.raised,
           coalesce((select sum(g.amount) from public.class_reward_gifts g
                      where g.reward_id = r.id and g.round = r.round and g.student_id = auth.uid()), 0)::integer,
           exists (select 1 from public.class_reward_requests q
                    where q.reward_id = r.id and q.for_class and q.status = 'pending')
      from public.class_rewards r
     where r.class_id = p_class and not r.removed and (teacher or r.active)
     order by (r.kind = 'class') desc, r.cost, r.created_at;
end;
$$;

-- ---- 3. The teacher's list ----------------------------------------------
-- p_id null adds the teacher's own reward; otherwise it changes one.
-- p_removed takes away one of the teacher's own (the starting ideas can only
-- be turned off). Requests keep their own copy of the title and cost.

create or replace function public.save_class_reward(
  p_class uuid, p_id uuid, p_title text, p_cost integer, p_active boolean,
  p_removed boolean default false, p_kind text default 'student')
returns uuid
language plpgsql security definer volatile
set search_path = public
as $$
declare
  t   text := btrim(coalesce(p_title, ''));
  rid uuid;
  r   public.class_rewards%rowtype;
begin
  if not public.is_class_teacher(p_class) then
    raise exception 'Only this class''s teacher can change its rewards' using errcode = '42501';
  end if;
  if char_length(t) not between 1 and 60 then
    raise exception 'Give the reward a name of up to 60 letters' using errcode = '22023';
  end if;
  if p_cost is null or p_cost not between 1 and 20000 then
    raise exception 'A price is 1 to 20000 Bridgeys' using errcode = '22023';
  end if;
  if p_id is null then
    perform public.seed_class_rewards(p_class);
    if (select count(*) from public.class_rewards x where x.class_id = p_class and not x.removed and not x.idea) >= 30 then
      raise exception 'A class can have 30 rewards of its own' using errcode = '22023';
    end if;
    insert into public.class_rewards (class_id, title, cost, kind, active)
    values (p_class, t, p_cost, case when p_kind = 'class' then 'class' else 'student' end, coalesce(p_active, true))
    returning id into rid;
    return rid;
  end if;
  select * into r from public.class_rewards x where x.id = p_id and x.class_id = p_class for update;
  if r.id is null then
    return null;
  end if;
  if coalesce(p_removed, false) and not r.idea then
    -- A goal taken away mid-round gives its gifts back.
    update public.class_reward_gifts g set returned = true
     where g.reward_id = r.id and g.round = r.round and not g.returned;
    update public.class_rewards x set removed = true, active = false, raised = 0, round = r.round + 1
     where x.id = r.id;
    return r.id;
  end if;
  update public.class_rewards x
     set title = case when r.idea then r.title else t end,
         cost = greatest(p_cost, r.raised + 1),
         active = coalesce(p_active, r.active)
   where x.id = r.id;
  return r.id;
end;
$$;

-- Many on/off and price changes at once, from the Controls tab's one Save
-- button: [{"id": ..., "active": true, "cost": 115}, ...].
create or replace function public.set_class_rewards(p_class uuid, p_changes jsonb)
returns integer
language plpgsql security definer volatile
set search_path = public
as $$
declare
  c jsonb;
  n integer := 0;
begin
  if not public.is_class_teacher(p_class) then
    raise exception 'Only this class''s teacher can change its rewards' using errcode = '42501';
  end if;
  if jsonb_typeof(p_changes) <> 'array' or jsonb_array_length(p_changes) > 200 then
    raise exception 'Send a list of changes' using errcode = '22023';
  end if;
  for c in select * from jsonb_array_elements(p_changes) loop
    update public.class_rewards x
       set active = coalesce((c->>'active')::boolean, x.active),
           cost = case when (c->>'cost') is null then x.cost
                       else greatest(least(greatest((c->>'cost')::integer, 1), 20000), x.raised + 1) end
     where x.id = (c->>'id')::uuid and x.class_id = p_class and not x.removed;
    if found then n := n + 1; end if;
  end loop;
  return n;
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
  if r.id is null or r.removed or not r.active or r.kind <> 'student'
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

-- ---- 4b. Chipping in to a class goal ------------------------------------
-- Takes up to what the goal still needs and says how much it took (the app
-- took p_amount from the student and gives back the rest). The gift that
-- fills the goal opens a request for the teacher and starts the next round.

create or replace function public.chip_in_class_goal(p_reward uuid, p_amount integer)
returns jsonb
language plpgsql security definer volatile
set search_path = public
as $$
declare
  uid   uuid := auth.uid();
  r     public.class_rewards%rowtype;
  taken integer;
  done  boolean := false;
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > 20000 then
    raise exception 'Chip in 1 Bridgey or more' using errcode = '22023';
  end if;
  select * into r from public.class_rewards where id = p_reward for update;
  if r.id is null or r.removed or not r.active or r.kind <> 'class'
     or not exists (select 1 from public.class_members m where m.class_id = r.class_id and m.student_id = uid) then
    raise exception 'That class goal is no longer on' using errcode = '22023';
  end if;
  taken := least(p_amount, r.cost - r.raised);
  insert into public.class_reward_gifts (reward_id, class_id, student_id, round, amount)
  values (r.id, r.class_id, uid, r.round, taken);
  if r.raised + taken >= r.cost then
    done := true;
    insert into public.class_reward_requests (reward_id, class_id, student_id, title, cost, charged, for_class, round)
    values (r.id, r.class_id, uid, r.title, r.cost, false, true, r.round);
    update public.class_rewards x set raised = 0, round = r.round + 1 where x.id = r.id;
  else
    update public.class_rewards x set raised = r.raised + taken where x.id = r.id;
  end if;
  return jsonb_build_object('taken', taken, 'reached', done,
                            'raised', case when done then 0 else r.raised + taken end, 'cost', r.cost);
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
   where q.class_id = p_class and q.student_id = auth.uid() and not q.for_class
     and (q.status = 'pending' or q.created_at > now() - interval '30 days')
   order by q.created_at desc
   limit 20;
$$;

create or replace function public.class_reward_requests_for(p_class uuid)
returns table (id uuid, student_id uuid, student_name text, title text, cost integer, status text,
               created_at timestamptz, decided_at timestamptz, for_class boolean)
language plpgsql security definer stable
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_class_teacher(p_class) then
    return;
  end if;
  return query
    select q.id, q.student_id,
           case when q.for_class then 'Whole class' else coalesce(nullif(btrim(p.display_name), ''), 'A student') end,
           q.title, q.cost, q.status, q.created_at, q.decided_at, q.for_class
      from public.class_reward_requests q
      left join public.profiles p on p.id = q.student_id
     where q.class_id = p_class
       and (q.for_class or q.student_id in (select m.student_id from public.class_members m where m.class_id = p_class))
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
  req public.class_reward_requests%rowtype;
begin
  if p_status not in ('given', 'declined') then
    raise exception 'Mark it given or declined' using errcode = '22023';
  end if;
  select q.class_id into cid from public.class_reward_requests q where q.id = p_request;
  if cid is null or not public.is_class_teacher(cid) then
    raise exception 'Only this class''s teacher can do that' using errcode = '42501';
  end if;
  update public.class_reward_requests x
     set status = p_status, decided_at = now()
   where x.id = p_request and x.status = 'pending'
  returning * into req;
  if req.id is null then
    return false;
  end if;
  if req.for_class and p_status = 'declined' then
    update public.class_reward_gifts g set returned = true
     where g.reward_id = req.reward_id and g.round = req.round and not g.returned;
  end if;
  return true;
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
   where q.id = p_request and q.student_id = auth.uid() and q.status = 'pending' and not q.for_class;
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
  gifts integer;
begin
  -- A request still waiting when its student left the class (or the class
  -- was closed) can never be handed over, so it is cancelled and given back.
  update public.class_reward_requests q
     set status = 'cancelled', decided_at = now()
   where q.student_id = auth.uid() and q.status = 'pending' and not q.for_class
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
  -- Gifts to a class goal that was declined or taken away.
  with back as (
    update public.class_reward_gifts g
       set refunded_at = now()
     where g.student_id = auth.uid() and g.returned and g.refunded_at is null
    returning g.amount
  )
  select coalesce(sum(amount), 0)::integer into gifts from back;
  return total + gifts;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.class_rewards_for(uuid)',
    'public.save_class_reward(uuid, uuid, text, integer, boolean, boolean, text)',
    'public.set_class_rewards(uuid, jsonb)',
    'public.chip_in_class_goal(uuid, integer)',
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
  -- The seeding helper is only called by the functions above.
  revoke all on function public.seed_class_rewards(uuid) from public, anon, authenticated;
end;
$$;
