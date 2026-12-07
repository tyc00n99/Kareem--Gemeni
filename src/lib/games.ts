import { LESSONS } from "@/lib/content";
import { difficulty } from "@/lib/levels";

export type Option = { label: string; emoji: string };
export type Round = { prompt: string; big: string; arabic?: boolean; options: Option[]; answer: number };

export type Game =
  | ({ id: string; kind: "choice"; title: string; emoji: string; rounds: Round[] } & Meta)
  | ({ id: string; kind: "order"; title: string; emoji: string; items: Option[] } & Meta)
  | ({ id: string; kind: "runner" | "colors" | "draw" | "memory" | "count" | "match" | "sort" | "cause" | "story" | "listen"; title: string; emoji: string } & Meta);

/** Every game has one clear instructional objective and its own mechanic. */
export type Meta = { type?: string; objective?: string; howTo?: string; theme?: string; hidden?: boolean };

const META: Record<string, Meta> = {
  runner: { type: "Movement", objective: "Recognize the names of the prophets and answer questions about their stories.", howTo: "Tap to jump over bombs and catch the prophets' names!", theme: "bg-world-coral/50" },
  match: { type: "Matching", objective: "Match things that go together in Islamic daily life.", howTo: "Drag each picture to its partner — or tap one, then the other.", theme: "bg-world-teal/50" },
  sort: { type: "Sorting", objective: "Sort objects into groups (masjid/home, wudu, day/night, kind/unkind).", howTo: "Look at the picture and tap the box it belongs in.", theme: "bg-world-sun/60" },
  "order-wudu": { type: "Sequencing", objective: "Put the steps of wudu and salah in the right order (they take turns each level).", howTo: "Tap the step that comes first, then the next one.", theme: "bg-world-teal/40" },
  memory: { type: "Memory", objective: "Remember where matching Islamic pictures are hidden.", howTo: "Flip two cards. Find the ones that are the same.", theme: "bg-sky/60" },
  // letters: hidden — the Arabic Path teaches letters in far more depth.
  cause: { type: "Cause & effect", objective: "Explore what happens when you use things in the masjid.", howTo: "Tap anything to see what happens. No wrong answers!", theme: "bg-world-lilac/50" },
  story: { type: "Storytelling", objective: "Choose kind, Islamic manners in everyday stories.", howTo: "Listen to the story and choose what the child should do.", theme: "bg-world-coral/40" },
  listen: { type: "Listening", objective: "Find a picture from a spoken word — no reading needed.", howTo: "Tap the big speaker, listen, then tap the picture.", theme: "bg-world-grass/50" },
  count: { type: "Counting", objective: "Count objects one by one.", howTo: "Tap each one to count, then tap how many.", theme: "bg-world-sun/50" },
  draw: { type: "Creative", objective: "Trace letters and draw freely to build fine-motor skills.", howTo: "Pick a color and trace the letter.", theme: "bg-world-teal/40" },
};

const duaLessons = LESSONS.filter((l) => l.section === "duas" && l.steps.some((s) => s.arabic));
const letters: [string, string][] = [["ا", "Alif"], ["ب", "Ba"], ["ت", "Ta"], ["ث", "Tha"], ["ج", "Jeem"], ["ح", "Haa"], ["خ", "Khaa"], ["د", "Dal"], ["ذ", "Dhal"], ["ر", "Ra"], ["ز", "Zay"], ["س", "Seen"], ["ش", "Sheen"], ["ص", "Sad"], ["ض", "Dad"], ["ط", "Taa"], ["ظ", "Dhaa"], ["ع", "Ayn"], ["غ", "Ghayn"], ["ف", "Fa"], ["ق", "Qaf"], ["ك", "Kaf"], ["ل", "Lam"], ["م", "Meem"], ["ن", "Noon"], ["ه", "Ha"], ["و", "Waw"], ["ي", "Ya"]];
const prayers: [string, string][] = [["🌅", "Fajr"], ["☀️", "Dhuhr"], ["🌤️", "Asr"], ["🌇", "Maghrib"], ["🌙", "Isha"]];

