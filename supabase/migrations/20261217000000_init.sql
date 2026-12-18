-- MechLab schema. Security model:
--  * Row Level Security on every table. Users read only their own private rows.
--  * Points, progress, activity and achievements have NO write grants for clients; they change only
--    through SECURITY DEFINER functions that validate input, grade answers and enforce rate limits.
--  * Challenge solutions are readable by no client role at all.
--  * Public profile data is exposed only through functions that return approved fields, and only
--    for users who opted in to the leaderboard. Email addresses are never exposed.

-- ---------------------------------------------------------------- content (seeded)
create table public.content_items (
  kind text not null check (kind in ('calculator', 'simulation', 'article')),
  slug text not null,
  primary key (kind, slug)
);

create table public.challenges (
  id text primary key,
  subject text not null,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  type text not null check (type in ('multiple-choice', 'numeric')),
  points integer not null check (points > 0)
);

create table public.challenge_solutions (
  challenge_id text primary key references public.challenges (id) on delete cascade,
  correct_option text,
  value double precision,
  tolerance double precision not null default 0.01,
  option_feedback jsonb not null default '{}'::jsonb,
  mistakes jsonb not null default '[]'::jsonb,
  steps jsonb not null,
  answer_text text not null,
  check ((correct_option is null) <> (value is null))
);

create table public.achievements (
  id text primary key,
  requires jsonb not null
);

-- ---------------------------------------------------------------- user data
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 50),
  education_level text check (
    education_level in ('high-school', 'ap-physics', 'college-intro', 'college-advanced', 'other')
  ),
  show_on_leaderboard boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.activity (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  slug text not null,
  count integer not null default 0,
  last_used_at timestamptz not null default now(),
  primary key (user_id, kind, slug),
  foreign key (kind, slug) references public.content_items (kind, slug)
);

create table public.challenge_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id text not null references public.challenges (id) on delete cascade,
  attempts integer not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  points_awarded integer not null default 0,
  revealed boolean not null default false,
  last_attempt_at timestamptz,
  primary key (user_id, challenge_id)
);

create table public.user_achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null references public.achievements (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table public.saved_calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  calculator_slug text not null check (char_length(calculator_slug) <= 60),
  mode_id text not null check (char_length(mode_id) <= 60),
  title text not null check (char_length(title) between 1 and 120),
  inputs jsonb not null check (pg_column_size(inputs) <= 4000),
  results jsonb not null check (pg_column_size(results) <= 4000),
  created_at timestamptz not null default now()
);
create index saved_calculations_user on public.saved_calculations (user_id, created_at desc);

create table public.saved_simulations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  simulation_slug text not null check (char_length(simulation_slug) <= 60),
  title text not null check (char_length(title) between 1 and 120),
  params jsonb not null check (pg_column_size(params) <= 4000),
  created_at timestamptz not null default now()
);
create index saved_simulations_user on public.saved_simulations (user_id, created_at desc);

-- ---------------------------------------------------------------- RLS + grants
alter table public.content_items enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_solutions enable row level security;
alter table public.achievements enable row level security;
alter table public.profiles enable row level security;
alter table public.activity enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.user_achievements enable row level security;
alter table public.saved_calculations enable row level security;
alter table public.saved_simulations enable row level security;

revoke all on all tables in schema public from anon, authenticated;

-- Public catalog metadata (never solutions).
create policy "catalog readable" on public.content_items for select to anon, authenticated using (true);
create policy "challenges readable" on public.challenges for select to anon, authenticated using (true);
create policy "achievements readable" on public.achievements for select to anon, authenticated using (true);
grant select on public.content_items, public.challenges, public.achievements to anon, authenticated;
-- challenge_solutions: RLS on, no policies, no grants. Only definer functions read it.

-- Own profile: read; update approved columns only.
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
grant select on public.profiles to authenticated;
grant update (username, display_name, education_level, show_on_leaderboard) on public.profiles to authenticated;

-- Own progress and activity: read only.
create policy "own activity" on public.activity for select to authenticated using (user_id = auth.uid());
create policy "own progress" on public.challenge_progress for select to authenticated using (user_id = auth.uid());
create policy "own achievements" on public.user_achievements for select to authenticated using (user_id = auth.uid());
grant select on public.activity, public.challenge_progress, public.user_achievements to authenticated;

-- Saved work: full control of own rows.
create policy "own saved calculations" on public.saved_calculations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own saved simulations" on public.saved_simulations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.saved_calculations, public.saved_simulations to authenticated;

-- Cap saved items per user (abuse protection).
create function public.enforce_saved_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.saved_calculations where user_id = new.user_id)
     + (select count(*) from public.saved_simulations where user_id = new.user_id) >= 400 then
    raise exception 'Saved item limit reached. Delete some saved work to save more.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger saved_calculations_limit before insert on public.saved_calculations
  for each row execute function public.enforce_saved_limit();
create trigger saved_simulations_limit before insert on public.saved_simulations
  for each row execute function public.enforce_saved_limit();

