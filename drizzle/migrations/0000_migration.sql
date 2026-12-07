create type public.app_role as enum ('kid','parent','teacher');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar text not null default '🌙',
  kid_username text unique,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create table public.parent_children (
  parent_id uuid not null,
  child_id uuid not null,
  primary key (parent_id, child_id)
);
grant select, insert, delete on public.parent_children to authenticated;
grant all on public.parent_children to service_role;
alter table public.parent_children enable row level security;

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null,
  name text not null,
  join_code text not null unique default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.classes to authenticated;
grant all on public.classes to service_role;
alter table public.classes enable row level security;

create table public.class_students (
  class_id uuid not null references public.classes(id) on delete cascade,
  child_id uuid not null,
  primary key (class_id, child_id)
);
grant select, insert, delete on public.class_students to authenticated;
grant all on public.class_students to service_role;
alter table public.class_students enable row level security;

create table public.custom_lessons (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null,
  class_id uuid references public.classes(id) on delete cascade,
  title text not null,
  emoji text not null default '⭐',
  steps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.custom_lessons to authenticated;
grant all on public.custom_lessons to service_role;
alter table public.custom_lessons enable row level security;

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null,
  lesson_id text not null,
  session_id uuid not null,
  step_index int not null,
  prompt_level text not null check (prompt_level in ('full','partial','independent')),
  created_at timestamptz not null default now()
);
create index attempts_child_idx on public.attempts(child_id, lesson_id);
grant select, insert on public.attempts to authenticated;
grant all on public.attempts to service_role;
alter table public.attempts enable row level security;

create table public.child_settings (
  child_id uuid primary key,
  reward_name text not null default 'A special sticker 🌟',
  token_goal int not null default 5,
  tokens int not null default 0,
  mastery_pct int not null default 80,
  mastery_sessions int not null default 3,
  calm_mode boolean not null default false
);
grant select, insert, update on public.child_settings to authenticated;
grant all on public.child_settings to service_role;
alter table public.child_settings enable row level security;

-- helpers
create or replace function public.is_parent_of(_child uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.parent_children where parent_id = auth.uid() and child_id = _child)
$$;
create or replace function public.is_teacher_of(_child uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_students cs join public.classes c on c.id = cs.class_id
    where cs.child_id = _child and c.teacher_id = auth.uid())
$$;
create or replace function public.can_see_child(_child uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select _child = auth.uid() or public.is_parent_of(_child) or public.is_teacher_of(_child)
$$;
create or replace function public.child_in_class(_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_students where class_id = _class and child_id = auth.uid())
$$;

-- profiles
create policy "see profiles" on public.profiles for select to authenticated using (public.can_see_child(id));
create policy "update own or child profile" on public.profiles for update to authenticated using (id = auth.uid() or public.is_parent_of(id));

-- parent_children
create policy "parent sees links" on public.parent_children for select to authenticated using (parent_id = auth.uid() or child_id = auth.uid());
create policy "parent removes link" on public.parent_children for delete to authenticated using (parent_id = auth.uid());

-- classes
create policy "teacher manages classes" on public.classes for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid() and public.has_role(auth.uid(),'teacher'));
create policy "students see their class" on public.classes for select to authenticated using (public.child_in_class(id));

-- class_students: parents add own child; teacher sees/removes
create policy "view class students" on public.class_students for select to authenticated
  using (public.is_parent_of(child_id) or child_id = auth.uid() or exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid()));
create policy "parent adds child to class" on public.class_students for insert to authenticated with check (public.is_parent_of(child_id));
create policy "remove class student" on public.class_students for delete to authenticated
  using (public.is_parent_of(child_id) or exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid()));

-- join by code (parents need to look up class id)
create or replace function public.join_class(_code text, _child uuid)
returns text language plpgsql security definer set search_path = public as $$
declare _cid uuid; _name text;
begin
  if not public.is_parent_of(_child) then raise exception 'Not your child'; end if;
  select id, name into _cid, _name from public.classes where join_code = upper(trim(_code));
  if _cid is null then raise exception 'Class code not found'; end if;
  insert into public.class_students(class_id, child_id) values (_cid, _child) on conflict do nothing;
  return _name;
end $$;

-- custom lessons
create policy "teacher manages lessons" on public.custom_lessons for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid() and public.has_role(auth.uid(),'teacher'));
create policy "students see class lessons" on public.custom_lessons for select to authenticated using (public.child_in_class(class_id));
create policy "parents see child class lessons" on public.custom_lessons for select to authenticated
  using (exists (select 1 from public.class_students cs where cs.class_id = custom_lessons.class_id and public.is_parent_of(cs.child_id)));

-- attempts
create policy "kid writes own attempts" on public.attempts for insert to authenticated with check (child_id = auth.uid());
create policy "see attempts" on public.attempts for select to authenticated using (public.can_see_child(child_id));

-- settings
create policy "see settings" on public.child_settings for select to authenticated using (public.can_see_child(child_id));
create policy "parent or kid updates settings" on public.child_settings for update to authenticated using (child_id = auth.uid() or public.is_parent_of(child_id));
create policy "parent inserts settings" on public.child_settings for insert to authenticated with check (public.is_parent_of(child_id) or child_id = auth.uid());

-- role claim for parent/teacher (non-privileged roles)
create or replace function public.claim_role(_role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if _role not in ('parent','teacher') then raise exception 'Invalid role'; end if;
  if exists (select 1 from public.user_roles where user_id = auth.uid()) then return; end if;
  insert into public.user_roles(user_id, role) values (auth.uid(), _role);
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare r text := new.raw_user_meta_data->>'role';
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  if r in ('parent','teacher') then
    insert into public.user_roles(user_id, role) values (new.id, r::public.app_role);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();