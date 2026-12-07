import { describe, expect, it } from "vitest";
import { suggestable, taskStatus } from "@/lib/assignments";

describe("task assignment status", () => {
  it("an active assignment shows as already assigned", () => {
    expect(taskStatus("brush", [{ task_id: "brush" }], false)).toBe("assigned");
  });
  it("a removed assignment is not active", () => {
    expect(taskStatus("brush", [{ task_id: "brush", removed_at: "2026-01-01" }], false)).toBe("removed");
  });
  it("assigned tasks are never suggested again", () => {
    expect(suggestable([{ id: "brush" }, { id: "wash" }], [{ task_id: "brush" }]).map((t) => t.id)).toEqual(["wash"]);
  });
});
