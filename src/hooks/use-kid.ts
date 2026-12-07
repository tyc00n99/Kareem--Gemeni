import { deriveExperience } from "@/lib/experience";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Attempt } from "@/lib/mastery";
import type { Lesson, Step } from "@/lib/content";

export function useChildSettings(childId: string | undefined) {
  return useQuery({
    queryKey: ["settings", childId],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase.from("child_settings").select("*").eq("child_id", childId!).maybeSingle();
      return data;
    },
  });
}

export function useAttempts(childId: string | undefined) {
  return useQuery({
    queryKey: ["attempts", childId],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase
        .from("attempts")
        .select("lesson_id, session_id, prompt_level, created_at, step_index, step_key, correct, opportunities")
        .eq("child_id", childId!)
        .order("created_at")
        .limit(1000);
      return (data ?? []) as Attempt[];
    },
  });
}

export function useCustomLessons() {
  return useQuery({
    queryKey: ["custom-lessons"],
    queryFn: async () => {
      const { data } = await supabase.from("custom_lessons").select("*").order("created_at", { ascending: false });
      return (data ?? []).map(
        (r): Lesson => ({ id: `c-${r.id}`, section: "teacher", title: r.title, emoji: r.emoji, steps: r.steps as unknown as Step[] }),
      );
    },
  });
}

/** Add one star; returns true if the reward goal was reached (tokens reset). */
export function useAwardToken(childId: string | undefined) {
  const qc = useQueryClient();
  return async (): Promise<boolean> => {
    if (!childId) return false;
    const { data: s } = await supabase.from("child_settings").select("tokens, token_goal").eq("child_id", childId).maybeSingle();
    if (!s) {
      await supabase.from("child_settings").insert({ child_id: childId, tokens: 1 });
      qc.invalidateQueries({ queryKey: ["settings", childId] });
      return false;
    }
    const next = s.tokens + 1;
    const reached = next >= s.token_goal;
    await supabase.from("child_settings").update({ tokens: reached ? 0 : next }).eq("child_id", childId);
    qc.invalidateQueries({ queryKey: ["settings", childId] });
    return reached;
  };
}

export function useAssignments(childId: string | undefined) {
  return useQuery({
    queryKey: ["assignments", childId],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase.from("task_assignments").select("id, task_id, purpose, created_at").eq("child_id", childId!).is("removed_at", null).order("created_at");
      return data ?? [];
    },
  });
}

/** Every assignment ever made for this child, including removed ones (history is kept). */
export function useAssignmentHistory(childId: string | undefined) {
  return useQuery({
    queryKey: ["assignments", childId, "history"],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase.from("task_assignments").select("id, task_id, purpose, created_at, removed_at").eq("child_id", childId!).order("created_at");
      return data ?? [];
    },
  });
}

export function useKidExperience(childId: string | undefined) {
  const { data: settings } = useChildSettings(childId);
  const { data: profile } = useLearningProfile(childId);
  return deriveExperience(settings, profile);
}

export type LearningProfile = NonNullable<Awaited<ReturnType<typeof fetchProfile>>>;
async function fetchProfile(childId: string) {
  const { data } = await supabase.from("learning_profiles").select("*").eq("child_id", childId).maybeSingle();
  return data;
}

/** Child's learning profile. Returns built-in defaults until a caregiver saves one. */
export function useLearningProfile(childId: string | undefined) {
  return useQuery({
    queryKey: ["learning-profile", childId],
    enabled: !!childId,
    queryFn: () => fetchProfile(childId!),
  });
}

/** Lesson steps for this child: caregiver's customized version if saved, otherwise the default. */
export function useChildSteps(childId: string | undefined, lesson: Lesson | undefined) {
  return useQuery({
    queryKey: ["child-steps", childId, lesson?.id],
    enabled: !!childId && !!lesson,
    queryFn: async () => {
      const { data } = await supabase.from("step_customizations").select("steps").eq("child_id", childId!).eq("lesson_id", lesson!.id).maybeSingle();
      const custom = (data?.steps as unknown as Step[] | undefined) ?? null;
      const steps = (custom?.length ? custom : lesson!.steps).map((s, i) => ({ ...s, key: s.key ?? String(i) }));
      return { steps, customized: !!custom?.length };
    },
  });
}

/** Which programs have the 70 extra levels switched on for this child. */
export function useExtraLevels(childId: string | undefined) {
  return useQuery({
    queryKey: ["extra-levels", childId],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase.from("extra_levels").select("sections, games").eq("child_id", childId!).maybeSingle();
      return { sections: data?.sections ?? [], games: data?.games ?? [] };
    },
  });
}

/** Levels a parent or teacher made for this child. */
export function useCustomLevels(childId: string | undefined) {
  return useQuery({
    queryKey: ["custom-levels", childId],
    enabled: !!childId,
    queryFn: async () => {
      const { data } = await supabase.from("custom_levels").select("id, program, title, emoji, steps, created_at").eq("child_id", childId!).order("created_at");
      return data ?? [];
    },
  });
}
