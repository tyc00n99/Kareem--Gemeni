import { deriveExperience } from "@/lib/experience";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { useChildSettings, useLearningProfile } from "@/hooks/use-kid";
import { speak } from "@/lib/speech";
import type { Prompt } from "@/lib/aba";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mascot";

/**
 * Everything a game needs from the child's learning profile, plus a recorder that stores
 * every response with its prompt level so games show up in skill tracking.
 */
export function useGameSupport(gameId: string) {
  const { data: me } = useMe();
  const { data: settings } = useChildSettings(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const sessionId = useRef(crypto.randomUUID());
  const exp = deriveExperience(settings, profile);
  const quiet = exp.quiet;
  const reduced = exp.reduced;
  const lively = exp.motion === "high";
  const waitSec = Math.max(2, profile?.wait_time_sec ?? 6);
  const errorless = profile?.errorless ?? true;
  const praise = exp.praise;

  const say = useCallback((t: string) => { if (!quiet) speak(t); }, [quiet]);
  const record = useCallback(
    async (item: string, prompt: Prompt, correct: boolean, opportunities = 1) => {
      if (!me?.id) return;
      await supabase.from("attempts").insert({
        child_id: me.id,
        lesson_id: `game-${gameId}`,
        session_id: sessionId.current,
        step_index: 0,
        step_key: item,
        prompt_level: prompt,
        correct,
        opportunities,
      });
    },
    [me?.id, gameId],
  );
  const demoFirst = (profile?.learning_preferences ?? []).includes("visual") || (profile?.skill_level ?? "beginner") === "beginner";
  return useMemo(() => ({ quiet, reduced, lively, waitSec, errorless, praise, say, record, demoFirst }), [quiet, reduced, lively, waitSec, errorless, praise, say, record, demoFirst]);
}

/**
 * Per-item prompting for games: starts independent; after the wait time with no response,
 * or after a wrong try, it moves to a gestural prompt (highlight). Tracks tries for recording.
 */
export function useItemPrompt(itemKey: string, waitSec: number) {
  const [prompt, setPrompt] = useState<Prompt>("independent");
  const [tries, setTries] = useState(0);
  useEffect(() => {
    setPrompt("independent");
    setTries(0);
    const t = setTimeout(() => setPrompt("gestural"), waitSec * 1000);
    return () => clearTimeout(t);
  }, [itemKey, waitSec]);
  return {
    prompt,
    hint: prompt !== "independent",
    tries,
    miss: () => { setTries((n) => n + 1); setPrompt("gestural"); },
    hit: () => setTries((n) => n + 1),
  };
}

/** Objective + optional demonstration screen shown before a game starts. */
export function GameIntro({ title, objective, demo, howTo, onStart, theme }: { title: string; objective: string; demo: ReactNode; howTo: string; onStart: () => void; theme: string }) {
  const [showDemo, setShowDemo] = useState(false);
  return (
    <div className={`animate-pop space-y-5 rounded-[2rem] p-6 shadow-soft ${theme}`}>
      <Mascot say={howTo} />
      <div className="rounded-3xl bg-card/90 p-5">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        <p className="mt-1 text-muted-foreground">🎯 {objective}</p>
      </div>
      {showDemo && <div className="rounded-3xl bg-card/90 p-4">{demo}</div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="xl" variant="kid" onClick={() => setShowDemo((v) => !v)}>👀 {showDemo ? "Hide" : "Show me how"}</Button>
        <Button size="xl" variant="success" onClick={onStart}>▶️ Start</Button>
      </div>
    </div>
  );
}

export function useShuffled<T>(items: T[], dep: unknown) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const [s, setS] = useState<T[]>(() => [...items].sort(() => Math.random() - 0.5));
  useEffect(() => setS([...items].sort(() => Math.random() - 0.5)), [dep]);
  return s;
}
