import { describe, expect, it } from "vitest";
import { difficulty, nextLevel } from "@/lib/levels";
import { SECTIONS, lessonsFor } from "@/lib/content";
import { TASKS } from "@/lib/task-library";

describe("program counts", () => {
  it("every section has at least 50 programs", () => {
    for (const s of SECTIONS) expect(lessonsFor(s.id).length, s.id).toBeGreaterThanOrEqual(50);
  });
  it("has at least 20 ready-made tasks", () => {
    expect(TASKS.length).toBeGreaterThanOrEqual(20);
  });
});

describe("game levels", () => {
  it("finishing a game goes up one level", () => {
    expect(nextLevel(1)).toBe(2);
    expect(nextLevel(7)).toBe(8);
  });
  it("higher levels are harder", () => {
    expect(difficulty(5).countMax).toBeGreaterThan(difficulty(1).countMax);
    expect(difficulty(5).pairs).toBeGreaterThan(difficulty(1).pairs);
    expect(difficulty(5).runnerSpeed).toBeGreaterThan(difficulty(1).runnerSpeed);
  });
});

import { bonusLessonsFor, findBonusLesson } from "@/lib/extra-levels";
import { BONUS_MAX_LEVEL, MAX_LEVEL } from "@/lib/levels";
describe("extra levels", () => {
  it("every section can get at least 70 more levels", () => {
    for (const s of SECTIONS) expect(bonusLessonsFor(s.id).length, s.id).toBeGreaterThanOrEqual(70);
  });
  it("bonus lessons can be found by id", () => {
    expect(findBonusLesson("bonus-wudu-70")?.section).toBe("wudu");
    expect(findBonusLesson("bonus-wudu-71")).toBeUndefined();
  });
  it("games gain 70 levels when turned on", () => {
    expect(BONUS_MAX_LEVEL - MAX_LEVEL).toBe(70);
    expect(nextLevel(50)).toBe(50);
    expect(nextLevel(50, BONUS_MAX_LEVEL)).toBe(51);
    expect(difficulty(120).runnerSpeed).toBeGreaterThan(difficulty(50).runnerSpeed);
  });
});
