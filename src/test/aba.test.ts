import { describe, expect, it } from "vitest";
import { morePrompt, nextStepPrompt, normalizePrompt, stepStatus, supportsFor } from "@/lib/aba";

describe("prompt fading per step", () => {
  it("starts at the most supportive level (model) with no history", () => {
    expect(nextStepPrompt([])).toBe("model");
  });
  it("fades one level after 2 correct sessions at the same level", () => {
    expect(nextStepPrompt([{ prompt: "verbal", correct: true }, { prompt: "verbal", correct: true }], undefined, 2)).toBe("gestural");
  });
  it("does not fade after only 1 correct session when 2 are required", () => {
    expect(nextStepPrompt([{ prompt: "verbal", correct: true }], undefined, 2)).toBe("verbal");
  });
  it("adds one level of help after an incorrect response", () => {
    expect(nextStepPrompt([{ prompt: "visual", correct: false }])).toBe("gestural");
  });
  it("respects a caregiver hierarchy that skips levels", () => {
    expect(nextStepPrompt([{ prompt: "verbal", correct: true }, { prompt: "verbal", correct: true }], ["verbal", "visual", "independent"], 2)).toBe("visual");
  });
  it("Help moves one level more supportive", () => {
    expect(morePrompt("independent")).toBe("visual");
    expect(morePrompt("model")).toBe("model");
  });
  it("maps old full/partial records", () => {
    expect(normalizePrompt("full")).toBe("model");
    expect(normalizePrompt("partial")).toBe("verbal");
  });
});

describe("step mastery", () => {
  const ind = { prompt: "independent" as const, correct: true };
  it("mastered after 3 independent correct sessions", () => {
    expect(stepStatus([ind, ind, ind], 3)).toBe("mastered");
  });
  it("not mastered if one of the last 3 was prompted", () => {
    expect(stepStatus([ind, { prompt: "verbal", correct: true }, ind], 3)).not.toBe("mastered");
  });
});

describe("locked supports are never faded", () => {
  it("keeps visual text at the independent level when visual is locked", () => {
    expect(supportsFor("independent", ["visual"]).text).toBe(true);
    expect(supportsFor("independent", []).text).toBe(false);
  });
  it("keeps spoken audio when verbal is locked", () => {
    expect(supportsFor("independent", ["verbal"]).speak).toBe(true);
  });
});
