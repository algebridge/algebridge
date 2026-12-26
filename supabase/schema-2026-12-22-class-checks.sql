-- Dec 22 2026: class checks. A short test one teacher is offered. When they
-- assign it, every student in their classes answers it before anything else,
-- once. Two checks in a set (before and after) show what a class learned.
--
--   * A check belongs to one teacher. Nobody else is told it exists.
--   * Questions and the key live only here, never in the app's code: a
--     student is handed the questions while the check is assigned to them and
--     unanswered, and nothing before or after that. The key goes only to the
--     teacher and admins.
--   * Grading happens here. A student is not shown a score.
--   * The teacher sees how many finished and the class average, and an
--     average only once 5 students have finished, so it never points at one.
--   * Assigning one check in a set closes the others, so nobody answers the
--     "before" after the "after" has started.
--
-- The tables are reachable only through the functions below. The checks
-- themselves are added by hand (they are not in this file on purpose).
-- Needs is_admin (schema-admin-console.sql) and caller_is_teacher
-- (schema-2026-10-03-safety.sql). Safe to run more than once.

-- ---- 1. Tables ---------------------------------------------------

create table if not exists public.class_checks (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references auth.users(id) on delete cascade,
  set_name    text not null,
  position    integer not null,
  title       text not null,
  note        text not null default '',
  -- [{ "q": "...", "type": "choice" | "number", "choices": ["..."] }]
  questions   jsonb not null,
  -- ["x > 3", "4", ...], in the same order
  answer_key  jsonb not null,
  assigned_at timestamptz,
  created_at  timestamptz not null default now(),
  constraint class_checks_one_per_place unique (teacher_id, set_name, position),
  constraint class_checks_shape check (
    jsonb_typeof(questions) = 'array' and jsonb_typeof(answer_key) = 'array'
    and jsonb_array_length(questions) between 1 and 40
    and jsonb_array_length(questions) = jsonb_array_length(answer_key)
  )
);

