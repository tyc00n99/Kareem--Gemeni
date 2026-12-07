import { describe, expect, it } from "vitest";
import { LETTERS, LEVELS, VOCAB, form, connectsForward, scoreCheck, readConfig, levelStates, levelLessonId, CHECK_KEY } from "@/lib/arabic";

describe("Arabic Path", () => {
  it("has all 28 letters, introduced two per level starting with alif", () => {
    expect(LETTERS).toHaveLength(28);
    const letterLevels = LEVELS.filter((l) => l.stage === "letters");
    expect(letterLevels).toHaveLength(14);
    expect(letterLevels[0]!.letters[0]).toBe("ا");
    expect(new Set(letterLevels.flatMap((l) => l.letters)).size).toBe(28);
  });
  it("every level has a mastery check and several games", () => {
    for (const l of LEVELS) { expect(l.activities.at(-1)).toBe("check"); expect(l.activities.length).toBeGreaterThanOrEqual(3); }
  });
  it("only the six non-connectors stop joining forward", () => {
    expect(LETTERS.filter((l) => !connectsForward(l.ch)).map((l) => l.ch).sort()).toEqual(["ا", "د", "ذ", "ر", "ز", "و"].sort());
    expect(form("د", "beginning")).toBe("د");
    expect(form("ب", "middle")).toBe("\u200Dب\u200D");
  });
  it("includes the requested Quran words with references", () => {
    const words = VOCAB.flat();
    for (const p of ["الله", "رب", "كتاب", "نور", "رحمة", "يوم", "أرض", "سماء"]) expect(words.find((w) => w.plain === p)?.ref).toBeTruthy();
  });
  it("mastery check honors caregiver pass score and hint setting", () => {
    const res = [{ correct: true, prompt: "independent" }, { correct: true, prompt: "visual" }, { correct: true, prompt: "independent" }, { correct: false, prompt: "gestural" }];
    expect(scoreCheck(res, readConfig({ passPct: 75 })).passed).toBe(false);
    expect(scoreCheck(res, readConfig({ passPct: 75, hintsCount: true })).passed).toBe(true);
  });
  it("next level unlocks only after the previous check is passed", () => {
    const cfg = readConfig({});
    expect(levelStates([], cfg)[1]!.status).toBe("locked");
    const passed = [{ lesson_id: levelLessonId("l1"), step_key: CHECK_KEY, correct: true, prompt_level: "independent", created_at: new Date().toISOString() }];
    expect(levelStates(passed, cfg)[1]!.status).toBe("open");
    expect(levelStates([], readConfig({ unlockAll: true }))[5]!.status).toBe("open");
  });
});
