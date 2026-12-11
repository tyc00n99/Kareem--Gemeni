import { describe, it, expect } from "vitest";
import { activeUnlockedLessonId, isMastered, nextPromptLevel, sectionLockStates, summarizeSessions, type Attempt } from "@/lib/mastery";

function session(id: string, day: number, levels: Attempt["prompt_level"][], lessonId = "x"): Attempt[] {
  return levels.map((l) => ({
    lesson_id: lessonId,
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

describe("sequential section locking", () => {
  const lessons = [
    { id: "l1", title: "Level One" },
    { id: "l2", title: "Level Two" },
    { id: "l3", title: "Level Three" },
  ];

  it("opens only level 1 when no attempts exist", () => {
    const states = sectionLockStates(lessons, []);
    expect(states.map((s) => s.locked)).toEqual([false, true, true]);
    expect(states[1]?.requiredLessonId).toBe("l1");
    expect(states[1]?.requiredLessonTitle).toBe("Level One");
    expect(activeUnlockedLessonId(states)).toBe("l1");
  });

  it("keeps level 2 locked on partial progress and tracks qualifyingStreak", () => {
    const attempts = [
      ...session("s1", 1, [I, I, I, I, P], "l1"),
      ...session("s2", 2, [I, I, I, I, I], "l1"),
    ];
    const states = sectionLockStates(lessons, attempts);
    expect(states[0]?.locked).toBe(false);
    expect(states[0]?.qualifyingStreak).toBe(2);
    expect(states[1]?.locked).toBe(true);
    expect(states[2]?.locked).toBe(true);
  });

  it("unlocks level 2 once level 1 hits mastery while keeping level 3 locked", () => {
    const attempts = [
      ...session("s1", 1, [I, I, I, I, P], "l1"),
      ...session("s2", 2, [I, I, I, I, P], "l1"),
      ...session("s3", 3, [I, I, I, I, I], "l1"),
    ];
    const states = sectionLockStates(lessons, attempts);
    expect(states[0]?.mastered).toBe(true);
    expect(states.map((s) => s.locked)).toEqual([false, false, true]);
    expect(activeUnlockedLessonId(states)).toBe("l2");
  });

  it("respects custom masteryPct and masterySessions", () => {
    const attempts = [
      ...session("s1", 1, [I, I, I, I, P], "l1"), // 80%
      ...session("s2", 2, [I, I, I, I, I], "l1"), // 100%
    ];
    const strict = sectionLockStates(lessons, attempts, { masteryPct: 90, masterySessions: 2 });
    expect(strict[1]?.locked).toBe(true);
    const lenient = sectionLockStates(lessons, attempts, { masteryPct: 80, masterySessions: 2 });
    expect(lenient[1]?.locked).toBe(false);
  });

  it("keeps already-mastered later levels unlocked even if an earlier level is not mastered", () => {
    const attempts = [
      ...session("s1", 1, [I, I, I], "l2"),
      ...session("s2", 2, [I, I, I], "l2"),
      ...session("s3", 3, [I, I, I], "l2"),
    ];
    const states = sectionLockStates(lessons, attempts);
    expect(states.map((s) => s.locked)).toEqual([false, false, false]);
  });

  it("unlocks all levels when unlockAll is true", () => {
    const states = sectionLockStates(lessons, [], { unlockAll: true });
    expect(states.map((s) => s.locked)).toEqual([false, false, false]);
  });
});
