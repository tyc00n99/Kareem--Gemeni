create table public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null,
  task_id text not null,
  assigned_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (child_id, task_id)
);
grant select, insert, delete on public.task_assignments to authenticated;
grant all on public.task_assignments to service_role;
alter table public.task_assignments enable row level security;
create policy "see assignments" on public.task_assignments for select to authenticated using (public.can_see_child(child_id) or public.is_admin());
create policy "grown-ups assign" on public.task_assignments for insert to authenticated with check (assigned_by = auth.uid() and (public.is_parent_of(child_id) or public.is_teacher_of(child_id)));
create policy "grown-ups unassign" on public.task_assignments for delete to authenticated using (public.is_parent_of(child_id) or public.is_teacher_of(child_id));