-- ebagram — схема БД v2: диалоги, группы, медиа, реакции, реплаи.
-- Заменяет модель прямых сообщений из schema.sql.
-- Выполнить целиком в Supabase → SQL Editor.
-- Требования: Authentication → Email → "Confirm email" выключен (как в v1).

create extension if not exists "pgcrypto";

-- profiles уже создан в schema.sql; на всякий случай — bio/avatar_url есть.
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists bio text;

-- Старую модель сообщений убираем (тестовые данные не важны)
drop table if exists public.messages cascade;

-- ─────────────────────────────── Диалоги ───────────────────────────────
create table if not exists public.conversations (
  id                uuid primary key default gen_random_uuid(),
  type              text not null check (type in ('dm', 'group')),
  title             text,
  avatar_color      text default '#f59e0b',
  avatar_url        text,
  created_by        uuid references public.profiles(id) on delete set null,
  pinned_message_id uuid,
  created_at        timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  role            text not null default 'member' check (role in ('owner', 'member')),
  joined_at       timestamptz not null default now(),
  last_read_at    timestamptz not null default 'epoch',
  primary key (conversation_id, user_id)
);
create index if not exists cm_user_idx on public.conversation_members (user_id);

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  content         text,
  type            text not null default 'text'
                    check (type in ('text', 'image', 'file', 'voice', 'system')),
  attachment_url  text,
  attachment_meta jsonb,
  reply_to        uuid references public.messages(id) on delete set null,
  edited_at       timestamptz,
  deleted         boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists msg_conv_created_idx on public.messages (conversation_id, created_at);

create table if not exists public.message_reactions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  emoji      text not null,
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

-- ───────────── Хелперы security definer (обход RLS без рекурсии) ─────────
create or replace function public.is_conversation_member(cid uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = cid and user_id = auth.uid()
  );
$$;

-- Найти или создать личный диалог с другим пользователем
create or replace function public.get_or_create_dm(other uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  cid uuid;
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not authenticated'; end if;
  if other = me then raise exception 'cannot dm yourself'; end if;

  select c.id into cid
  from public.conversations c
  join public.conversation_members m1 on m1.conversation_id = c.id and m1.user_id = me
  join public.conversation_members m2 on m2.conversation_id = c.id and m2.user_id = other
  where c.type = 'dm'
  limit 1;

  if cid is not null then return cid; end if;

  insert into public.conversations (type, created_by) values ('dm', me) returning id into cid;
  insert into public.conversation_members (conversation_id, user_id, role)
  values (cid, me, 'owner'), (cid, other, 'member');
  return cid;
end;
$$;

-- Создать группу с набором участников
create or replace function public.create_group(p_title text, member_ids uuid[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  cid uuid;
  me uuid := auth.uid();
  uid uuid;
begin
  if me is null then raise exception 'not authenticated'; end if;
  insert into public.conversations (type, title, created_by)
  values ('group', coalesce(nullif(p_title, ''), 'Группа'), me) returning id into cid;

  insert into public.conversation_members (conversation_id, user_id, role)
  values (cid, me, 'owner');

  foreach uid in array member_ids loop
    if uid <> me then
      insert into public.conversation_members (conversation_id, user_id, role)
      values (cid, uid, 'member')
      on conflict do nothing;
    end if;
  end loop;
  return cid;
end;
$$;

-- ─────────────────────────────── RLS ───────────────────────────────────
alter table public.conversations       enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages            enable row level security;
alter table public.message_reactions   enable row level security;

-- conversations
drop policy if exists conv_select on public.conversations;
create policy conv_select on public.conversations for select to authenticated
  using (public.is_conversation_member(id));
drop policy if exists conv_insert on public.conversations;
create policy conv_insert on public.conversations for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists conv_update on public.conversations;
create policy conv_update on public.conversations for update to authenticated
  using (public.is_conversation_member(id));

-- members
drop policy if exists cm_select on public.conversation_members;
create policy cm_select on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id));
drop policy if exists cm_insert on public.conversation_members;
create policy cm_insert on public.conversation_members for insert to authenticated
  with check (user_id = auth.uid() or public.is_conversation_member(conversation_id));
drop policy if exists cm_update on public.conversation_members;
create policy cm_update on public.conversation_members for update to authenticated
  using (user_id = auth.uid());
drop policy if exists cm_delete on public.conversation_members;
create policy cm_delete on public.conversation_members for delete to authenticated
  using (user_id = auth.uid());

-- messages
drop policy if exists msg_select on public.messages;
create policy msg_select on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id));
drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));
drop policy if exists msg_update on public.messages;
create policy msg_update on public.messages for update to authenticated
  using (sender_id = auth.uid());

-- reactions
drop policy if exists react_select on public.message_reactions;
create policy react_select on public.message_reactions for select to authenticated
  using (exists (select 1 from public.messages m
                 where m.id = message_id and public.is_conversation_member(m.conversation_id)));
drop policy if exists react_insert on public.message_reactions;
create policy react_insert on public.message_reactions for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.messages m
    where m.id = message_id and public.is_conversation_member(m.conversation_id)));
drop policy if exists react_delete on public.message_reactions;
create policy react_delete on public.message_reactions for delete to authenticated
  using (user_id = auth.uid());

-- ─────────────────────────────── Realtime ──────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.message_reactions;
alter publication supabase_realtime add table public.conversation_members;

-- ─────────────────────────────── Storage ───────────────────────────────
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_read on storage.objects;
create policy media_read on storage.objects for select to public
  using (bucket_id = 'media');

drop policy if exists media_insert on storage.objects;
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media');

drop policy if exists media_update on storage.objects;
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and owner = auth.uid());

drop policy if exists media_delete on storage.objects;
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and owner = auth.uid());
