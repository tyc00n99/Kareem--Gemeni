import { describe, expect, it } from "vitest";
import { canImportVoice, VOICE_FILES } from "@/lib/voice-files";
describe("voice copy permissions", () => {
  it("allows signed-in parents", () => expect(canImportVoice(["parent"], false)).toBe(true));
  it("allows signed-in teachers", () => expect(canImportVoice(["teacher"], false)).toBe(true));
  it("allows the owner without a grown-up role", () => expect(canImportVoice([], true)).toBe(true));
  it("does not allow children", () => expect(canImportVoice(["kid"], false)).toBe(false));
  it("does not allow an account with no role", () => expect(canImportVoice([], false)).toBe(false));
  it("includes all 78 supplied recordings once", () => {
    expect(VOICE_FILES).toHaveLength(78);
    expect(new Set(VOICE_FILES).size).toBe(78);
  });
});