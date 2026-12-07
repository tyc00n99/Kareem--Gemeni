create table public.learning_profiles (
  child_id uuid primary key,
  communication_method text not null default 'mixed',
  learning_preferences text[] not null default '{visual}',
  sensory_preferences text[] not null default '{}',
  skill_level text not null default 'beginner',
  prompt_hierarchy text[] not null default '{model,verbal,gestural,visual,independent}',
  fade_after_sessions integer not null default 2,
  locked_supports text[] not null default '{}',
  wait_time_sec integer not null default 5,
  errorless boolean not null default true,
  response_mode text not null default 'both',
  reduced_motion boolean not null default false,
  audio_volume numeric not null default 1,
  simplified_layout boolean not null default false,
  token_board boolean not null default true,
  praise boolean not null default true,
  animations boolean not null default true,
  goals jsonb not null default '[]'::jsonb,
  pathway text[] not null default '{wudu-steps,prayer-steps}',
  aac_buttons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.learning_profiles to authenticated;
grant all on public.learning_profiles to service_role;
alter table public.learning_profiles enable row level security;
create policy "see profile" on public.learning_profiles for select to authenticated using (public.can_see_child(child_id) or public.is_admin());
create policy "parent creates profile" on public.learning_profiles for insert to authenticated with check (public.is_parent_of(child_id) or child_id = auth.uid());
create policy "parent updates profile" on public.learning_profiles for update to authenticated using (public.is_parent_of(child_id));

create table public.step_customizations (
  child_id uuid not null,
  lesson_id text not null,
  steps jsonb not null default '[]'::jsonb,
  updated_by uuid not null default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (child_id, lesson_id)
);
grant select, insert, update, delete on public.step_customizations to authenticated;
grant all on public.step_customizations to service_role;
alter table public.step_customizations enable row level security;
create policy "see custom steps" on public.step_customizations for select to authenticated using (public.can_see_child(child_id) or public.is_admin());
create policy "grown-ups add custom steps" on public.step_customizations for insert to authenticated with check (public.is_parent_of(child_id) or public.is_teacher_of(child_id));
create policy "grown-ups edit custom steps" on public.step_customizations for update to authenticated using (public.is_parent_of(child_id) or public.is_teacher_of(child_id));
create policy "grown-ups remove custom steps" on public.step_customizations for delete to authenticated using (public.is_parent_of(child_id) or public.is_teacher_of(child_id));

create table public.caregiver_notes (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null,
  lesson_id text,
  step_index integer,
  note text not null,
  author_id uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.caregiver_notes to authenticated;
grant all on public.caregiver_notes to service_role;
alter table public.caregiver_notes enable row level security;
create policy "grown-ups see notes" on public.caregiver_notes for select to authenticated using (public.is_parent_of(child_id) or public.is_teacher_of(child_id) or public.is_admin());
create policy "grown-ups add notes" on public.caregiver_notes for insert to authenticated with check (author_id = auth.uid() and (public.is_parent_of(child_id) or public.is_teacher_of(child_id)));
create policy "authors remove notes" on public.caregiver_notes for delete to authenticated using (author_id = auth.uid());

alter table public.attempts add column correct boolean not null default true;
alter table public.attempts add column opportunities integer not null default 1;
alter table public.attempts add column step_key text;

alter publication supabase_realtime add table public.learning_profiles;