create table if not exists public.class_check_results (
  check_id   uuid not null references public.class_checks(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  class_id   uuid references public.classes(id) on delete set null,
  answers    jsonb not null,
  marks      jsonb not null,
  score      integer not null,
  total      integer not null,
  created_at timestamptz not null default now(),
  primary key (check_id, student_id)
);
create index if not exists class_check_results_student_idx on public.class_check_results (student_id);

alter table public.class_checks        enable row level security;
alter table public.class_check_results enable row level security;
revoke all on table public.class_checks, public.class_check_results from anon, authenticated;

-- ---- 2. The student's side --------------------------------------------

-- The class that makes this check the student's to answer, or null.
create or replace function public.class_check_class(p_check uuid, p_student uuid)
returns uuid
language sql security definer stable
set search_path = public
as $$
  select c.id
    from public.class_checks k
    join public.classes c on c.teacher_id = k.teacher_id and not coalesce(c.archived, false)
    join public.class_members m on m.class_id = c.id and m.student_id = p_student
   where k.id = p_check and k.assigned_at is not null and k.teacher_id <> p_student
     and not exists (select 1 from public.class_check_results r where r.check_id = k.id and r.student_id = p_student)
   order by m.joined_at, c.id
   limit 1;
$$;

-- The check waiting for the caller, questions only, or null.
create or replace function public.my_class_check()
returns jsonb
language sql security definer stable
set search_path = public
as $$
  select jsonb_build_object('id', k.id, 'title', k.title, 'note', k.note, 'questions', k.questions)
    from public.class_checks k
   where auth.uid() is not null and k.assigned_at is not null
     and public.class_check_class(k.id, auth.uid()) is not null
   order by k.assigned_at, k.position
   limit 1;
$$;

-- "7 movies", " 7 ", "$7" and "7.0" are all 7; anything else is not a number.
create or replace function public.class_check_number(p_text text)
returns numeric
language sql immutable
set search_path = public
as $$
  select case when n ~ '^-?\d{1,9}(\.\d{1,6})?$' then n::numeric end
    from (select substring(replace(replace(replace(coalesce(p_text, ''), '−', '-'), ',', ''), '$', '') from '^[^0-9.-]*(-?[0-9.]+)[^0-9]*$') as n) t;
$$;

-- Hands it in: p_answers is ["x > 3", "4", ...]. Graded here, saved once.
create or replace function public.submit_class_check(p_check uuid, p_answers jsonb)
returns boolean
language plpgsql security definer volatile
set search_path = public
as $$
declare
  uid   uuid := auth.uid();
  k     public.class_checks%rowtype;
  cid   uuid;
  n     integer;
  given text;
  want  text;
  hit   boolean;
  kept  jsonb := '[]'::jsonb;
  marks jsonb := '[]'::jsonb;
  right_count integer := 0;
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  -- Handed in already (a second tap, another tab): fine, nothing changes.
  if exists (select 1 from public.class_check_results r where r.check_id = p_check and r.student_id = uid) then
    return true;
  end if;
  cid := public.class_check_class(p_check, uid);
  if cid is null then
    raise exception 'This check is not assigned to you' using errcode = '42501';
  end if;
  select * into k from public.class_checks where id = p_check;
  n := jsonb_array_length(k.questions);
  if p_answers is null or jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> n then
    raise exception 'Answer every question' using errcode = '22023';
  end if;
  for i in 0 .. n - 1 loop
    given := left(btrim(coalesce(p_answers ->> i, '')), 80);
    want := k.answer_key ->> i;
    if given = '' then
      raise exception 'Answer every question' using errcode = '22023';
    end if;
    if k.questions -> i ->> 'type' = 'number' then
      hit := coalesce(public.class_check_number(given) = want::numeric, false);
    else
      hit := given = want;
    end if;
    kept := kept || to_jsonb(given);
    marks := marks || to_jsonb(hit);
    if hit then right_count := right_count + 1; end if;
  end loop;
  insert into public.class_check_results (check_id, student_id, class_id, answers, marks, score, total)
  values (p_check, uid, cid, kept, marks, right_count, n)
  on conflict (check_id, student_id) do nothing;
  return true;
end;
$$;

-- ---- 3. The teacher's side ---------------------------------------------

-- The checks offered to the caller (an admin sees everyone's), with counts
-- and averages by class. Averages are null under 5 students. "both" compares
-- only students who finished every check in the set.
create or replace function public.teacher_class_checks()
returns jsonb
language plpgsql security definer stable
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.caller_is_teacher() then
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', k.id, 'set', k.set_name, 'title', k.title, 'position', k.position,
      'mine', k.teacher_id = uid,
      'teacher', (select p.display_name from public.profiles p where p.id = k.teacher_id),
      'assignedAt', k.assigned_at,
      'questions', k.questions, 'key', k.answer_key,
      'classes', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', c.id, 'name', c.name,
          'students', (select count(*) from public.class_members m where m.class_id = c.id),
          'finished', s.finished,
          'average', case when s.finished >= 5 then s.average end,
          'both', b.n,
          'bothAverage', case when b.n >= 5 then b.average end
        ) order by c.sort_order nulls last, c.created_at)
        from public.classes c
        cross join lateral (
          select count(*)::integer as finished, round(avg(r.score), 1) as average
            from public.class_check_results r where r.check_id = k.id and r.class_id = c.id
        ) s
        cross join lateral (
          select count(*)::integer as n, round(avg(r.score), 1) as average
            from public.class_check_results r
           where r.check_id = k.id and r.class_id = c.id
             and not exists (
               select 1 from public.class_checks o
                where o.teacher_id = k.teacher_id and o.set_name = k.set_name
                  and not exists (select 1 from public.class_check_results x where x.check_id = o.id and x.student_id = r.student_id)
             )
        ) b
        where c.teacher_id = k.teacher_id and not coalesce(c.archived, false)
      ), '[]'::jsonb)
    ) order by k.teacher_id, k.set_name, k.position)
    from public.class_checks k
    where k.teacher_id = uid or public.is_admin()
  ), '[]'::jsonb);
end;
$$;

-- Assign it to every class the teacher has (classes made later included), or
-- take it back. Only the teacher it was made for.
create or replace function public.set_class_check(p_check uuid, p_on boolean)
returns void
language plpgsql security definer volatile
set search_path = public
as $$
declare
  k public.class_checks%rowtype;
begin
  select * into k from public.class_checks where id = p_check;
  if k.id is null or auth.uid() is null or k.teacher_id <> auth.uid() or not public.caller_is_teacher() then
    raise exception 'This check is not yours to assign' using errcode = '42501';
  end if;
  if p_on then
    update public.class_checks set assigned_at = null
     where teacher_id = k.teacher_id and set_name = k.set_name and id <> k.id and assigned_at is not null;
    update public.class_checks set assigned_at = coalesce(assigned_at, now()) where id = k.id;
  else
    update public.class_checks set assigned_at = null where id = k.id;
  end if;
end;
$$;

revoke all on function public.class_check_class(uuid, uuid)      from public, anon, authenticated;
revoke all on function public.class_check_number(text)           from public, anon, authenticated;
revoke all on function public.my_class_check()                   from public, anon;
revoke all on function public.submit_class_check(uuid, jsonb)    from public, anon;
revoke all on function public.teacher_class_checks()             from public, anon;
revoke all on function public.set_class_check(uuid, boolean)     from public, anon;
grant execute on function public.my_class_check()                to authenticated;
grant execute on function public.submit_class_check(uuid, jsonb) to authenticated;
grant execute on function public.teacher_class_checks()          to authenticated;
grant execute on function public.set_class_check(uuid, boolean)  to authenticated;
