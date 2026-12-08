import { supabase } from "@/integrations/supabase/client";
import { hashVoiceText, isArabicText, normalizeSpokenText } from "@/lib/voice-hash";
import bundledManifest from "@/lib/amina-manifest.json";

export const VOICE_BUCKET = "voice";
export const VOICE_FILES: string[] = [];

export async function voiceUrl(file: string) {
  const { data, error } = await supabase.storage.from(VOICE_BUCKET).createSignedUrl(file, 300);
  if (error || !data?.signedUrl) throw new Error("Voice clip unavailable");
  return data.signedUrl;
}

export function normalizeVoiceText(text: string) {
  return text.normalize("NFKD").toLowerCase().replace(/[\p{M}\p{P}\p{S}]/gu, "").replace(/\s+/g, " ").trim();
}

export type AminaManifest = Record<string, string>;

let manifestCache: AminaManifest | null = bundledManifest as AminaManifest;
let manifestPromise: Promise<AminaManifest> | null = null;

/** Allow tests or bootstrap code to inject a manifest directly. */
export function setVoiceManifest(next: AminaManifest | null) {
  manifestCache = next ?? (bundledManifest as AminaManifest);
  manifestPromise = null;
  sharedAudio = undefined;
}

export async function loadVoiceManifest(): Promise<AminaManifest> {
  if (manifestCache) return manifestCache;
  if (manifestPromise) return manifestPromise;
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    return {};
  }
  manifestPromise = fetch("/audio/amina/manifest.json")
    .then((res) => (res.ok ? (res.json() as Promise<AminaManifest>) : {}))
    .then((data) => {
      manifestCache = data ?? {};
      return manifestCache;
    })
    .catch(() => {
      manifestCache = {};
      return manifestCache;
    });
  return manifestPromise;
}

export function findClip(text: string): string | undefined {
  if (!manifestCache) return undefined;
  return manifestCache[hashVoiceText(text)];
}

/** Single shared Audio element so voices never overlap. */
let sharedAudio: HTMLAudioElement | undefined;
let pending: ReturnType<typeof setTimeout> | undefined;
let generation = 0;
let volume = 1;

function getSharedAudio(): HTMLAudioElement | undefined {
  if (typeof window === "undefined" || typeof Audio === "undefined") return undefined;
  if (!sharedAudio) {
    sharedAudio = new Audio();
  }
  return sharedAudio;
}

export function getClipVolume() {
  return volume;
}

export function setClipVolume(value: number) {
  volume = Math.max(0, Math.min(1, value));
  if (!volume) {
    stopVoice();
  } else if (sharedAudio) {
    sharedAudio.volume = volume;
  }
}

export function stopVoice() {
  generation++;
  if (pending) clearTimeout(pending);
  pending = undefined;
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // Ignore pause/seek errors in jsdom or unloaded media
    }
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

/** A new request or navigation invalidates both the clip and its delayed continuation. */
export function afterVoice(delay: number, next: () => void) {
  const id = generation;
  pending = setTimeout(() => {
    pending = undefined;
    if (id === generation && volume > 0) next();
  }, delay);
}

function reportMissingClip(text: string, onEnd?: () => void) {
  if (import.meta.env?.DEV) {
    console.warn(`[amina-voice] Missing Amina clip (${hashVoiceText(text)}), skipping playback:`, text);
  }
  onEnd?.();
}

/**
 * Shared Amina voice player:
 * 1. Stops any currently playing audio (single shared Audio element, zero overlap).
 * 2. Respects the app's sound on/off & volume setting.
 * 3. Hashes `text`, looks up `/audio/amina/<hash>.mp3` in manifest.json, and plays it.
 * 4. Never falls back to browser speechSynthesis so the user only ever hears Amina.
 */
export function speak(
  text: string,
  options?: {
    lang?: "en" | "ar";
    onEnd?: () => void;
    onReady?: () => void;
  }
) {
  stopVoice();
  const clean = normalizeSpokenText(text);
  if (!clean || typeof window === "undefined" || volume === 0) {
    options?.onEnd?.();
    return;
  }

  const lang = options?.lang ?? (isArabicText(clean) ? "ar" : "en");
  void lang;
  const id = generation;
  const hash = hashVoiceText(clean);

  const playResolved = (manifest: AminaManifest) => {
    if (id !== generation || volume === 0) return;
    const clipUrl = manifest[hash];
    const audio = getSharedAudio();
    if (!clipUrl || !audio) {
      reportMissingClip(clean, options?.onEnd);
      return;
    }

    let settled = false;
    const finish = (cb?: () => void) => {
      if (settled || id !== generation) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      cb?.();
    };

    audio.muted = false;
    audio.volume = volume;
    audio.onended = () => finish(options?.onEnd);
    audio.onerror = () => {
      if (settled || id !== generation) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      reportMissingClip(clean, options?.onEnd);
    };
    audio.src = clipUrl;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (id === generation) options?.onReady?.();
        })
        .catch(() => {
          if (settled || id !== generation) return;
          settled = true;
          audio.onended = null;
          audio.onerror = null;
          options?.onEnd?.();
        });
    } else {
      options?.onReady?.();
    }
  };

  if (manifestCache) {
    playResolved(manifestCache);
  } else {
    void loadVoiceManifest().then(playResolved);
  }
}

export function playClip(file: string, onEnd?: () => void, onError?: () => void) {
  playAudioUrl(() => voiceUrl(file), onEnd, onError);
}

export function playAudioUrl(
  resolveUrl: () => Promise<string>,
  onEnd?: () => void,
  onError?: () => void,
  onReady?: () => void
) {
  stopVoice();
  if (typeof window === "undefined" || volume === 0) return;
  const id = generation;
  const audio = getSharedAudio();
  if (!audio) return;
  audio.volume = volume;
  let settled = false;
  const finish = (callback?: () => void) => {
    if (settled || id !== generation) return;
    settled = true;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
    } catch {
      // Ignore
    }
    callback?.();
  };
  audio.onended = () => finish(onEnd);
  audio.onerror = () => finish(onError);
  void resolveUrl()
    .then((url) => {
      if (id !== generation || volume === 0) return;
      audio.src = url;
      return audio.play().then(() => {
        if (id === generation) onReady?.();
      });
    })
    .catch(() => finish(onError));
}

/** Duration-weighted boundaries for consumers that highlight narration words. */
export function wordTimings(text: string, duration: number) {
  const words = text.match(/\S+/g) ?? [];
  const weights = words.map(
    (word) => word.replace(/[\p{P}]/gu, "").length + (/[.,!?;:]$/.test(word) ? 3 : 0)
  );
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = 0;
  return words.map((word, index) => {
    const start = cursor;
    cursor += total ? ((weights[index] ?? 0) / total) * duration : 0;
    return { word, start, end: cursor };
  });
}
