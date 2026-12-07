import { describe, it, expect } from "vitest";
import { isMastered, nextPromptLevel, summarizeSessions, type Attempt } from "@/lib/mastery";

function session(id: string, day: number, levels: Attempt["prompt_level"][]): Attempt[] {
  return levels.map((l) => ({
    lesson_id: "x",
    session_id: id,
    prompt_level: l,
    created_at: `2026-01-${String(day).padStart(2, "0")}T00:00:00Z`,
  }));
}
const I = "independent" as const;
const P = "partial" as const;
const F = "full" as const;

describe("mastery rule: 80% independent across 3 sessions", () => {
  it("is mastered with 3 sessions at 80%", () => {
    const s = summarizeSessions([
      ...session("a", 1, [I, I, I, I, P]),
      ...session("b", 2, [I, I, I, I, P]),
      ...session("c", 3, [I, I, I, I, I]),
    ]);
    expect(isMastered(s)).toBe(true);
  });
  it("is not mastered with only 2 sessions", () => {
    const s = summarizeSessions([...session("a", 1, [I, I]), ...session("b", 2, [I, I])]);
    expect(isMastered(s)).toBe(false);
  });
  it("is not mastered if one recent session is below 80%", () => {
    const s = summarizeSessions([
      ...session("a", 1, [I, I, I, I, I]),
      ...session("b", 2, [I, I, I, P, P]),
      ...session("c", 3, [I, I, I, I, I]),
    ]);
    expect(isMastered(s)).toBe(false);
  });
});

describe("prompt fading", () => {
  it("starts with full help", () => expect(nextPromptLevel([])).toBe("full"));
  it("moves from full help to partial", () =>
    expect(nextPromptLevel(summarizeSessions(session("a", 1, [F, F, F])))).toBe("partial"));
  it("moves to independent after a strong session", () =>
    expect(nextPromptLevel(summarizeSessions(session("a", 1, [I, I, I, I, P])))).toBe("independent"));
});
