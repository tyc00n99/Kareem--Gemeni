CREATE TABLE public.extra_levels (
  child_id uuid PRIMARY KEY,
  sections text[] NOT NULL DEFAULT '{}',
  games text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.extra_levels TO authenticated;
GRANT ALL ON public.extra_levels TO service_role;
ALTER TABLE public.extra_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "see extra levels" ON public.extra_levels FOR SELECT TO authenticated USING (public.can_see_child(child_id) OR public.is_admin());
CREATE POLICY "grown-ups add extra levels" ON public.extra_levels FOR INSERT TO authenticated WITH CHECK (public.is_parent_of(child_id) OR public.is_teacher_of(child_id));
CREATE POLICY "grown-ups edit extra levels" ON public.extra_levels FOR UPDATE TO authenticated USING (public.is_parent_of(child_id) OR public.is_teacher_of(child_id));

CREATE TABLE public.custom_levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL,
  program text NOT NULL,
  title text NOT NULL,
  emoji text NOT NULL DEFAULT '⭐',
  steps jsonb NOT NULL DEFAULT '[]',
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX custom_levels_child_idx ON public.custom_levels(child_id, program);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_levels TO authenticated;
GRANT ALL ON public.custom_levels TO service_role;
ALTER TABLE public.custom_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "see custom levels" ON public.custom_levels FOR SELECT TO authenticated USING (public.can_see_child(child_id) OR public.is_admin());
CREATE POLICY "grown-ups add custom levels" ON public.custom_levels FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND (public.is_parent_of(child_id) OR public.is_teacher_of(child_id)));
CREATE POLICY "grown-ups remove custom levels" ON public.custom_levels FOR DELETE TO authenticated USING (public.is_parent_of(child_id) OR public.is_teacher_of(child_id));