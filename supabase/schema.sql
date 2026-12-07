-- VectorLab Physics App - Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to set up tables and Row-Level Security (RLS).

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  college text,
  semester_branch text,
  study_streak integer default 1,
  last_active_date date default current_date,
  target_exam text default 'Engineering Physics End-Sem',
  target_score integer default 90,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. User Progress table (completed lectures, bookmarks, simulation usage)
create table if not exists public.user_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  topic_id text not null,
  chapter_id text not null,
  completed boolean default false,
  bookmarked boolean default false,
  simulation_runs integer default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, topic_id)
);

alter table public.user_progress enable row level security;

create policy "Users can manage own progress"
  on public.user_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Test Attempts table (Mock Tests & Extra Practice papers)
create table if not exists public.test_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  paper_id text not null,
  paper_title text not null,
  source_type text not null check (source_type in ('college_mock', 'ai_practice')),
  score numeric not null,
  max_score numeric not null,
  time_taken_seconds integer not null,
  topic_accuracy jsonb default '{}'::jsonb,
  weak_topics text[] default '{}',
  answers_snapshot jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.test_attempts enable row level security;

create policy "Users can manage own test attempts"
  on public.test_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Uploaded / Parsed College Papers (so Module 3 can analyze across sessions)
create table if not exists public.mock_papers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  duration_minutes integer default 60,
  total_marks integer default 50,
  questions jsonb not null,
  pattern_analysis jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.mock_papers enable row level security;

create policy "Users can manage own mock papers"
  on public.mock_papers for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
