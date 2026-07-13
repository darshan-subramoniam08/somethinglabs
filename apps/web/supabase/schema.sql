-- Continuum — Persistent Learning Layer schema
-- Run this in the Supabase SQL editor for your project.
--
-- Anonymous auth already provides a stable auth.uid(); no custom profiles table
-- is needed. Every table is keyed by user_id and locked down with RLS so a user
-- can only ever read/write their own rows.

create table if not exists learner_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak integer default 0,
  last_activity_date date,
  total_study_minutes integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  questions_answered integer default 0,
  questions_correct integer default 0,
  flashcards_reviewed integer default 0,
  simulations_opened integer default 0,
  study_minutes integer default 0,
  unique(user_id, date)
);

create table if not exists question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,       -- matches the static content file's question id
  ap_unit text not null,           -- e.g. "physics-unit-7", "bio-unit-2"
  simulation_id text,              -- nullable, links back to a simulation if relevant
  is_correct boolean not null,
  level text not null,             -- beginner | ap | engineering
  answered_at timestamptz default now()
);

create table if not exists flashcard_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,           -- matches the static content file's card id
  ease_factor real default 2.5,
  interval_days real default 0,
  repetitions integer default 0,
  next_review_date date default current_date,
  last_reviewed_at timestamptz,
  unique(user_id, card_id)
);

create table if not exists frq_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  ap_unit text not null,
  response_text text not null,
  ai_score real,                   -- 0-1, fraction of rubric points matched
  ai_feedback text,
  matched_points text[],
  missed_points text[],
  submitted_at timestamptz default now()
);

-- Row Level Security: every table restricted to the owning user
alter table learner_stats enable row level security;
alter table daily_activity enable row level security;
alter table question_attempts enable row level security;
alter table flashcard_progress enable row level security;
alter table frq_attempts enable row level security;

create policy "own stats" on learner_stats for all using (auth.uid() = user_id);
create policy "own activity" on daily_activity for all using (auth.uid() = user_id);
create policy "own question attempts" on question_attempts for all using (auth.uid() = user_id);
create policy "own flashcard progress" on flashcard_progress for all using (auth.uid() = user_id);
create policy "own frq attempts" on frq_attempts for all using (auth.uid() = user_id);

create index if not exists idx_question_attempts_user_unit on question_attempts(user_id, ap_unit);
create index if not exists idx_flashcard_progress_due on flashcard_progress(user_id, next_review_date);
create index if not exists idx_daily_activity_user_date on daily_activity(user_id, date desc);
