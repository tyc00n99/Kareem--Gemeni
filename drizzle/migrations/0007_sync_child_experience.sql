ALTER TABLE public.task_assignments ADD COLUMN IF NOT EXISTS removed_at timestamptz;
ALTER TABLE public.task_assignments ADD COLUMN IF NOT EXISTS removed_by uuid;
ALTER TABLE public.task_assignments ADD COLUMN IF NOT EXISTS purpose text;
ALTER TABLE public.task_assignments ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.task_assignments t SET removed_at = now()
  WHERE removed_at IS NULL AND EXISTS (SELECT 1 FROM public.task_assignments o WHERE o.child_id = t.child_id AND o.task_id = t.task_id AND o.removed_at IS NULL AND (o.created_at, o.id) < (t.created_at, t.id));
CREATE UNIQUE INDEX IF NOT EXISTS task_assignments_one_active
  ON public.task_assignments (child_id, task_id, coalesce(lower(purpose), '')) WHERE removed_at IS NULL;
GRANT UPDATE ON public.task_assignments TO authenticated;
CREATE POLICY "grown-ups edit assignments" ON public.task_assignments FOR UPDATE TO authenticated
  USING (public.is_parent_of(child_id) OR public.is_teacher_of(child_id))
  WITH CHECK (public.is_parent_of(child_id) OR public.is_teacher_of(child_id));

ALTER TABLE public.learning_profiles ADD COLUMN IF NOT EXISTS low_brightness boolean NOT NULL DEFAULT false;
ALTER TABLE public.learning_profiles ADD COLUMN IF NOT EXISTS visual_over_sound boolean NOT NULL DEFAULT false;
ALTER TABLE public.learning_profiles ADD COLUMN IF NOT EXISTS sound_effects boolean NOT NULL DEFAULT true;
ALTER TABLE public.learning_profiles ADD COLUMN IF NOT EXISTS updated_by uuid;
CREATE POLICY "teacher creates profile" ON public.learning_profiles FOR INSERT TO authenticated
  WITH CHECK (public.is_teacher_of(child_id));
CREATE POLICY "teacher updates profile" ON public.learning_profiles FOR UPDATE TO authenticated
  USING (public.is_teacher_of(child_id)) WITH CHECK (public.is_teacher_of(child_id));
CREATE POLICY "parent or teacher updates settings check" ON public.child_settings AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);