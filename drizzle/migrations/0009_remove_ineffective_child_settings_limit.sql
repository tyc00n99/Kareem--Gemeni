-- Remove only the redundant restrictive policy; existing owner/parent checks remain.
DO $$
DECLARE
  policies_before jsonb;
  policies_after jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.policyname), '[]'::jsonb)
  INTO policies_before
  FROM pg_policies p
  WHERE p.schemaname = 'public' AND p.tablename = 'child_settings'
    AND p.policyname <> 'parent or teacher updates settings check';

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'child_settings'
      AND policyname = 'parent or teacher updates settings check'
      AND (permissive <> 'RESTRICTIVE' OR cmd <> 'UPDATE'
        OR qual IS DISTINCT FROM 'true' OR with_check IS DISTINCT FROM 'true')
  ) THEN
    RAISE EXCEPTION 'Refusing to remove a non-tautological child settings policy';
  END IF;

  DROP POLICY IF EXISTS "parent or teacher updates settings check" ON public.child_settings;

  -- Regression checks: unrelated policies and row protection must be preserved.
  SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.policyname), '[]'::jsonb)
  INTO policies_after
  FROM pg_policies p
  WHERE p.schemaname = 'public' AND p.tablename = 'child_settings'
    AND p.policyname <> 'parent or teacher updates settings check';

  IF policies_after IS DISTINCT FROM policies_before THEN
    RAISE EXCEPTION 'Child settings access rules changed unexpectedly';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'child_settings' AND c.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Child settings row protection must remain enabled';
  END IF;
END
$$;