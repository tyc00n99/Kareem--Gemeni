import { normalizePrompt } from "@/lib/aba";

/** Legacy values full/partial plus the 5-level hierarchy in aba.ts. */
export type PromptLevel = string;

export type Attempt = {
  lesson_id: string;
  session_id: string;
  prompt_level: PromptLevel;
  created_at: string;
  correct?: boolean;
  step_index?: number;
  step_key?: string | null;
  opportunities?: number;
};

export type SessionSummary = {
  session_id: string;
  at: string;
  steps: number;
  independent: number;
  full: number;
  score: number; // independent ratio 0..1
};

/** Group attempts for one lesson into sessions, oldest first. */
export function summarizeSessions(attempts: Attempt[]): SessionSummary[] {
  const map = new Map<string, SessionSummary>();
  for (const a of attempts) {
    let s = map.get(a.session_id);
    if (!s) {
      s = { session_id: a.session_id, at: a.created_at, steps: 0, independent: 0, full: 0, score: 0 };
      map.set(a.session_id, s);
    }
    s.steps++;
    const p = normalizePrompt(a.prompt_level);
    if (p === "independent" && a.correct !== false) s.independent++;
    if (p === "model") s.full++;
    if (a.created_at < s.at) s.at = a.created_at;
  }
  const list = [...map.values()].map((s) => ({ ...s, score: s.steps ? s.independent / s.steps : 0 }));
  return list.sort((a, b) => a.at.localeCompare(b.at));
}

/** Mastered when the last `sessionsNeeded` sessions each hit `pct`% independent. */
export function isMastered(sessions: SessionSummary[], pct = 80, sessionsNeeded = 3): boolean {
  if (sessions.length < sessionsNeeded) return false;
  return sessions.slice(-sessionsNeeded).every((s) => s.score * 100 >= pct);
}

/** Prompt fading: pick the help level for the next session from the last one. */
export function nextPromptLevel(sessions: SessionSummary[]): PromptLevel {
  const last = sessions[sessions.length - 1];
  if (!last || !last.steps) return "full";
  if (last.full / last.steps >= 0.5) return "partial";
  if (last.score >= 0.8) return "independent";
  if (last.score < 0.3) return "full";
  return "partial";
}

export type LessonStatus = "new" | "learning" | "needs-help" | "mastered";

export function lessonStatus(sessions: SessionSummary[], pct = 80, n = 3): LessonStatus {
  if (!sessions.length) return "new";
  if (isMastered(sessions, pct, n)) return "mastered";
  const last = sessions[sessions.length - 1];
  if (sessions.length >= 2 && last!.score < 0.3) return "needs-help";
  return "learning";
}
