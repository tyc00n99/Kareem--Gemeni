import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, "..");
export const AUDIO_DIR = path.join(ROOT, "public", "audio", "amina");
export const MANIFEST_PATH = path.join(AUDIO_DIR, "manifest.json");

/**
 * Deterministic 12-hex-char hash (double FNV-1a) that runs identically in Node & browser synchronously.
 */
export function normalizeSpokenText(text) {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

export function hashVoiceText(text) {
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

export function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(text);
}

/**
 * Loads TypeScript data modules using esbuild (already in node_modules) with image stubs.
 */
async function loadDataModules() {
  const require = createRequire(import.meta.url);
  const esbuild = require("esbuild");

  const entrySource = `
    export { LESSONS, SECTIONS } from "@/lib/content";
    export { TASKS } from "@/lib/task-library";
    export { LETTERS, READING, VOCAB, LEVELS } from "@/lib/arabic";
    export { TALK_BOARD } from "@/lib/talk-board";
    export { adventureFor, isStoryLesson } from "@/lib/story-adventures";
  `;

  const stubImagesPlugin = {
    name: "stub-assets",
    setup(build) {
      build.onResolve({ filter: /^@\// }, (args) => {
        const rel = args.path.slice(2);
        if (/\.(jpg|jpeg|png|svg|webp|gif|mp3|wav)$/i.test(rel)) {
          return { path: args.path, namespace: "asset-stub" };
        }
        const full = path.join(ROOT, "src", rel);
        for (const ext of ["", ".ts", ".tsx", ".js"]) {
          if (fs.existsSync(full + ext) && fs.statSync(full + ext).isFile()) {
            return { path: full + ext };
          }
        }
        return { path: full };
      });
      build.onLoad({ filter: /.*/, namespace: "asset-stub" }, () => ({
        contents: `export default "";`,
        loader: "js",
      }));
    },
  };

  const result = await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: ROOT,
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    plugins: [stubImagesPlugin],
  });

  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return await import(dataUrl);
}

/**
 * Collects every unique spoken string from data files and UI components.
 * Returns array of { hash, text, lang, source }.
 */
