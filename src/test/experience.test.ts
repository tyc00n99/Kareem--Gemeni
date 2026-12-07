import { describe, expect, it } from "vitest";
import { deriveExperience } from "@/lib/experience";

describe("child experience from grown-up settings", () => {
  it("Sound off mutes requested recordings as well as effects", () => {
    expect(deriveExperience({}, { sound_effects: false, audio_volume: 1 }).voiceVolume).toBe(0);
  });
  it("reduced brightness dims the screen and stops motion", () => {
    const e = deriveExperience({}, { low_brightness: true });
    expect(e.dim).toBe(true);
    expect(e.reduced).toBe(true);
    expect(e.celebrations).toBe(false);
  });
  it("visual over sound stops automatic narration and sound effects but keeps tap-to-hear", () => {
    const e = deriveExperience({}, { visual_over_sound: true, audio_volume: 1 });
    expect(e.autoSpeech).toBe(false);
    expect(e.quiet).toBe(true);
    expect(e.visualFirst).toBe(true);
    expect(e.voiceVolume).toBe(1);
  });
  it("calm mode mutes everything", () => {
    const e = deriveExperience({ calm_mode: true }, { audio_volume: 1 });
    expect(e.voiceVolume).toBe(0);
    expect(e.autoSpeech).toBe(false);
  });
  it("no saved profile keeps sound and motion on", () => {
    const e = deriveExperience(null, null);
    expect(e.autoSpeech).toBe(true);
    expect(e.reduced).toBe(false);
    expect(e.dim).toBe(false);
  });
  it("needs-movement turns movement up and adds movement breaks", () => {
    const e = deriveExperience({}, { sensory_preferences: ["needs-movement"] });
    expect(e.motion).toBe("high");
    expect(e.movementBreaks).toBe(true);
  });
  it("reduced motion wins over needs-movement", () => {
    const e = deriveExperience({}, { sensory_preferences: ["needs-movement"], reduced_motion: true });
    expect(e.motion).toBe("low");
  });
  it("calm mode stops movement breaks", () => {
    expect(deriveExperience({ calm_mode: true }, { sensory_preferences: ["needs-movement"] }).movementBreaks).toBe(false);
  });
  it("no needs selected keeps standard movement", () => {
    expect(deriveExperience(null, null).motion).toBe("standard");
  });
});
