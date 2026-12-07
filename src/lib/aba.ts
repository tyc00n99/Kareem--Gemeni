/**
 * ABA-informed instructional rules: prompt hierarchy, per-step fading, step mastery.
 * Pure functions so they can be tested and reused by every teaching component.
 */

export const PROMPT_LEVELS = ["model", "verbal", "gestural", "visual", "independent"] as const;
export type Prompt = (typeof PROMPT_LEVELS)[number];

export const PROMPT_LABELS: Record<Prompt, { label: string; help: string }> = {
  model: { label: "Model", help: "Show a demonstration (video or step-by-step demo) and say the step." },
  verbal: { label: "Verbal", help: "Say the instruction out loud." },
  gestural: { label: "Gestural", help: "Point to / highlight the right answer." },
  visual: { label: "Visual", help: "Show the picture and written words." },
  independent: { label: "Independent", help: "Picture only, child responds on their own." },
};

/** Supports a child may depend on. Locked supports are always shown, never faded. */
export const SUPPORTS = ["visual", "verbal", "gestural", "text", "arabic-audio"] as const;
export type Support = (typeof SUPPORTS)[number];

/** Old attempts used full/partial/independent. */
export function normalizePrompt(p: string): Prompt {
  if (p === "full") return "model";
  if (p === "partial") return "verbal";
  return (PROMPT_LEVELS as readonly string[]).includes(p) ? (p as Prompt) : "verbal";
}

export type StepAttempt = {
  session_id: string;
  step_key: string;
  prompt_level: string;
  correct: boolean;
  created_at: string;
};

/** One entry per session for a step, oldest first. If a step was tried twice in a session, the last try counts. */
export function stepHistory(attempts: StepAttempt[], stepKey: string) {
  const bySession = new Map<string, { at: string; prompt: Prompt; correct: boolean; opportunities: number }>();
  for (const a of [...attempts].sort((x, y) => x.created_at.localeCompare(y.created_at))) {
    if (a.step_key !== stepKey) continue;
    const prev = bySession.get(a.session_id);
    bySession.set(a.session_id, {
      at: prev?.at ?? a.created_at,
      prompt: normalizePrompt(a.prompt_level),
      correct: a.correct,
      opportunities: (prev?.opportunities ?? 0) + 1,
    });
  }
  return [...bySession.values()].sort((a, b) => a.at.localeCompare(b.at));
}

/**
 * Pick the starting prompt for a step.
 * - No history: start at the most supportive level in the hierarchy (errorless start).
 * - Last `fadeAfter` sessions all correct at the current level or less: fade one level.
 * - Last session incorrect: add one level of help.
 */
export function nextStepPrompt(
  history: { prompt: Prompt; correct: boolean }[],
  hierarchy: readonly Prompt[] = PROMPT_LEVELS,
  fadeAfter = 2,
): Prompt {
  const order = hierarchy.length ? hierarchy : PROMPT_LEVELS;
  if (!history.length) return order[0]!;
  const last = history[history.length - 1]!;
  const idx = Math.max(0, order.indexOf(last.prompt));
  if (!last.correct) return order[Math.max(0, idx - 1)]!;
  const recent = history.slice(-fadeAfter);
  const steady = recent.length >= fadeAfter && recent.every((h) => h.correct && order.indexOf(h.prompt) >= idx);
  return steady ? order[Math.min(order.length - 1, idx + 1)]! : order[idx]!;
}

/** One level more help (used when the child taps Help or answers wrong). */
export function morePrompt(current: Prompt, hierarchy: readonly Prompt[] = PROMPT_LEVELS): Prompt {
  const i = hierarchy.indexOf(current);
  return hierarchy[Math.max(0, (i < 0 ? hierarchy.length : i) - 1)] ?? current;
}

export type StepStatus = "new" | "learning" | "prompted" | "mastered";

/** Step mastered when the last `sessions` sessions were all independent and correct. */
export function stepStatus(history: { prompt: Prompt; correct: boolean }[], sessions = 3): StepStatus {
  if (!history.length) return "new";
  const recent = history.slice(-sessions);
  if (recent.length >= sessions && recent.every((h) => h.correct && h.prompt === "independent")) return "mastered";
  const last = history[history.length - 1]!;
  return last.prompt === "independent" ? "learning" : "prompted";
}

/** What the screen should show for a prompt level, plus any locked supports. */
export function supportsFor(prompt: Prompt, locked: readonly string[] = []) {
  const i = PROMPT_LEVELS.indexOf(prompt);
  const has = (s: string) => locked.includes(s);
  return {
    demo: prompt === "model",
    speak: i <= 1 || has("verbal"),
    point: i <= 2 || has("gestural"),
    text: i <= 3 || has("visual") || has("text"),
  };
}

/** Share of responses that were independent per session — the prompt-dependency trend. */
export function independenceTrend(attempts: { session_id: string; prompt_level: string; created_at: string }[]) {
  const map = new Map<string, { at: string; n: number; ind: number }>();
  for (const a of attempts) {
    const s = map.get(a.session_id) ?? { at: a.created_at, n: 0, ind: 0 };
    s.n++;
    if (normalizePrompt(a.prompt_level) === "independent") s.ind++;
    if (a.created_at < s.at) s.at = a.created_at;
    map.set(a.session_id, s);
  }
  return [...map.values()].sort((a, b) => a.at.localeCompare(b.at)).map((s) => ({ at: s.at, pct: Math.round((s.ind / s.n) * 100), n: s.n }));
}
