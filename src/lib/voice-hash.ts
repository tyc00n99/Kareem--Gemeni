export function normalizeSpokenText(text: string): string {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

/**
 * Deterministic 12-hex-char hash (double FNV-1a).
 * Must stay identical to scripts/amina-shared.mjs.
 */
export function hashVoiceText(text: string): string {
  const s = normalizeSpokenText(text);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const p2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return (p1 + p2).slice(0, 12);
}

export function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}
