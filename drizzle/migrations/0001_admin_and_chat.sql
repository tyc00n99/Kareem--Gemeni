create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
grant select on public.admins to authenticated;
grant all on public.admins to service_role;
alter table public.admins enable row level security;
create policy "read own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

create policy "admin reads profiles" on public.profiles for select to authenticated using (public.is_admin());
create policy "admin reads roles" on public.user_roles for select to authenticated using (public.is_admin());
create policy "admin reads links" on public.parent_children for select to authenticated using (public.is_admin());
create policy "admin reads classes" on public.classes for select to authenticated using (public.is_admin());
create policy "admin reads class students" on public.class_students for select to authenticated using (public.is_admin());
create policy "admin reads lessons" on public.custom_lessons for select to authenticated using (public.is_admin());
create policy "admin reads attempts" on public.attempts for select to authenticated using (public.is_admin());
create policy "admin reads settings" on public.child_settings for select to authenticated using (public.is_admin());

create table public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.chat_threads to authenticated;
grant all on public.chat_threads to service_role;
alter table public.chat_threads enable row level security;
create policy "own threads" on public.chat_threads for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index chat_messages_thread_idx on public.chat_messages(thread_id, created_at);
grant select, insert, delete on public.chat_messages to authenticated;
grant all on public.chat_messages to service_role;
alter table public.chat_messages enable row level security;
create policy "own messages" on public.chat_messages for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());