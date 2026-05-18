-- Diet Tracking schema for Supabase Postgres
-- Run after creating the Supabase project. RLS keeps rows scoped to the signed-in user.

create table if not exists public.day_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  day_type text not null check (day_type in ('rest', 'active', 'training', 'refeed')),
  calorie_target integer not null,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create table if not exists public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  log_date date not null,
  meal text not null,
  item text not null,
  calories integer not null check (calories >= 0),
  protein numeric(6,1) not null default 0,
  carbs numeric(6,1) not null default 0,
  fat numeric(6,1) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  measured_on date not null,
  weight_lbs numeric(6,2) not null,
  withings_bf_percent numeric(5,2),
  waist_in numeric(5,2) not null,
  neck_in numeric(5,2) not null,
  navy_bf_percent numeric(5,2) not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists meal_entries_user_date_idx on public.meal_entries(user_id, log_date desc, created_at);
create index if not exists body_measurements_user_date_idx on public.body_measurements(user_id, measured_on desc);

alter table public.day_profiles enable row level security;
alter table public.meal_entries enable row level security;
alter table public.body_measurements enable row level security;

create policy "day_profiles_select_own" on public.day_profiles for select using (auth.uid() = user_id);
create policy "day_profiles_insert_own" on public.day_profiles for insert with check (auth.uid() = user_id);
create policy "day_profiles_update_own" on public.day_profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "day_profiles_delete_own" on public.day_profiles for delete using (auth.uid() = user_id);

create policy "meal_entries_select_own" on public.meal_entries for select using (auth.uid() = user_id);
create policy "meal_entries_insert_own" on public.meal_entries for insert with check (auth.uid() = user_id);
create policy "meal_entries_update_own" on public.meal_entries for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meal_entries_delete_own" on public.meal_entries for delete using (auth.uid() = user_id);

create policy "body_measurements_select_own" on public.body_measurements for select using (auth.uid() = user_id);
create policy "body_measurements_insert_own" on public.body_measurements for insert with check (auth.uid() = user_id);
create policy "body_measurements_update_own" on public.body_measurements for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "body_measurements_delete_own" on public.body_measurements for delete using (auth.uid() = user_id);
