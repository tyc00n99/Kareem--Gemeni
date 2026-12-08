import {
  afterVoice,
  loadVoiceManifest,
  setClipVolume,
  speak as playAmina,
  stopVoice,
} from "@/lib/voice";
import { normalizeSpokenText } from "@/lib/voice-hash";

type VoiceState = "idle" | "loading" | "playing";
let state: VoiceState = "idle";
let request = 0;
const listeners = new Set<() => void>();

export const getVoiceState = () => state;
export const getServerVoiceState = (): VoiceState => "idle";
export function subscribeVoice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function updateState(next: VoiceState) {
  state = next;
  listeners.forEach((listener) => listener());
}

let volume = 1;
/** Caregiver-set voice volume (0–1). 0 mutes speech entirely. */
export function setVoiceVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
  setClipVolume(volume);
  if (volume === 0) stopSpeaking();
}

let auto = true;
/** When false (visual-first / calm), speech that starts by itself is skipped; taps still speak. */
export function setAutoSpeech(on: boolean) {
  auto = on;
  if (!on) stopSpeaking();
}

/** Automatic narration, praise and prompts. Skipped when the child is set to visual-first. */
export function speak(text: string, lang: "en" | "ar" = "en", arabic?: string) {
  if (!auto || volume === 0 || typeof window === "undefined") return;
  if (arabic && lang === "en") speakStep(text, arabic);
  else speakNow(text, lang);
}

/** Warm the Amina manifest & browser cache for upcoming clips without interrupting playback. */
export async function prepareSpeech(_text: string, _lang: "en" | "ar" = "en", _arabic?: string) {
  if (volume === 0 || typeof window === "undefined") return;
  await loadVoiceManifest();
}

/** Speech the child asked for by tapping (talk board, AAC, speaker buttons). */
export function speakNow(text: string, lang: "en" | "ar" = "en", onEnd?: () => void) {
  stopSpeaking();
  const clean = normalizeSpokenText(text);
  if (!clean || volume === 0 || typeof window === "undefined") return;

  const id = request;
  updateState("loading");
  playAmina(clean, {
    lang,
    onReady: () => {
      if (id === request) updateState("playing");
    },
    onEnd: () => {
      if (id !== request) return;
      updateState("idle");
      onEnd?.();
    },
  });
}

/** Hear a whole step; cancelling navigation also cancels the Arabic continuation. */
export function speakStep(text: string, arabic?: string) {
  speakNow(
    text,
    "en",
    arabic ? () => afterVoice(250, () => speakNow(arabic, "ar")) : undefined
  );
}

/** Play multiple Amina clips back-to-back without ever combining into an unrecorded phrase. */
export function speakSequence(texts: string[], gapMs = 140) {
  const items = texts.map((t) => normalizeSpokenText(t)).filter(Boolean);
  if (!items.length || volume === 0 || typeof window === "undefined") return;
  const playAt = (idx: number) => {
    const item = items[idx];
    if (!item) return;
    speakNow(
      item,
      undefined,
      idx + 1 < items.length ? () => afterVoice(gapMs, () => playAt(idx + 1)) : undefined
    );
  };
  playAt(0);
}

export function stopSpeaking() {
  request++;
  stopVoice();
  updateState("idle");
}