-- ---------------------------------------------------------------- new users
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  uname text := lower(btrim(coalesce(meta ->> 'username', '')));
  dname text := btrim(coalesce(meta ->> 'display_name', ''));
  level text := nullif(meta ->> 'education_level', '');
begin
  if uname !~ '^[a-z0-9_]{3,24}$' then
    uname := 'user_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;
  if exists (select 1 from public.profiles where username = uname) then
    uname := left(uname, 17) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  if char_length(dname) not between 1 and 50 then dname := uname; end if;
  if level not in ('high-school', 'ap-physics', 'college-intro', 'college-advanced', 'other') then
    level := null;
  end if;
  insert into public.profiles (id, username, display_name, education_level)
  values (new.id, uname, dname, level);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- stats + achievements
create function public.user_stats(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'calculations', coalesce((select sum(count) from activity where user_id = p_user and kind = 'calculator'), 0),
    'distinctCalculators', (select count(*) from activity where user_id = p_user and kind = 'calculator'),
    'simulationRuns', coalesce((select sum(count) from activity where user_id = p_user and kind = 'simulation'), 0),
    'distinctSimulations', (select count(*) from activity where user_id = p_user and kind = 'simulation'),
    'articlesRead', (select count(*) from activity where user_id = p_user and kind = 'article'),
    'challengesCompleted', (select count(*) from challenge_progress where user_id = p_user and completed),
    'advancedCompleted', (select count(*) from challenge_progress p join challenges c on c.id = p.challenge_id
                          where p.user_id = p_user and p.completed and c.difficulty = 'advanced'),
    'points', coalesce((select sum(points_awarded) from challenge_progress where user_id = p_user), 0)
  )
$$;
revoke all on function public.user_stats(uuid) from public;

create function public.unlock_achievements(p_user uuid) returns text[]
language plpgsql security definer set search_path = public as $$
declare
  stats jsonb := public.user_stats(p_user);
  earned text[];
begin
  with candidates as (
    select a.id from achievements a
    where not exists (select 1 from user_achievements u where u.user_id = p_user and u.achievement_id = a.id)
      and not exists (
        select 1 from jsonb_each_text(a.requires) r
        where coalesce((stats ->> r.key)::numeric, 0) < r.value::numeric
      )
  ), inserted as (
    insert into user_achievements (user_id, achievement_id)
    select p_user, id from candidates
    on conflict do nothing
    returning achievement_id
  )
  select coalesce(array_agg(achievement_id order by achievement_id), '{}') into earned from inserted;
  return earned;
end $$;
revoke all on function public.unlock_achievements(uuid) from public;

create function public.get_my_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  return public.user_stats(auth.uid());
end $$;

