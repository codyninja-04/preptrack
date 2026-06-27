create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- user_profiles
-- One row per auth user, created when they finish onboarding.
-- ---------------------------------------------------------------------------
create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  target_companies text[],                    -- companies they are targeting
  primary_language text default 'python',     -- preferred coding language
  experience_level text check (experience_level in ('entry', 'mid', 'senior')),
  target_role text,                           -- 'software_engineer', 'backend', etc.
  weeks_available integer default 8,          -- weeks until their first interview
  study_hours_per_day numeric default 2,
  onboarding_complete boolean default false
);

-- ---------------------------------------------------------------------------
-- problem_logs
-- The core habit surface: one row per logged problem attempt.
-- ---------------------------------------------------------------------------
create table problem_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  -- Problem identity
  leetcode_id integer,                        -- optional LeetCode problem number
  problem_title text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  topics text[] not null,                     -- ['array', 'dynamic_programming', ...]
  companies text[],                           -- companies known to ask this problem
  -- Attempt tracking
  status text default 'attempted'
    check (status in ('attempted', 'solved_with_help', 'solved_clean', 'need_review')),
  attempt_count integer default 1,
  time_taken_minutes integer,
  -- Solution
  solution_code text,
  solution_language text default 'python',
  time_complexity text,                       -- e.g. 'O(n log n)'
  space_complexity text,
  -- AI feedback
  ai_feedback text,
  ai_score integer check (ai_score between 1 and 10),
  -- Notes
  notes text,
  is_starred boolean default false
);

-- ---------------------------------------------------------------------------
-- mock_sessions
-- One row per AI mock interview, transcript stored as jsonb.
-- ---------------------------------------------------------------------------
create table mock_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  ended_at timestamptz,
  -- Session config
  company text,                               -- which company style to simulate
  round_type text check (round_type in ('technical_coding', 'system_design', 'behavioral', 'mixed')),
  difficulty text,
  -- Messages
  messages jsonb not null default '[]',       -- [{ role, content, timestamp }]
  -- Outcome
  overall_score integer,                      -- 1-10
  feedback_summary text,
  strengths text[],
  improvement_areas text[],
  status text default 'active' check (status in ('active', 'completed', 'abandoned'))
);

-- ---------------------------------------------------------------------------
-- study_plans
-- Generated markdown plans, only one current per user.
-- ---------------------------------------------------------------------------
create table study_plans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  generated_at timestamptz default now(),
  plan_markdown text not null,
  weeks integer not null,
  target_companies text[],
  is_current boolean default true
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index idx_problems_user on problem_logs(user_id, created_at desc);
create index idx_problems_status on problem_logs(user_id, status);
create index idx_problems_topics on problem_logs using gin(topics);
create index idx_mock_sessions_user on mock_sessions(user_id, created_at desc);
create index idx_study_plans_user on study_plans(user_id, is_current);

-- ---------------------------------------------------------------------------
-- Row level security: every table is owner-scoped.
-- ---------------------------------------------------------------------------
alter table user_profiles enable row level security;
alter table problem_logs enable row level security;
alter table mock_sessions enable row level security;
alter table study_plans enable row level security;

create policy "own_profile" on user_profiles for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_problems" on problem_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_sessions" on mock_sessions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_plans" on study_plans for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