export async function collectAllSpokenStrings() {
  const mods = await loadDataModules();
  const map = new Map();

  function add(rawText, source, forcedLang) {
    const text = normalizeSpokenText(rawText);
    if (!text) return;
    const hash = hashVoiceText(text);
    if (!map.has(hash)) {
      const lang = forcedLang ?? (isArabicText(text) ? "ar" : "en");
      map.set(hash, { hash, text, lang, source });
    }
  }

  // 1. All Lessons (all 8 worlds + tasks)
  for (const lesson of mods.LESSONS) {
    for (const step of lesson.steps) {
      add(step.say ?? step.text, `lesson:${lesson.id}`, "en");
      if (step.arabic) {
        add(step.arabic, `lesson:${lesson.id}:ar`, "ar");
      }
    }

    // Story adventures for stories & seerah sections
    if (mods.isStoryLesson(lesson)) {
      const adv = mods.adventureFor(lesson);
      for (const scene of adv.scenes) {
        add(scene.text, `story:${lesson.id}`, "en");
        if (scene.arabic) add(scene.arabic, `story:${lesson.id}:ar`, "ar");
        if (scene.interaction) {
          const x = scene.interaction;
          add(`${scene.text} ... ${x.prompt}`, `story:${lesson.id}:prompt`, "en");
          if (x.kind === "pick" || x.kind === "missing" || x.kind === "next") {
            add(`Yes! ${x.answer.label}.`, `story:${lesson.id}:ans`, "en");
          }
          if (x.kind === "place") {
            add(`Yes! ${x.answer.label}. It goes in ${x.zoneLabel}.`, `story:${lesson.id}:place`, "en");
            for (const c of x.choices) {
              if (c.id !== x.answer.id) {
                add(`That is ${c.label.toLowerCase()}. Try another one.`, `story:${lesson.id}:wrong`, "en");
              }
            }
          }
          if (x.kind === "order") {
            for (const e of x.events) add(e.label, `story:${lesson.id}:order`, "en");
          }
          if (x.kind === "match") {
            for (const p of x.pairs) {
              add(p.picture.label, `story:${lesson.id}:match`, "en");
              add(`Yes! ${p.meaning}.`, `story:${lesson.id}:match-ok`, "en");
            }
          }
          if (x.kind === "difference") {
            const t = x.right[x.answerIndex];
            if (t) add(`You found it! ${t.label}.`, `story:${lesson.id}:diff`, "en");
          }
          if (x.kind === "explore") {
            for (const s of x.spots) add(s.say, `story:${lesson.id}:explore`, "en");
          }
          if (x.kind === "cause") {
            add(x.say, `story:${lesson.id}:cause`, "en");
          }
        }
      }
    }
  }

  // 2. Arabic Path (Arabic script only for Arabic clips, plus English prompts)
  for (const L of mods.LETTERS) {
    add(L.arName, "arabic:letter", "ar");
    add(L.ch, "arabic:char", "ar");
    add(`Find every ${L.name}`, "arabic:hunt", "en");
  }
  for (const [k, group] of Object.entries(mods.READING)) {
    for (const item of group.items) {
      add(item.say, `arabic:reading:${k}`, "ar");
    }
  }
  for (const group of mods.VOCAB) {
    for (const w of group) {
      add(w.ar, "arabic:vocab", "ar");
      if (w.ref?.text) add(w.ref.text, "arabic:vocab-ref", "ar");
    }
  }

  // 3. Talk Board & AAC Bar
  for (const cat of mods.TALK_BOARD) {
    for (const tile of cat.tiles) {
      add(tile.say ?? tile.label, `talk:${cat.id}`, isArabicText(tile.say ?? tile.label) ? "ar" : "en");
    }
  }
  for (const line of ["I need help please", "I am finished", "Stop", "Break", "Yes", "No", "More"]) {
    add(line, "aac", "en");
  }

  // 4. LessonPlayer, StoryAdventure, ArabicActivity, Celebrate, VoiceImport UI feedback lines
  const uiLines = [
    "Yes! You did it!",
    "Good trying! You got it!",
    "Let's try together.",
    "Which picture shows this step?",
    "Allah is One.",
    "Okay!",
    "Yes! Great job.",
    "Good try. Look again.",
    "Not the same. Try again.",
    "Yes, it holds the next letter's hand.",
    "Right, it never holds the next letter's hand.",
    "You put the whole story in order!",
    "Hmm, what happened before that?",
    "Try a different word.",
    "That one is the same in both. Look again.",
    "A match!",
    "MashaAllah! Great job!",
    "Amazing! You earned your reward!",
    "Great job! MashaAllah! You worked so hard and got a star!",
    "Movement break! Jump 3 times like a frog!",
    "Movement break! Reach up high to the sky, then touch your toes.",
    "Movement break! Clap your hands 5 times.",
    "Movement break! Stand on one foot and count to 5.",
    "Movement break! Turn around slowly 2 times.",
    "Movement break! March in place like a slow turtle.",
    "Yes! Good job!",
    "Let's try again.",
    "Let's try again",
    "Try again",
    "What color is this?",
  ];
  for (const line of uiLines) add(line, "ui:feedback", "en");

  // 5. Games strings
  // ColorGame
  for (const c of ["Red", "Blue", "Yellow", "Green", "Orange", "Purple", "Brown"]) {
    add(`Yes! ${c}!`, "game:color", "en");
  }
  // CountGame (1..12)
  for (let n = 1; n <= 12; n++) {
    add(String(n), "game:count", "en");
    add(`${n}! Great counting!`, "game:count", "en");
  }
  // MemoryGame
  for (const n of ["Masjid", "Quran", "Moon", "Camel", "Palm tree", "Kaaba", "Prayer beads", "Hijab", "Grapes", "Star"]) {
    add(n, "game:memory", "en");
  }
  // MatchGame
  for (const s of [
    "Water goes with washing hands for wudu",
    "The Kaaba goes with the qiblah direction",
    "We are clean when we hold the Quran",
    "Ramadan moon goes with dates to break the fast",
    "Shoes go on the rack at the masjid",
    "Praying goes with a prayer mat",
    "Before eating we say Bismillah",
    "Before sleep we make dua",
  ]) add(s, "game:match", "en");
  // ListenGame
  for (const w of [
    "Masjid", "Quran", "Kaaba", "Moon", "Camel", "Palm tree", "Water", "Prayer mat",
    "Dhikr beads", "Fajr", "Maghrib", "Ruku, bowing", "Sujood", "Allahu Akbar hands",
    "Dua hands", "Bismillah before eating",
  ]) {
    add(`Find: ${w}`, "game:listen", "en");
    add(`Yes! ${w}`, "game:listen", "en");
    add(`Listen again. ${w}`, "game:listen", "en");
  }
  // CauseEffectGame
  for (const s of [
    "Splash! Water for wudu.",
    "The lantern is glowing.",
    "Allahu Akbar, Allahu Akbar.",
    "Bismillah. Right foot in.",
    "SubhanAllah, a palm tree!",
    "Sadaqah helps people.",
    "Rain is a gift from Allah.",
    "Bismillah ir-Rahman ir-Raheem.",
  ]) add(s, "game:cause", "en");
  // StoryGame
  for (const s of [
    "Amina is at school. Her friend Zaid forgot his snack. He looks sad.",
    "Zaid smiles! Sharing makes Allah happy.",
    "Zaid is still sad. What else could Amina do?",
    "They hear the adhan from the masjid next door. It is Dhuhr time.",
    "Amina washes for wudu, step by step.",
    "First pray, then play. Let's try again.",
    "In the masjid, a little boy is crying. He can't find his mom.",
    "The teacher helps him find his mom. Amina was so kind!",
    "He still needs help. Who can help?",
    "Yusuf is playing. Oops! He breaks his sister's toy by accident.",
    "His sister feels better. Saying sorry is brave.",
    "Hiding isn't honest. What could Yusuf say?",
    "It's dinner time. The food is on the table.",
    "Bismillah! Now the food has barakah.",
    "First we say something. What do we say?",
    "Bedtime. Yusuf is in bed.",
    "Bismika Allahumma amutu wa ahya. Good night!",
    "It's sleep time. What do we do before sleep?",
  ]) add(s, "game:story", "en");
  // SortGame
  const sortPairs = [
    ["Prayer rows", "Masjid"], ["Shoe rack", "Masjid"], ["Adhan speaker", "Masjid"], ["Quran shelf", "Masjid"],
    ["Bed", "Home"], ["Kitchen pan", "Home"], ["Bathtub", "Home"], ["Toys", "Home"],
    ["Hands", "Wudu"], ["Face", "Wudu"], ["Feet", "Wudu"], ["Arms", "Wudu"],
    ["Backpack", "Not wudu"], ["Ball", "Not wudu"], ["Tablet", "Not wudu"], ["Cookie", "Not wudu"],
    ["Fajr sunrise", "Day"], ["School", "Day"], ["Asr", "Day"], ["Lunch", "Day"],
    ["Stars", "Night"], ["Sleep", "Night"], ["Isha sky", "Night"], ["Owl", "Night"],
    ["Sharing", "Kind"], ["Saying salam", "Kind"], ["Giving a gift", "Kind"], ["Helping clean", "Kind"],
    ["Yelling", "Unkind"], ["Hitting", "Unkind"], ["Littering", "Unkind"], ["Not listening", "Unkind"],
  ];
  for (const [item, label] of sortPairs) add(`${item}. ${label}.`, "game:sort", "en");
  // OrderGame items
  for (const label of [
    "Hands", "Mouth", "Nose", "Face", "Arms", "Head", "Feet",
    "Allahu Akbar", "Al-Fatiha", "Ruku", "Stand up", "Sujood", "Salam",
  ]) add(label, "game:order", "en");
  // RunnerGame
  for (const p of [
    "Adam", "Idris", "Nuh", "Hud", "Salih", "Ibrahim", "Lut", "Ismail", "Ishaq", "Yaqub", "Yusuf", "Ayyub", "Shuayb",
    "Musa", "Harun", "Dhul-Kifl", "Dawud", "Sulayman", "Ilyas", "Al-Yasa", "Yunus", "Zakariya", "Yahya", "Isa", "Muhammad",
  ]) add(`Prophet ${p}`, "game:runner", "en");
  for (const q of [
    "Which prophet built a big boat (the ark)?",
    "Which prophet was inside a big whale?",
    "Who was the first person Allah made?",
    "Which prophet built the Kaaba with his son?",
    "The sea opened into a path for which prophet?",
    "Which prophet could talk with ants and birds?",
    "Which prophet had a dream of the sun, moon and stars?",
    "Who is the last prophet?",
    "Which prophet was very patient when he was sick?",
    "Which prophet's camel had to share water?",
    "Boom! Let's start over. You can do it!",
    "You finished the run! MashaAllah!",
    "Yes! Great remembering!",
    "Yes!",
    "Let's look again. The glowing one.",
  ]) add(q, "game:runner", "en");
  // MoreGames static & phrase lines
  for (const s of [
    "You finished the picture!",
    "Let's watch again.",
    "You reached the masjid!",
    "You found it!",
    "Find a smaller one.",
    "Too many. Take one out.",
    "Add more coins.",
    "Sparkling clean! The masjid is ready.",
    "Breathe in",
    "Breathe out. SubhanAllah.",
    "You found the qibla!",
    "Turn the arrow to the Kaaba.",
    "All the lanterns are shining!",
  ]) add(s, "game:more", "en");
  for (const w of ["DUA", "EID", "IMAN", "SABR", "SALAM", "WUDU", "QURAN", "MASJID", "ZAKAT", "RAMADAN"]) {
    add(w, "game:more-spell", "en");
    add(`${w}!`, "game:more-spell", "en");
    add(w.split("").join(", "), "game:more-spell", "en");
  }
  for (const t of [
    "masjid", "Quran", "prayer beads", "moon", "star", "Kaaba", "water", "dua hands",
    "palm tree", "camel", "apple", "basket", "lantern", "gift", "sun", "flower",
  ]) {
    add(`Pop the ${t}`, "game:balloon", "en");
    add(`That is the ${t}.`, "game:balloon", "en");
    add(`Find the ${t}`, "game:more-find", "en");
    add(`Yes, the ${t}!`, "game:more-find", "en");
  }
  for (const g of ["fruit", "sky things", "animals", "wudu body parts", "things to read"]) {
    add(`Yes! The others are ${g}.`, "game:odd", "en");
  }
  for (const pad of ["Kaaba", "moon", "star", "beads"]) {
    add(pad, "game:simon", "en");
  }
  for (let n = 13; n <= 15; n++) {
    add(String(n), "game:hop", "en");
  }
  for (let n = 2; n <= 19; n++) {
    add(`${n}! You gave sadaqah.`, "game:sadaqah", "en");
  }

  return [...map.values()];
}

export function loadDotEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = val;
  }
}
