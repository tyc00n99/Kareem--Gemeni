/**
 * Arabic Path: a progressive, mastery-gated path from single letters to Quranic vocabulary.
 * Content is static; progress is stored as attempts with lesson_id "arabic-<levelId>".
 *
 * Joining is shown with real Unicode shaping: a zero-width joiner (U+200D) on a side forces
 * the connected form, so initial = L+ZWJ, medial = ZWJ+L+ZWJ, final = ZWJ+L.
 * The six non-connecting letters (ا د ذ ر ز و) never join to the letter after them.
 */

export type Letter = { ch: string; name: string; arName: string; sound: string };

export const LETTERS: Letter[] = [
  { ch: "ا", name: "Alif", arName: "أَلِف", sound: "a" },
  { ch: "ب", name: "Ba", arName: "بَاء", sound: "b" },
  { ch: "ت", name: "Ta", arName: "تَاء", sound: "t" },
  { ch: "ث", name: "Tha", arName: "ثَاء", sound: "th" },
  { ch: "ج", name: "Jim", arName: "جِيم", sound: "j" },
  { ch: "ح", name: "Ha (deep)", arName: "حَاء", sound: "ḥ" },
  { ch: "خ", name: "Kha", arName: "خَاء", sound: "kh" },
  { ch: "د", name: "Dal", arName: "دَال", sound: "d" },
  { ch: "ذ", name: "Dhal", arName: "ذَال", sound: "dh" },
  { ch: "ر", name: "Ra", arName: "رَاء", sound: "r" },
  { ch: "ز", name: "Zay", arName: "زَاي", sound: "z" },
  { ch: "س", name: "Sin", arName: "سِين", sound: "s" },
  { ch: "ش", name: "Shin", arName: "شِين", sound: "sh" },
  { ch: "ص", name: "Sad", arName: "صَاد", sound: "ṣ" },
  { ch: "ض", name: "Dad", arName: "ضَاد", sound: "ḍ" },
  { ch: "ط", name: "Ta (heavy)", arName: "طَاء", sound: "ṭ" },
  { ch: "ظ", name: "Dha (heavy)", arName: "ظَاء", sound: "ẓ" },
  { ch: "ع", name: "Ayn", arName: "عَيْن", sound: "ʿ" },
  { ch: "غ", name: "Ghayn", arName: "غَيْن", sound: "gh" },
  { ch: "ف", name: "Fa", arName: "فَاء", sound: "f" },
  { ch: "ق", name: "Qaf", arName: "قَاف", sound: "q" },
  { ch: "ك", name: "Kaf", arName: "كَاف", sound: "k" },
  { ch: "ل", name: "Lam", arName: "لَام", sound: "l" },
  { ch: "م", name: "Mim", arName: "مِيم", sound: "m" },
  { ch: "ن", name: "Nun", arName: "نُون", sound: "n" },
  { ch: "ه", name: "Ha (light)", arName: "هَاء", sound: "h" },
  { ch: "و", name: "Waw", arName: "وَاو", sound: "w" },
  { ch: "ي", name: "Ya", arName: "يَاء", sound: "y" },
];

export const NON_CONNECTORS = ["ا", "د", "ذ", "ر", "ز", "و"];
export const connectsForward = (ch: string) => !NON_CONNECTORS.includes(ch);
export const letter = (ch: string) => LETTERS.find((l) => l.ch === ch)!;

export type Position = "isolated" | "beginning" | "middle" | "end";
export const POSITIONS: Position[] = ["isolated", "beginning", "middle", "end"];
const ZWJ = "\u200D";
/** The displayed shape of a letter in a given position. */
export function form(ch: string, pos: Position): string {
  const fwd = connectsForward(ch);
  if (pos === "isolated") return ch;
  if (pos === "beginning") return fwd ? ch + ZWJ : ch;
  if (pos === "middle") return fwd ? ZWJ + ch + ZWJ : ZWJ + ch;
  return ZWJ + ch;
}

/** Fonts used to check recognition in different visual contexts (generalization). */
export const FONTS = [
  { id: "amiri", label: "Book style", family: "'Amiri', serif" },
  { id: "naskh", label: "School style", family: "'Noto Naskh Arabic', serif" },
  { id: "kufi", label: "Blocky style", family: "'Reem Kufi', sans-serif" },
  { id: "lateef", label: "Handwritten style", family: "'Lateef', serif" },
];

