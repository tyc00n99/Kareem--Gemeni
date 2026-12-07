import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Refreshes progress screens the moment a child finishes a step, task or earns a star. */
export function useLiveProgress(enabled = true) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => {
      for (const k of ["attempts", "settings", "assignments", "teacher", "admin-overview", "children", "learning-profile", "child-steps", "extra-levels", "custom-levels", "custom-lessons"]) qc.invalidateQueries({ queryKey: [k] });
    };
    const ch = supabase.channel(`progress-${Math.random().toString(36).slice(2)}`);
    for (const table of ["attempts", "task_assignments", "child_settings", "learning_profiles", "step_customizations", "extra_levels", "custom_levels", "custom_lessons"]) {
      ch.on("postgres_changes", { event: "*", schema: "public", table }, refresh);
    }
    ch.subscribe();
    const timer = window.setInterval(refresh, 15000);
    return () => { window.clearInterval(timer); supabase.removeChannel(ch); };
  }, [enabled, qc]);
}

/**
 * Child side: when a parent or teacher saves a setting, task, step list or level for this child,
 * refetch it so the child's screen changes right away (no sign-out needed).
 */
export function useKidLiveSync(childId: string | undefined) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!childId) return;
    const map: Record<string, string> = {
      learning_profiles: "learning-profile",
      child_settings: "settings",
      task_assignments: "assignments",
      step_customizations: "child-steps",
      extra_levels: "extra-levels",
      custom_levels: "custom-levels",
    };
    const ch = supabase.channel(`kid-${childId}-${Math.random().toString(36).slice(2)}`);
    for (const [table, key] of Object.entries(map)) {
      ch.on("postgres_changes", { event: "*", schema: "public", table, filter: `child_id=eq.${childId}` }, () => {
        qc.invalidateQueries({ queryKey: [key, childId] });
      });
    }
    ch.subscribe();
    const onFocus = () => { for (const key of Object.values(map)) qc.invalidateQueries({ queryKey: [key, childId] }); };
    const timer = window.setInterval(onFocus, 15000);
    window.addEventListener("focus", onFocus);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", onFocus); supabase.removeChannel(ch); };
  }, [childId, qc]);
}
