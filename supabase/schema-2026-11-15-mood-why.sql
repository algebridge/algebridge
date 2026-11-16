-- Why a student is frustrated or bored (Nov 15 2026).
--
-- Right after a student taps Frustrated or Bored on the mood card, the card asks
-- why, with fixed choices. Each answer is one 'mood_why' row: the mood (1 or 2)
-- as value, the reason key as label. No free text is stored, same as the mood.
--
-- Safe to run more than once. Until it runs, the app sends the rows and
-- record_learning_event drops them, and the admin page shows no reasons.

-- 1. Allow the new name in the table.
alter table public.learning_events drop constraint if exists learning_events_name_check;
alter table public.learning_events add constraint learning_events_name_check check (name in (
  'problem_attempt', 'problem_skip', 'skill_time', 'archie_open', 'archie_message',
  'game_start', 'game_end', 'mood', 'mood_dismiss', 'mood_why'
));

-- 2. Recording: the Nov 3 hardening version, with 'mood_why' added.
create or replace function public.record_learning_event(
  p_visitor uuid,
  p_role    text,
  p_name    text,
  p_course  text default null,
  p_unit    text default null,
  p_skill   text default null,
  p_label   text default null,
  p_value   numeric default null,
  p_ok      boolean default null,
  p_first   boolean default null,
  p_n       integer default null
)
returns void
language plpgsql security definer volatile
set search_path = public
as $$
declare
  d     date := public.traffic_today();
  slug  constant text := '^[a-z0-9_-]{1,60}$';
  today_rows integer;
begin
  if p_visitor is null
     or p_name is null or p_name not in (
       'problem_attempt', 'problem_skip', 'skill_time', 'archie_open', 'archie_message',
       'game_start', 'game_end', 'mood', 'mood_dismiss', 'mood_why')
     or (p_course is not null and p_course !~ slug)
     or (p_unit   is not null and p_unit   !~ slug)
     or (p_skill  is not null and p_skill  !~ slug)
     or (p_label  is not null and p_label  !~ slug)
     or (p_value  is not null and (p_value < 0 or p_value > 100000))
     or (p_n      is not null and (p_n < 0 or p_n > 100000))
     or (p_name = 'mood_why' and (p_value is null or p_value not in (1, 2) or p_label is null)) then
    return;
  end if;

  -- One browser writes at most 3000 facts a day; a script writing more is dropped.
  select count(*) into today_rows from public.learning_events where day = d and visitor = p_visitor;
  if today_rows >= 3000 then
    return;
  end if;

  if not public.take_write_budget('learning_events', d, 300000) then
    return;
  end if;

  insert into public.learning_events (day, visitor, role, name, course, unit, skill, label, value, ok, first, n)
  values (
    d, p_visitor,
    case when p_role in ('student', 'teacher', 'tutor') then p_role else 'guest' end,
    p_name, p_course, p_unit, p_skill, p_label, p_value, p_ok, p_first, p_n
  );

  -- Keep about 13 months.
  if random() < 0.002 then
    delete from public.learning_events where day < d - 400;
  end if;
end;
$$;

revoke all on function public.record_learning_event(uuid, text, text, text, text, text, text, numeric, boolean, boolean, integer) from public, anon, authenticated;
grant execute on function public.record_learning_event(uuid, text, text, text, text, text, text, numeric, boolean, boolean, integer) to anon, authenticated;

-- 3. The reasons, counted, for the admin insights page.
create or replace function public.admin_mood_reasons(p_days integer default 30)
returns jsonb
language plpgsql security definer stable
set search_path = public
as $$
declare
  d_end   date := public.traffic_today();
  span    integer := least(greatest(coalesce(p_days, 30), 7), 120);
  d_start date := d_end - (span - 1);
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('mood', r.mood, 'reason', r.reason, 'n', r.n) order by r.mood, r.n desc)
    from (
      select value::int as mood, label as reason, count(*)::int as n
      from public.learning_events
      where name = 'mood_why' and day between d_start and d_end
      group by 1, 2
    ) r
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_mood_reasons(integer) from public, anon, authenticated;
grant execute on function public.admin_mood_reasons(integer) to authenticated;
