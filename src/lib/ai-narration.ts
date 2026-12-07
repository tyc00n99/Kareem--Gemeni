import { z } from "zod";

export const narrationInput = z.object({
  text: z.string().trim().min(1).max(1800),
  lang: z.enum(["en", "ar"]),
});

/** Bound individual requests without dropping the end of long story passages. */
export function narrationParts(text: string): string[] {
  const parts: string[] = [];
  let remaining = text.trim();
  while (remaining.length > 1400) {
    const space = remaining.lastIndexOf(" ", 1400);
    const cut = space > 0 ? space : 1400;
    parts.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut).trimStart();
  }
  if (remaining) parts.push(remaining);
  return parts;
}