-- ---------------------------------------------------------------- activity
create function public.record_activity(p_kind text, p_slug text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  if not exists (select 1 from content_items where kind = p_kind and slug = p_slug) then
    raise exception 'Unknown content' using errcode = '22023';
  end if;
  insert into activity as a (user_id, kind, slug, count, last_used_at)
  values (uid, p_kind, p_slug, 1, now())
  on conflict (user_id, kind, slug) do update
    -- Rate limit: repeated events within 2 s of each other are not counted again.
    set count = a.count + case when a.last_used_at < now() - interval '2 seconds' then 1 else 0 end,
        last_used_at = now();
  return jsonb_build_object('new_achievements', to_jsonb(public.unlock_achievements(uid)));
end $$;

-- ---------------------------------------------------------------- challenges
create function public.grade_challenge(p_challenge_id text, p_option text, p_value double precision)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  c challenges;
  s challenge_solutions;
  correct boolean;
  feedback text;
  allowed double precision;
begin
  select * into c from challenges where id = p_challenge_id;
  select * into s from challenge_solutions where challenge_id = p_challenge_id;
  if c.id is null or s.challenge_id is null then
    raise exception 'Challenge not found' using errcode = '22023';
  end if;
  if c.type = 'multiple-choice' then
    if p_option is null or char_length(p_option) > 8 then raise exception 'Choose an option' using errcode = '22023'; end if;
    correct := p_option = s.correct_option;
    feedback := case when correct then null else s.option_feedback ->> p_option end;
  else
    if p_value is null or p_value = 'NaN'::double precision or p_value in ('Infinity', '-Infinity') then
      raise exception 'Enter a number' using errcode = '22023';
    end if;
    allowed := greatest(abs(s.value) * s.tolerance, 1e-9);
    correct := abs(p_value - s.value) <= allowed;
    if not correct then
      select m ->> 'feedback' into feedback from jsonb_array_elements(s.mistakes) m
      where abs(p_value - (m ->> 'value')::double precision)
            <= greatest(abs((m ->> 'value')::double precision) * s.tolerance, 1e-9)
      limit 1;
    end if;
  end if;
  return jsonb_build_object(
    'correct', correct,
    'feedback', feedback,
    'explanation', case when correct then (select string_agg(x, E'\n') from jsonb_array_elements_text(s.steps) x) end,
    'correct_answer', case when correct then s.answer_text end,
    'points', c.points
  );
end $$;
revoke all on function public.grade_challenge(text, text, double precision) from public;

-- Signed-out visitors may check an answer: nothing is recorded and no points exist.
create function public.check_challenge_answer(p_challenge_id text, p_option text, p_value double precision)
returns jsonb
language sql stable security definer set search_path = public as $$
  select public.grade_challenge(p_challenge_id, p_option, p_value) - 'points'
$$;

create function public.submit_challenge_attempt(p_challenge_id text, p_option text, p_value double precision)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  graded jsonb;
  prog challenge_progress;
  already boolean;
  awarded integer := 0;
begin
  if uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  select * into prog from challenge_progress where user_id = uid and challenge_id = p_challenge_id for update;
  -- Rate limit: one attempt per second per challenge.
  if prog.last_attempt_at is not null and prog.last_attempt_at > now() - interval '1 second' then
    raise exception 'Too many attempts. Wait a moment and try again.' using errcode = 'P0001';
  end if;
  graded := public.grade_challenge(p_challenge_id, p_option, p_value);
  already := coalesce(prog.completed, false);
  if (graded ->> 'correct')::boolean and not already and not coalesce(prog.revealed, false) then
    awarded := (graded ->> 'points')::integer;
  end if;
  insert into challenge_progress as p (user_id, challenge_id, attempts, completed, completed_at, points_awarded, last_attempt_at)
  values (uid, p_challenge_id, 1, (graded ->> 'correct')::boolean,
          case when (graded ->> 'correct')::boolean then now() end, awarded, now())
  on conflict (user_id, challenge_id) do update set
    attempts = p.attempts + 1,
    last_attempt_at = now(),
    completed = p.completed or (graded ->> 'correct')::boolean,
    completed_at = coalesce(p.completed_at, case when (graded ->> 'correct')::boolean then now() end),
    points_awarded = case when p.completed then p.points_awarded else excluded.points_awarded end;
  return (graded - 'points') || jsonb_build_object(
    'points_awarded', awarded,
    'already_completed', already,
    'new_achievements', to_jsonb(public.unlock_achievements(uid))
  );
end $$;

create function public.reveal_challenge_solution(p_challenge_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  s challenge_solutions;
begin
  if uid is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  select * into s from challenge_solutions where challenge_id = p_challenge_id;
  if s.challenge_id is null then raise exception 'Challenge not found' using errcode = '22023'; end if;
  insert into challenge_progress as p (user_id, challenge_id, revealed)
  values (uid, p_challenge_id, true)
  on conflict (user_id, challenge_id) do update set revealed = true;
  return jsonb_build_object(
    'explanation', (select string_agg(x, E'\n') from jsonb_array_elements_text(s.steps) x),
    'correct_answer', s.answer_text
  );
end $$;

-- ---------------------------------------------------------------- public views
create function public.get_leaderboard(p_limit integer default 50)
returns table (rank bigint, username text, display_name text, points bigint, challenges_completed bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(p.points_awarded) desc),
         pr.username, pr.display_name,
         sum(p.points_awarded)::bigint,
         count(*) filter (where p.completed)::bigint
  from profiles pr
  join challenge_progress p on p.user_id = pr.id
  where pr.show_on_leaderboard
  group by pr.id, pr.username, pr.display_name
  having sum(p.points_awarded) > 0
  order by 4 desc, max(p.completed_at) asc
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
$$;

create function public.get_public_profile(p_username text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'username', pr.username,
    'display_name', pr.display_name,
    'member_since', pr.created_at,
    'points', (public.user_stats(pr.id) ->> 'points')::int,
    'challenges_completed', (public.user_stats(pr.id) ->> 'challengesCompleted')::int,
    'achievements', coalesce((select jsonb_agg(jsonb_build_object('id', achievement_id, 'unlocked_at', unlocked_at)
                              order by unlocked_at) from user_achievements where user_id = pr.id), '[]'::jsonb)
  )
  from profiles pr
  where pr.username = lower(p_username) and pr.show_on_leaderboard
$$;

create function public.is_username_available(p_username text) returns boolean
language sql stable security definer set search_path = public as $$
  select lower(p_username) ~ '^[a-z0-9_]{3,24}$'
     and not exists (select 1 from profiles where username = lower(p_username))
$$;

-- Function privileges: only the intended entry points are callable.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.check_challenge_answer(text, text, double precision) to anon, authenticated;
grant execute on function public.get_leaderboard(integer) to anon, authenticated;
grant execute on function public.get_public_profile(text) to anon, authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;
grant execute on function public.get_my_stats() to authenticated;
grant execute on function public.record_activity(text, text) to authenticated;
grant execute on function public.submit_challenge_attempt(text, text, double precision) to authenticated;
grant execute on function public.reveal_challenge_solution(text) to authenticated;
