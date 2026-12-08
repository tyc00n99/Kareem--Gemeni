import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  afterVoice,
  findClip,
  setClipVolume,
  setVoiceManifest,
  speak as speakAmina,
  stopVoice,
  wordTimings,
} from "@/lib/voice";
import { hashVoiceText } from "@/lib/voice-hash";
import {
  setAutoSpeech,
  setVoiceVolume,
  speak,
  speakNow,
  speakSequence,
  speakStep,
  stopSpeaking,
} from "@/lib/speech";

class FakeAudio {
  static all: FakeAudio[] = [];
  volume = 1;
  currentTime = 0;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = vi.fn();
  play = vi.fn(() => Promise.resolve());
  constructor(public src: string = "") {
    FakeAudio.all.push(this);
  }
}

const TEST_MANIFEST = {
  [hashVoiceText("Allah is One.")]: `/audio/amina/${hashVoiceText("Allah is One.")}.mp3`,
  [hashVoiceText("Before I eat, I say: Bismillah.")]: `/audio/amina/${hashVoiceText("Before I eat, I say: Bismillah.")}.mp3`,
  [hashVoiceText("بِسْمِ اللَّهِ")]: `/audio/amina/${hashVoiceText("بِسْمِ اللَّهِ")}.mp3`,
  [hashVoiceText("Allah made the sun.")]: `/audio/amina/${hashVoiceText("Allah made the sun.")}.mp3`,
};

beforeEach(() => {
  vi.useFakeTimers();
  FakeAudio.all = [];
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(),
    getVoices: () => [],
    speak: vi.fn(),
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      lang = "en-US";
      rate = 1;
      volume = 1;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    }
  );
  setVoiceManifest(TEST_MANIFEST);
  setVoiceVolume(1);
  setAutoSpeech(true);
});

afterEach(() => {
  stopSpeaking();
  setVoiceManifest(null);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Amina pre-generated ElevenLabs voice", () => {
  it("looks up Amina clip by text hash in manifest", () => {
    expect(findClip("Allah is One.")).toBe(
      `/audio/amina/${hashVoiceText("Allah is One.")}.mp3`
    );
  });

  it("plays Amina mp3 using a single shared Audio element without overlapping", () => {
    speakAmina("Allah is One.");
    speakAmina("Allah made the sun.");
    expect(FakeAudio.all).toHaveLength(1);
    expect(FakeAudio.all[0]?.pause).toHaveBeenCalled();
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Allah made the sun.")}.mp3`
    );
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it("automatically plays Amina clip when voice is enabled", () => {
    speak("Allah is One.");
    expect(FakeAudio.all[0]?.play).toHaveBeenCalled();
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it("respects autoSpeech=false for automatic speak()", () => {
    setAutoSpeech(false);
    speak("Allah is One.");
    expect(FakeAudio.all).toHaveLength(0);
  });

  it("respects muted sound (volume = 0) and blocks both mp3 and fallback", () => {
    setVoiceVolume(0);
    speakNow("Allah is One.");
    speakNow("Unrecorded text");
    expect(FakeAudio.all).toHaveLength(0);
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it("never falls back to browser speechSynthesis when no Amina clip exists", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onEnd = vi.fn();
    speakNow("This clip does not exist in manifest.", "en", onEnd);
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("plays sequential Amina clips back-to-back in speakSequence()", () => {
    speakSequence(["Allah is One.", "Allah made the sun."], 140);
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Allah is One.")}.mp3`
    );
    FakeAudio.all[0]?.onended?.();
    vi.advanceTimersByTime(140);
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Allah made the sun.")}.mp3`
    );
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it("plays English then Arabic after 250ms in speakStep()", () => {
    speakStep("Before I eat, I say: Bismillah.", "بِسْمِ اللَّهِ");
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Before I eat, I say: Bismillah.")}.mp3`
    );
    FakeAudio.all[0]?.onended?.();
    vi.advanceTimersByTime(249);
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Before I eat, I say: Bismillah.")}.mp3`
    );
    vi.advanceTimersByTime(1);
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("بِسْمِ اللَّهِ")}.mp3`
    );
  });

  it("cancels pending Arabic continuation when stopped", () => {
    speakStep("Before I eat, I say: Bismillah.", "بِسْمِ اللَّهِ");
    FakeAudio.all[0]?.onended?.();
    stopSpeaking();
    vi.advanceTimersByTime(300);
    expect(FakeAudio.all[0]?.src).toBe(
      `/audio/amina/${hashVoiceText("Before I eat, I say: Bismillah.")}.mp3`
    );
  });

  it("changing volume to zero cancels queued audio", () => {
    const next = vi.fn();
    afterVoice(250, next);
    setClipVolume(0);
    vi.advanceTimersByTime(250);
    expect(next).not.toHaveBeenCalled();
    stopVoice();
  });

  it("computes wordTimings weights properly", () => {
    const times = wordTimings("I everything. go", 10);
    expect(times[1]?.end ?? 0).toBeGreaterThan(7);
    expect(times[2]?.end).toBeCloseTo(10);
  });
});
