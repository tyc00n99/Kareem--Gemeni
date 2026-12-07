import { describe, expect, it } from "vitest";
import { LESSONS } from "@/lib/content";
import { adventureFor, isStoryLesson, safeEmoji, skillOf, storyStepKey, withChoiceCount } from "@/lib/story-adventures";

const stories = LESSONS.filter(isStoryLesson);

describe("Story Adventures", () => {
  it("covers every Stories and Seerah lesson with playable moments", () => {
    expect(stories.length).toBeGreaterThanOrEqual(100);
    for (const l of stories) {
      const a = adventureFor(l);
      expect(a.scenes.filter((s) => s.interaction).length).toBeGreaterThanOrEqual(1);
    }
  });
  it("uses at least 8 different interaction types across stories", () => {
    const kinds = new Set(stories.flatMap((l) => adventureFor(l).scenes.flatMap((s) => (s.interaction ? [s.interaction.kind] : []))));
    expect(kinds.size).toBeGreaterThanOrEqual(8);
  });
  it("never shows a person emoji in auto-built stories", () => {
    expect(safeEmoji("🧔")).toBe("🌟");
    expect(safeEmoji("🧑‍🏫")).toBe("🌟");
    expect(safeEmoji("🌊")).toBe("🌊");
  });
  it("trims choices to difficulty and keeps the answer", () => {
    const ans = { id: "a", emoji: "👤", label: "A person" };
    const others = [1, 2, 3, 4].map((n) => ({ id: `o${n}`, emoji: "🐑", label: "x" }));
    expect(withChoiceCount(ans, others, 2)).toHaveLength(2);
    expect(withChoiceCount(ans, others, 4)).toContainEqual(ans);
  });
  it("Adam's first moment asks to place the person in the garden", () => {
    const x = adventureFor(LESSONS.find((l) => l.id === "story-adam")!).scenes[0]!.interaction!;
    expect(x.kind).toBe("place");
    expect(skillOf(storyStepKey(x))).toBe("receptive-id");
  });
});