function pickOptions<T>(all: T[], correct: number, n = 3): { items: T[]; answer: number } {
  const others = all.filter((_, i) => i !== correct).sort(() => Math.random() - 0.5).slice(0, n - 1);
  const items = [all[correct] as T, ...others].sort(() => Math.random() - 0.5);
  return { items, answer: items.indexOf(all[correct] as T) };
}

export function buildGames(level = 1): Game[] {
  return buildAll(level).map((g) => ({ ...g, ...META[g.id], hidden: !META[g.id] }) as Game);
}

function buildAll(level: number): Game[] {
  const d = difficulty(level);
  const n = d.options;
  // Letters unlock gradually: more letters at higher levels.
  const lettersNow = letters.slice(0, Math.min(letters.length, 4 + level * 2));
  const pickRounds = <T,>(arr: T[]) => arr.map((x, i) => ({ x, i })).sort(() => Math.random() - 0.5).slice(0, d.rounds);
  return [
    { id: "runner", kind: "runner", title: "Prophet Runner", emoji: "🏃" },
    { id: "colors", kind: "colors", title: "Color match", emoji: "🎨" },
    { id: "draw", kind: "draw", title: "Draw and trace", emoji: "✏️" },
    { id: "memory", kind: "memory", title: "Memory match", emoji: "🃏" },
    { id: "count", kind: "count", title: "Let's count", emoji: "🔢" },
    { id: "match", kind: "match", title: "Match it", emoji: "🧩" },
    { id: "sort", kind: "sort", title: "Sort it", emoji: "🗂️" },
    { id: "cause", kind: "cause", title: "Masjid explorer", emoji: "✨" },
    { id: "story", kind: "story", title: "My story choices", emoji: "📚" },
    { id: "listen", kind: "listen", title: "Listen & find", emoji: "👂" },
    {
      id: "which-dua",
      kind: "choice",
      title: "Which dua?",
      emoji: "🤲",
      rounds: pickRounds(duaLessons).map(({ x: l, i: idx }) => {
        const step = l.steps.find((s) => s.arabic) ?? l.steps[0]!;
        const { items, answer } = pickOptions(duaLessons, idx, n);
        return { prompt: "When do I say this dua?", big: step.arabic!, arabic: true, options: items.map((x) => ({ label: x.title, emoji: x.emoji })), answer };
      }),
    },
    {
      id: "prayer-times",
      kind: "choice",
      title: "Prayer times",
      emoji: "🕌",
      rounds: pickRounds(prayers).map(({ x: [e], i: idx }) => {
        const { items, answer } = pickOptions(prayers, idx, Math.min(n, 5));
        return { prompt: "Which prayer is this?", big: e, options: items.map(([em, n]) => ({ label: n, emoji: em })), answer };
      }),
    },
    {
      id: "letters",
      kind: "choice",
      title: "Letter match",
      emoji: "🔤",
      rounds: pickRounds(lettersNow).map(({ x: [a], i: idx }) => {
        const { items, answer } = pickOptions(lettersNow, idx, n);
        return { prompt: "What is this letter?", big: a, arabic: true, options: items.map(([, n]) => ({ label: n, emoji: "" })), answer };
      }),
    },
    {
      // One sequencing game: odd levels = wudu, even levels = salah, so the mechanic isn't duplicated.
      id: "order-wudu",
      kind: "order",
      title: level % 2 === 1 ? "Put in order: Wudu" : "Put in order: Salah",
      emoji: "🔢",
      items: (level % 2 === 1
        ? [
            { emoji: "🙌", label: "Hands" },
            { emoji: "👄", label: "Mouth" },
            { emoji: "👃", label: "Nose" },
            { emoji: "😊", label: "Face" },
            { emoji: "💪", label: "Arms" },
            { emoji: "🧑", label: "Head" },
            { emoji: "🦶", label: "Feet" },
          ]
        : [
            { emoji: "🙌", label: "Allahu Akbar" },
            { emoji: "🤲", label: "Al-Fatiha" },
            { emoji: "🙇", label: "Ruku" },
            { emoji: "🧍", label: "Stand up" },
            { emoji: "🧎", label: "Sujood" },
            { emoji: "👉", label: "Salam" },
          ]
      ).slice(0, d.orderSteps),
    },
  ];
}
