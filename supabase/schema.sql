-- ebagram — схема БД для Supabase
-- Выполнить целиком в Supabase → SQL Editor.
-- Перед использованием: Authentication → Providers → Email → выключить "Confirm email".

create extension if not exists "pgcrypto";

-- ─────────────────────────────── Профили ───────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text unique not null,
  display_name text not null,
  avatar_color text not null default '#f59e0b',
  bio          text,
  created_at   timestamptz not null default now(),
  last_seen    timestamptz not null default now()
);

-- ─────────────────────────────── Сообщения ─────────────────────────────
create table if not exists public.messages (
  id           uuid primary key default gen_random_uuid(),
  sender_id    uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  content      text not null,
  created_at   timestamptz not null default now(),
  read         boolean not null default false
);

create index if not exists messages_recipient_created_idx
  on public.messages (recipient_id, created_at);
create index if not exists messages_pair_idx
  on public.messages (sender_id, recipient_id, created_at);

-- ─────────────────────────────── RLS ───────────────────────────────────
alter table public.profiles enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select to authenticated using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated with check (auth.uid() = id);

drop policy if exists "messages_select_participant" on public.messages;
create policy "messages_select_participant"
  on public.messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "messages_insert_self" on public.messages;
create policy "messages_insert_self"
  on public.messages for insert to authenticated
  with check (auth.uid() = sender_id);

drop policy if exists "messages_update_recipient" on public.messages;
create policy "messages_update_recipient"
  on public.messages for update to authenticated
  using (auth.uid() = recipient_id);

-- ──────────────── Автосоздание профиля при регистрации ─────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name, avatar_color)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(
      new.raw_user_meta_data->>'display_name',
      new.raw_user_meta_data->>'username',
      split_part(new.email, '@', 1)
    ),
    coalesce(new.raw_user_meta_data->>'avatar_color', '#f59e0b')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────── Realtime ──────────────────────────────
alter publication supabase_realtime add table public.messages;
