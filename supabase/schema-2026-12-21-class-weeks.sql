-- Dec 21 2026: the main number. How many classes had 10 or more students
-- solve a problem that week, for the admin console. Admins only.
--
-- A week runs Monday to Sunday, New York time. A student counts for a class
-- they are in now, once, if their practice log holds at least one right
-- answer from that week.
--
-- The practice log keeps each student's newest 200 answers, so this week and
-- last week are solid and older weeks can read low for the busiest students.
-- The console says so.
--
-- The log is written by the student's own browser, so nothing in it is cast:
-- a time is compared as text (both sides are ISO 8601 in UTC), and one
-- damaged save cannot break the count for everyone.
--
-- Safe to run more than once. The app works without it and says what to run.

create or replace function public.admin_class_weeks(p_weeks integer default 8, p_min integer default 10)
returns jsonb
language plpgsql security definer stable
set search_path = public
as $$
declare
  span     integer := least(greatest(coalesce(p_weeks, 8), 2), 26);
  floor_n  integer := least(greatest(coalesce(p_min, 10), 1), 200);
  monday   date := date_trunc('week', (now() at time zone 'America/New_York'))::date;
  result   jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  with weeks as (
    select
      (monday - 7 * k)::date as start,
      to_char(((monday - 7 * k)::timestamp at time zone 'America/New_York') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS') as from_iso,
      to_char(((monday - 7 * (k - 1))::timestamp at time zone 'America/New_York') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS') as to_iso
    from generate_series(0, span - 1) as k
  ),
  students as (
    select distinct m.student_id from public.class_members m
  ),
  -- One row per student and week with a right answer in it.
  solved as (
    select distinct s.student_id, w.start
    from students s
    join public.user_progress up on up.user_id = s.student_id
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(up.progress_json -> 'problemLog') = 'array' then up.progress_json -> 'problemLog' else '[]'::jsonb end
    ) as e
    join weeks w on (e ->> 'at') >= w.from_iso and (e ->> 'at') < w.to_iso
    where jsonb_typeof(e) = 'object' and (e ->> 'correct') = 'true'
  ),
  per_class as (
    select m.class_id, v.start, count(distinct v.student_id)::integer as solvers
    from public.class_members m
    join solved v on v.student_id = m.student_id
    group by m.class_id, v.start
  )
  select jsonb_build_object(
    'min', floor_n,
    'weeks', (
      select jsonb_agg(jsonb_build_object(
        'start', w.start,
        'classes', (select count(*) from per_class p where p.start = w.start and p.solvers >= floor_n),
        'any', (select count(*) from per_class p where p.start = w.start)
      ) order by w.start)
      from weeks w
    ),
    'classes', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', c.name,
        'teacher', pr.display_name,
        'members', (select count(*) from public.class_members m where m.class_id = c.id),
        'this_week', coalesce(t.solvers, 0),
        'last_week', coalesce(l.solvers, 0)
      ) order by coalesce(t.solvers, 0) desc, coalesce(l.solvers, 0) desc, c.name), '[]'::jsonb)
      from public.classes c
      left join public.profiles pr on pr.id = c.teacher_id
      left join per_class t on t.class_id = c.id and t.start = monday
      left join per_class l on l.class_id = c.id and l.start = monday - 7
      where coalesce(t.solvers, 0) + coalesce(l.solvers, 0) > 0
    )
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_class_weeks(integer, integer) from public, anon;
grant execute on function public.admin_class_weeks(integer, integer) to authenticated;