export type Word = { ar: string; plain: string; translit: string; meaning: string; emoji: string; ref?: { surah: string; ayah: string; text: string } };

/** Introductory Quranic vocabulary. References are to well-known ayat; have a qualified teacher review. */
export const VOCAB: Word[][] = [
  [
    { ar: "ٱللَّه", plain: "الله", translit: "Allah", meaning: "Allah, our Creator", emoji: "☝️", ref: { surah: "Al-Fatiha", ayah: "1:1", text: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" } },
    { ar: "رَبّ", plain: "رب", translit: "Rabb", meaning: "Lord, the One who cares for everything", emoji: "🌍", ref: { surah: "Al-Fatiha", ayah: "1:2", text: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ" } },
    { ar: "نُور", plain: "نور", translit: "Nur", meaning: "Light", emoji: "💡", ref: { surah: "An-Nur", ayah: "24:35", text: "ٱللَّهُ نُورُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ" } },
    { ar: "يَوْم", plain: "يوم", translit: "Yawm", meaning: "Day", emoji: "📅", ref: { surah: "Al-Fatiha", ayah: "1:4", text: "مَٰلِكِ يَوْمِ ٱلدِّينِ" } },
  ],
  [
    { ar: "كِتَاب", plain: "كتاب", translit: "Kitab", meaning: "Book", emoji: "📖", ref: { surah: "Al-Baqarah", ayah: "2:2", text: "ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ" } },
    { ar: "رَحْمَة", plain: "رحمة", translit: "Rahmah", meaning: "Mercy, kindness", emoji: "💛", ref: { surah: "Al-Anbiya", ayah: "21:107", text: "وَمَآ أَرْسَلْنَٰكَ إِلَّا رَحْمَةً لِّلْعَٰلَمِينَ" } },
    { ar: "أَرْض", plain: "أرض", translit: "Ard", meaning: "Earth, land", emoji: "🌱", ref: { surah: "Al-Baqarah", ayah: "2:22", text: "ٱلَّذِى جَعَلَ لَكُمُ ٱلْأَرْضَ فِرَٰشًا وَٱلسَّمَآءَ بِنَآءً" } },
    { ar: "سَمَاء", plain: "سماء", translit: "Sama'", meaning: "Sky", emoji: "☁️", ref: { surah: "Al-Baqarah", ayah: "2:22", text: "ٱلَّذِى جَعَلَ لَكُمُ ٱلْأَرْضَ فِرَٰشًا وَٱلسَّمَآءَ بِنَآءً" } },
  ],
  [
    { ar: "شَمْس", plain: "شمس", translit: "Shams", meaning: "Sun", emoji: "☀️", ref: { surah: "Ash-Shams", ayah: "91:1", text: "وَٱلشَّمْسِ وَضُحَىٰهَا" } },
    { ar: "قَمَر", plain: "قمر", translit: "Qamar", meaning: "Moon", emoji: "🌙", ref: { surah: "Ash-Shams", ayah: "91:2", text: "وَٱلْقَمَرِ إِذَا تَلَىٰهَا" } },
    { ar: "نَاس", plain: "ناس", translit: "Nas", meaning: "People", emoji: "👥", ref: { surah: "An-Nas", ayah: "114:1", text: "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ" } },
    { ar: "قَلَم", plain: "قلم", translit: "Qalam", meaning: "Pen", emoji: "🖊️", ref: { surah: "Al-Qalam", ayah: "68:1", text: "نٓ ۚ وَٱلْقَلَمِ وَمَا يَسْطُرُونَ" } },
  ],
];

/** Reading items: shown Arabic + how it sounds. `parts` are letters used for building. */
export type ReadItem = { ar: string; say: string; translit: string; parts?: string[] | undefined; emoji?: string | undefined; meaning?: string | undefined };

const R = (ar: string, translit: string, parts?: string[], emoji?: string, meaning?: string): ReadItem => ({ ar, say: ar, translit, parts, emoji, meaning });

export const READING: Record<string, { title: string; objective: string; demo: string; items: ReadItem[] }> = {
  r1: {
    title: "Two letters join", objective: "Join two letters and read them together.",
    demo: "Most letters hold hands with the next letter. Alif, Dal, Dhal, Ra, Zay and Waw never hold the next letter's hand.",
    items: [R("با", "baa", ["ب", "ا"]), R("تا", "taa", ["ت", "ا"]), R("نا", "naa", ["ن", "ا"]), R("ما", "maa", ["م", "ا"]), R("بي", "bii", ["ب", "ي"]), R("دا", "daa", ["د", "ا"]), R("لا", "laa", ["ل", "ا"])],
  },
  r2: {
    title: "Short vowels", objective: "Read fatha (a), kasra (i) and damma (u).",
    demo: "Fatha is a small line on top — it says 'a'. Kasra is a line underneath — 'i'. Damma is a little waw on top — 'u'.",
    items: [R("بَ", "ba"), R("بِ", "bi"), R("بُ", "bu"), R("تَ", "ta"), R("تِ", "ti"), R("تُ", "tu"), R("مَ", "ma"), R("مِ", "mi"), R("مُ", "mu")],
  },
  r3: {
    title: "Three-letter words", objective: "Build and read three-letter words.",
    demo: "Put letters together from right to left. Arabic is read from right to left!",
    items: [R("بَاب", "baab", ["ب", "ا", "ب"], "🚪", "Door"), R("بَيْت", "bayt", ["ب", "ي", "ت"], "🏠", "House"), R("نُور", "nuur", ["ن", "و", "ر"], "💡", "Light"), R("قَلَم", "qalam", ["ق", "ل", "م"], "🖊️", "Pen"), R("شَمْس", "shams", ["ش", "م", "س"], "☀️", "Sun"), R("قَمَر", "qamar", ["ق", "م", "ر"], "🌙", "Moon")],
  },
  r4: {
    title: "Long vowels", objective: "Read long vowels made with alif, ya and waw.",
    demo: "A vowel followed by alif, ya or waw is stretched: baa, bii, buu.",
    items: [R("بَا", "baa"), R("بِي", "bii"), R("بُو", "buu"), R("نَا", "naa"), R("نِي", "nii"), R("نُو", "nuu")],
  },
  r5: {
    title: "Sukoon", objective: "Read a letter with sukoon (no vowel).",
    demo: "Sukoon is a small circle. The letter stops without a vowel, like the n in 'min'.",
    items: [R("مِنْ", "min"), R("لَمْ", "lam"), R("عَنْ", "ʿan"), R("قُلْ", "qul"), R("هَلْ", "hal")],
  },
  r6: {
    title: "Shaddah", objective: "Read a doubled letter with shaddah.",
    demo: "Shaddah looks like a small 'w'. It doubles the letter: rabb, umm.",
    items: [R("رَبّ", "rabb"), R("أُمّ", "umm"), R("حَقّ", "ḥaqq"), R("ثُمَّ", "thumma")],
  },
  r7: {
    title: "Tanween", objective: "Read tanween endings: -un, -an, -in.",
    demo: "Two vowel marks at the end add an 'n' sound: kitaabun, nuuran, yawmin.",
    items: [R("كِتَابٌ", "kitaabun"), R("نُورًا", "nuuran"), R("يَوْمٍ", "yawmin"), R("بَابٌ", "baabun"), R("قَلَمًا", "qalaman")],
  },
  r8: {
    title: "Longer words", objective: "Read longer words and find missing letters.",
    demo: "Read one letter at a time, then say the whole word smoothly.",
    items: [R("كِتَاب", "kitaab", ["ك", "ت", "ا", "ب"], "📖", "Book"), R("مَسْجِد", "masjid", ["م", "س", "ج", "د"], "🕌", "Masjid"), R("رَحْمَة", "raḥmah", ["ر", "ح", "م", "ة"], "💛", "Mercy"), R("سَمَاء", "samaa'", ["س", "م", "ا", "ء"], "☁️", "Sky")],
  },
};

// ---------- Levels ----------
export type ActivityKind =
  | "learn" | "match" | "hunt" | "memory" | "listen" | "context" | "review"
  | "sort-letters" | "sort-connect" | "forms" | "build-form"
  | "build" | "read" | "vowel-listen" | "missing"
  | "learn-word" | "meaning" | "picture" | "word-hunt"
  | "check";

export const ACTIVITY_INFO: Record<ActivityKind, { title: string; emoji: string }> = {
  learn: { title: "Meet the letters", emoji: "👋" },
  match: { title: "Match the same", emoji: "🧩" },
  hunt: { title: "Letter hunt", emoji: "🔎" },
  memory: { title: "Memory cards", emoji: "🃏" },
  listen: { title: "Listen and find", emoji: "👂" },
  context: { title: "Many styles", emoji: "🎨" },
  review: { title: "Review old friends", emoji: "🔁" },
  "sort-letters": { title: "Sort the letters", emoji: "🗂️" },
  "sort-connect": { title: "Holds hands or not?", emoji: "🤝" },
  forms: { title: "Which shape?", emoji: "🔤" },
  "build-form": { title: "Shape builder", emoji: "🧱" },
  build: { title: "Build a word", emoji: "🏗️" },
  read: { title: "Reading challenge", emoji: "📖" },
  "vowel-listen": { title: "Sound detective", emoji: "🎧" },
  missing: { title: "Missing letter", emoji: "❓" },
  "learn-word": { title: "Meet the words", emoji: "✨" },
  meaning: { title: "Word to meaning", emoji: "💭" },
  picture: { title: "Word to picture", emoji: "🖼️" },
  "word-hunt": { title: "Word hunt", emoji: "🔎" },
  check: { title: "Mastery check", emoji: "🏅" },
};

export type Stage = "letters" | "forms" | "reading" | "vocab";
export const STAGES: { id: Stage; title: string; blurb: string; theme: string }[] = [
  { id: "letters", title: "Letter Valley", blurb: "All 28 letters, two at a time", theme: "bg-sky/50" },
  { id: "forms", title: "Shape Shifter Hills", blurb: "How letters change in a word", theme: "bg-peach/60" },
  { id: "reading", title: "Reading River", blurb: "Join letters, vowels and marks", theme: "bg-world-teal/30" },
  { id: "vocab", title: "Quran Word Garden", blurb: "Words from the Quran", theme: "bg-world-grass/30" },
];

export type Level = {
  id: string;
  stage: Stage;
  title: string;
  objective: string;
  letters: string[];
  /** Letters from earlier levels used for review. */
  review: string[];
  activities: ActivityKind[];
  reading?: keyof typeof READING;
  words?: Word[];
};

const LETTER_GROUPS: string[][] = [];
for (let i = 0; i < LETTERS.length; i += 2) LETTER_GROUPS.push([LETTERS[i]!.ch, LETTERS[i + 1]!.ch]);

export const LEVELS: Level[] = [
  ...LETTER_GROUPS.map((g, i): Level => ({
    id: `l${i + 1}`,
    stage: "letters",
    title: `${letter(g[0]!).name} & ${letter(g[1]!).name}`,
    objective: `Recognize ${g.join(" and ")} by sight and by name.`,
    letters: g,
    review: LETTER_GROUPS.slice(0, i).flat(),
    activities: i === 0
      ? ["learn", "match", "hunt", "memory", "listen", "context", "check"]
      : ["learn", "match", "hunt", "memory", "listen", "context", "review", "check"],
  })),
  { id: "f1", stage: "forms", title: "Beginning shapes", objective: "Match isolated letters to their beginning shapes.", letters: ["ب", "ت", "ن", "ي", "س", "م", "ع", "ه"], review: [], activities: ["learn", "forms", "build-form", "check"] },
  { id: "f2", stage: "forms", title: "Middle & end shapes", objective: "Recognize middle and end shapes.", letters: ["ب", "ج", "ع", "ف", "ك", "ل", "م", "ه"], review: [], activities: ["learn", "forms", "build-form", "check"] },
  { id: "f3", stage: "forms", title: "Holds hands or not?", objective: "Sort letters that connect forward from the six that do not.", letters: ["ا", "د", "ذ", "ر", "ز", "و", "ب", "س", "ق", "ل", "ن", "ي"], review: [], activities: ["learn", "sort-connect", "forms", "check"] },
  { id: "f4", stage: "forms", title: "All the shapes", objective: "Pick the right shape for any position.", letters: LETTERS.map((l) => l.ch), review: [], activities: ["forms", "build-form", "check"] },
  ...(Object.keys(READING) as (keyof typeof READING)[]).map((k, i): Level => ({
    id: k,
    stage: "reading",
    title: READING[k]!.title,
    objective: READING[k]!.objective,
    letters: [],
    review: [],
    reading: k,
    activities:
      k === "r1" ? ["learn", "build", "read", "check"]
      : k === "r3" ? ["learn", "build", "picture", "missing", "check"]
      : k === "r8" ? ["learn", "missing", "build", "meaning", "check"]
      : ["learn", "vowel-listen", "read", "check"],
  })),
  ...VOCAB.map((words, i): Level => ({
    id: `v${i + 1}`,
    stage: "vocab",
    title: `Quran words ${i + 1}`,
    objective: `Recognize, read and understand: ${words.map((w) => w.plain).join("، ")}.`,
    letters: [],
    review: [],
    words,
    activities: ["learn-word", "meaning", "picture", "word-hunt", "memory", "read", "check"],
  })),
];

export const findLevel = (id: string) => LEVELS.find((l) => l.id === id);

// ---------- Caregiver mastery settings ----------
export type ArabicConfig = {
  passPct: number;
  checkTrials: number;
  /** Count answers given after a visual hint as passing. */
  hintsCount: boolean;
  choices: number;
  bigLetters: boolean;
  unlockAll: boolean;
};
export const DEFAULT_CONFIG: ArabicConfig = { passPct: 80, checkTrials: 8, hintsCount: false, choices: 3, bigLetters: false, unlockAll: false };
export function readConfig(raw: unknown): ArabicConfig {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<ArabicConfig>;
  return {
    passPct: clamp(Number(r.passPct ?? DEFAULT_CONFIG.passPct), 50, 100),
    checkTrials: clamp(Number(r.checkTrials ?? DEFAULT_CONFIG.checkTrials), 4, 20),
    hintsCount: Boolean(r.hintsCount ?? DEFAULT_CONFIG.hintsCount),
    choices: clamp(Number(r.choices ?? DEFAULT_CONFIG.choices), 2, 4),
    bigLetters: Boolean(r.bigLetters ?? DEFAULT_CONFIG.bigLetters),
    unlockAll: Boolean(r.unlockAll ?? DEFAULT_CONFIG.unlockAll),
  };
}
const clamp = (n: number, a: number, b: number) => (Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : a);

/** Score a mastery check. Pure for testing. */
export function scoreCheck(results: { correct: boolean; prompt: string }[], cfg: ArabicConfig) {
  const counted = results.filter((r) => r.correct && (r.prompt === "independent" || (cfg.hintsCount && r.prompt === "visual")));
  const pct = results.length ? Math.round((counted.length / results.length) * 100) : 0;
  return { pct, passed: results.length > 0 && pct >= cfg.passPct };
}

// ---------- Progress from attempts ----------
export type AttemptLite = { lesson_id: string; step_key?: string | null; correct?: boolean | null; prompt_level: string; created_at: string };
export const levelLessonId = (id: string) => `arabic-${id}`;
export const CHECK_KEY = "arabic:check:result";

export type LevelState = { level: Level; status: "locked" | "open" | "mastered"; doneActivities: number; total: number; review: boolean; lastAt?: string | undefined };

export function levelStates(attempts: AttemptLite[], cfg: ArabicConfig, now = Date.now()): LevelState[] {
  let prevMastered = true;
  return LEVELS.map((level) => {
    const mine = attempts.filter((a) => a.lesson_id === levelLessonId(level.id));
    const mastered = mine.some((a) => a.step_key === CHECK_KEY && a.correct);
    const kinds = new Set(mine.map((a) => a.step_key?.split(":")[1]).filter(Boolean));
    const total = level.activities.length;
    const doneActivities = level.activities.filter((k) => kinds.has(k)).length;
    const lastAt = mine.at(-1)?.created_at;
    const recent = mine.filter((a) => a.step_key !== CHECK_KEY).slice(-10);
    const recentAcc = recent.length ? recent.filter((a) => a.correct && a.prompt_level === "independent").length / recent.length : 1;
    const stale = lastAt ? now - new Date(lastAt).getTime() > 7 * 86400000 : false;
    const status: LevelState["status"] = mastered ? "mastered" : prevMastered || cfg.unlockAll ? "open" : "locked";
    prevMastered = mastered;
    return { level, status, doneActivities, total, review: mastered && (stale || recentAcc < 0.6), lastAt };
  });
}

export function achievements(states: LevelState[]) {
  const out: { emoji: string; title: string }[] = [];
  const letterLevels = states.filter((s) => s.level.stage === "letters" && s.status === "mastered").length;
  if (letterLevels >= 1) out.push({ emoji: "🌱", title: "First letters" });
  if (letterLevels >= 7) out.push({ emoji: "🌗", title: "Half the alphabet" });
  for (const st of STAGES) {
    const all = states.filter((s) => s.level.stage === st.id);
    if (all.length && all.every((s) => s.status === "mastered")) out.push({ emoji: "🏆", title: `${st.title} complete` });
  }
  return { letters: letterLevels * 2, badges: out };
}
