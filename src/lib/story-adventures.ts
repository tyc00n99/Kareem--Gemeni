/**
 * Story Adventures: turns Islamic story lessons into playable scenes.
 * A story is a list of scenes; some scenes pause for an interaction (a mini game tied to what
 * the narrator just said). Hand-authored adventures exist for key stories; every other story
 * in the Stories / Seerah sections is converted automatically from its steps.
 *
 * Respect rules: never depict Allah or any Prophet. Person emojis are replaced with symbols,
 * and the one generic silhouette (Adam scene) is labelled "a person", never as the Prophet.
 */
import type { Lesson } from "@/lib/content";

export const STORY_SECTIONS = ["stories", "seerah"];

export type Skill =
  | "picture-discrimination"
  | "receptive-id"
  | "matching"
  | "sequencing"
  | "comprehension"
  | "following-directions";

export const SKILL_LABELS: Record<Skill, string> = {
  "picture-discrimination": "Picture discrimination",
  "receptive-id": "Receptive identification",
  matching: "Matching",
  sequencing: "Sequencing",
  comprehension: "Comprehension",
  "following-directions": "Following directions",
};

export type Item = { id: string; emoji: string; label: string };

type Base = { id: string; prompt: string; skill: Skill };
export type Interaction =
  | (Base & { kind: "place"; zone: string; zoneLabel: string; answer: Item; choices: Item[] })
  | (Base & { kind: "pick"; answer: Item; choices: Item[] })
  | (Base & { kind: "missing"; shown: Item[]; gap: number; answer: Item; choices: Item[] })
  | (Base & { kind: "order"; events: Item[] })
  | (Base & { kind: "match"; pairs: { picture: Item; meaning: string }[] })
  | (Base & { kind: "next"; answer: Item; choices: Item[] })
  | (Base & { kind: "difference"; left: Item[]; right: Item[]; answerIndex: number })
  | (Base & { kind: "explore"; spots: { item: Item; say: string }[] })
  | (Base & { kind: "cause"; trigger: Item; effect: Item; say: string })
  | (Base & { kind: "memory"; items: Item[] });

export type Scene = {
  emoji: string;
  /** Extra scenery emojis floating behind the main picture. */
  scenery?: string[];
  text: string;
  arabic?: string | undefined;
  translit?: string | undefined;
  interaction?: Interaction;
};

export type Adventure = { id: string; title: string; emoji: string; scenes: Scene[] };

export const isStoryLesson = (l: Pick<Lesson, "section">) => STORY_SECTIONS.includes(l.section);

const it = (id: string, emoji: string, label: string): Item => ({ id, emoji, label });

/** Person emojis (and ZWJ sequences built on them) → a neutral symbol, so no Prophet is pictured. */
const PERSON = /(\p{Extended_Pictographic}\u200D)*[\u{1F466}-\u{1F469}\u{1F474}-\u{1F477}\u{1F9D1}-\u{1F9D4}\u{1F9CD}\u{1F6B6}\u{1F3C3}\u{1F46A}-\u{1F46D}\u{1F470}\u{1F471}\u{1F472}\u{1F473}\u{1F478}\u{1F9D5}\u{1F935}\u{1F936}\u{1F385}\u{1F64B}\u{1F64F}](\u{1F3FB}|\u{1F3FC}|\u{1F3FD}|\u{1F3FE}|\u{1F3FF})?(\u200D[\p{Extended_Pictographic}\u2640\u2642\uFE0F]+)*\uFE0F?/gu;
export function safeEmoji(e: string): string {
  const out = e.replace(PERSON, "🌟");
  return out.trim() || "🌟";
}

// ---------- seeded randomness so a story looks the same every time ----------
function seed(str: string) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Neutral distractor pictures used when a story needs extra choices. */
const DISTRACTORS: Item[] = [
  it("d-car", "🚗", "A car"), it("d-ball", "⚽", "A ball"), it("d-rocket", "🚀", "A rocket"),
  it("d-pizza", "🍕", "Pizza"), it("d-guitar", "🎸", "A guitar"), it("d-robot", "🤖", "A robot"),
  it("d-snow", "⛄", "A snowman"), it("d-phone", "📱", "A phone"), it("d-cactus", "🌵", "A cactus"),
  it("d-umbrella", "☂️", "An umbrella"), it("d-kite", "🪁", "A kite"), it("d-clock", "⏰", "A clock"),
];

const short = (t: string) => t.replace(/\s+/g, " ").trim();

/**
 * Builds the choice list: the answer plus distractors, trimmed to the difficulty level (2–4).
 * Pure so it can be tested.
 */
export function withChoiceCount(answer: Item, choices: Item[], count: number): Item[] {
  const others = choices.filter((c) => c.id !== answer.id).slice(0, Math.max(1, count - 1));
  const all = [...others];
  let h = 0;
  for (const c of answer.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  all.splice(h % (others.length + 1), 0, answer);
  return all;
}

/** Turns any story lesson into an adventure, rotating through interaction types. */
export function autoAdventure(lesson: Lesson): Adventure {
  const rnd = seed(lesson.id);
  const steps = lesson.steps.map((s, i) => ({ ...s, emoji: safeEmoji(s.emoji), i }));
  const items = steps.map((s) => it(`${lesson.id}-${s.i}`, s.emoji, short(s.text)));
  const pool = (exclude: Item[]) => shuffle(DISTRACTORS.filter((d) => !exclude.some((e) => e.emoji === d.emoji)), rnd);
  const kinds = ["pick", "place", "missing", "explore", "difference", "cause", "next"] as const;
  const offset = Math.floor(rnd() * kinds.length);

  const scenes: Scene[] = steps.map((s, i) => ({
    emoji: s.emoji,
    scenery: shuffle(items.filter((x) => x.emoji !== s.emoji).map((x) => x.emoji), rnd).slice(0, 2),
    text: s.text,
    arabic: s.arabic,
    translit: s.translit,
  }));

  // Middle scenes get one interaction each (not every scene, so it still feels like a story).
  for (let i = 0; i < scenes.length - 1; i++) {
    if (i % 2 === 1 && scenes.length > 3) continue;
    const kind = kinds[(offset + i) % kinds.length]!;
    const cur = items[i]!;
    const id = `${kind}-${i}`;
    const choices = pool([cur]);
    let x: Interaction;
    switch (kind) {
      case "pick":
        x = { id, kind, skill: "picture-discrimination", prompt: `Which picture shows this part of the story?`, answer: cur, choices };
        break;
      case "place":
        x = { id, kind, skill: "receptive-id", prompt: `Move the ${cur.emoji} into the story scene.`, zone: "🖼️", zoneLabel: "the story scene", answer: cur, choices };
        break;
      case "missing": {
        const shown = items.slice(0, Math.max(2, i + 1)).slice(-3);
        const gap = shown.findIndex((s) => s.id === cur.id);
        x = { id, kind, skill: "comprehension", prompt: "Something is missing from the story! Find it.", shown, gap: gap < 0 ? shown.length - 1 : gap, answer: cur, choices };
        break;
      }
      case "explore":
        x = { id, kind, skill: "following-directions", prompt: "Tap each picture to explore the scene.", spots: items.slice(0, Math.min(items.length, 3)).map((t) => ({ item: t, say: t.label })) };
        break;
      case "difference": {
        const left = items.slice(0, 3).length >= 2 ? items.slice(0, 3) : [cur, ...pool([cur]).slice(0, 2)];
        const answerIndex = Math.floor(rnd() * left.length);
        const right = left.map((t, k) => (k === answerIndex ? pool(left)[0]! : t));
        x = { id, kind, skill: "picture-discrimination", prompt: "These two pictures are almost the same. Tap the one thing that is different.", left, right, answerIndex };
        break;
      }
      case "cause":
        x = { id, kind, skill: "following-directions", prompt: `Tap the ${cur.emoji} and see what happens!`, trigger: cur, effect: items[i + 1] ?? cur, say: items[i + 1]?.label ?? cur.label };
        break;
      case "next":
        x = { id, kind, skill: "comprehension", prompt: "What happens next?", answer: items[i + 1]!, choices: pool([items[i + 1]!]) };
        break;
    }
    scenes[i]!.interaction = x;
  }
  // The last scene always wraps up the whole story.
  const last = scenes[scenes.length - 1]!;
  last.interaction =
    items.length >= 3
      ? { id: "order-end", kind: "order", skill: "sequencing", prompt: "Put the story in order. Tap what happened first.", events: items.slice(0, 4) }
      : { id: "memory-end", kind: "memory", skill: "matching", prompt: "Find the matching story pictures.", items };
  return { id: lesson.id, title: lesson.title, emoji: safeEmoji(lesson.emoji), scenes };
}

// ---------- hand-authored adventures ----------
const person = it("person", "👤", "A person");
const sheep = it("sheep", "🐑", "An animal");
const tree = it("tree", "🌳", "A tree");

const ADAM: Adventure = {
  id: "story-adam",
  title: "Prophet Adam",
  emoji: "🌱",
  scenes: [
    {
      emoji: "🌍",
      scenery: ["🌳", "🌸", "🐦"],
      text: "Allah made the very first person. His name was Adam, peace be upon him.",
      interaction: {
        id: "place-person", kind: "place", skill: "receptive-id",
        prompt: "Which one is a person? Move it into the garden.",
        zone: "🌳🌸🌿", zoneLabel: "the garden", answer: person, choices: [sheep, tree],
      },
    },
    {
      emoji: "📚",
      scenery: ["🌳", "🐦", "💧"],
      text: "Allah taught Adam the names of things.",
      interaction: {
        id: "match-names", kind: "match", skill: "matching",
        prompt: "Let's learn names too! Match each picture to its name.",
        pairs: [
          { picture: it("m-tree", "🌳", "Tree"), meaning: "Tree" },
          { picture: it("m-bird", "🐦", "Bird"), meaning: "Bird" },
          { picture: it("m-water", "💧", "Water"), meaning: "Water" },
        ],
      },
    },
    {
      emoji: "🌳",
      scenery: ["🌺", "🏞️", "🦋"],
      text: "Adam lived in a beautiful garden called Jannah.",
      interaction: {
        id: "explore-garden", kind: "explore", skill: "following-directions",
        prompt: "Tap the things in the beautiful garden.",
        spots: [
          { item: it("e-flower", "🌺", "Flowers"), say: "Beautiful flowers!" },
          { item: it("e-river", "🏞️", "A river"), say: "A cool river." },
          { item: it("e-butterfly", "🦋", "A butterfly"), say: "A gentle butterfly." },
          { item: it("e-fruit", "🍇", "Fruit"), say: "Yummy fruit to eat." },
        ],
      },
    },
    {
      emoji: "🍎",
      scenery: ["🌳", "🚫"],
      text: "Allah said: you may eat from every tree except one. Adam forgot, and ate from that one tree.",
      interaction: {
        id: "diff-tree", kind: "difference", skill: "picture-discrimination",
        prompt: "One garden has the special tree. Tap what is different.",
        left: [it("l1", "🌳", "Tree"), it("l2", "🌸", "Flower"), it("l3", "🌳", "Tree")],
        right: [it("r1", "🌳", "Tree"), it("r2", "🌸", "Flower"), it("r3", "🍎", "The one tree")],
        answerIndex: 2,
      },
    },
    {
      emoji: "🤲",
      scenery: ["💭", "💧"],
      text: "Adam felt sorry. What do you think Adam did?",
      interaction: {
        id: "next-sorry", kind: "next", skill: "comprehension",
        prompt: "What did Adam do when he felt sorry?",
        answer: it("n-sorry", "🤲", "He said sorry to Allah"),
        choices: [it("n-angry", "😠", "He got angry"), it("n-hide", "🙈", "He hid forever"), it("n-sleep", "😴", "He went to sleep")],
      },
    },
    {
      emoji: "💛",
      scenery: ["✨", "🌟"],
      text: "Allah forgave him. When we make a mistake, we can say sorry too.",
      interaction: {
        id: "cause-forgive", kind: "cause", skill: "following-directions",
        prompt: "Tap the hands to make dua and say sorry.",
        trigger: it("c-hands", "🤲", "Hands making dua"), effect: it("c-heart", "💛", "Forgiven"),
        say: "Allah is the Most Forgiving!",
      },
    },
    {
      emoji: "🌱",
      scenery: ["🌍", "💛"],
      text: "That is the story of Adam. Let's remember it!",
      interaction: {
        id: "order-adam", kind: "order", skill: "sequencing",
        prompt: "Put the story in order. Tap what happened first.",
        events: [it("o1", "🌍", "Allah made Adam"), it("o2", "🍎", "Adam ate from the tree"), it("o3", "🤲", "Adam said sorry"), it("o4", "💛", "Allah forgave him")],
      },
    },
  ],
};

const NUH: Adventure = {
  id: "story-nuh",
  title: "Prophet Nuh and the ark",
  emoji: "🚢",
  scenes: [
    {
      emoji: "💬", scenery: ["🏘️", "☁️"],
      text: "Prophet Nuh, peace be upon him, told people to love and worship Allah.",
      interaction: {
        id: "pick-talk", kind: "pick", skill: "picture-discrimination",
        prompt: "Which picture shows talking and teaching?",
        answer: it("p-talk", "💬", "Talking and teaching"), choices: [it("p-car", "🚗", "A car"), it("p-ball", "⚽", "A ball"), it("p-cake", "🎂", "A cake")],
      },
    },
    {
      emoji: "🔨", scenery: ["🪵", "🌳"],
      text: "Allah told Nuh to build a very big boat called an ark.",
      interaction: {
        id: "missing-build", kind: "missing", skill: "comprehension",
        prompt: "What do we need to build the ark? Find the missing tool.",
        shown: [it("b-wood", "🪵", "Wood"), it("b-hammer", "🔨", "A hammer"), it("b-ark", "🚢", "The ark")], gap: 1,
        answer: it("b-hammer", "🔨", "A hammer"), choices: [it("b-spoon", "🥄", "A spoon"), it("b-sock", "🧦", "A sock"), it("b-crayon", "🖍️", "A crayon")],
      },
    },
    {
      emoji: "🐘", scenery: ["🚢", "🦒", "🐑"],
      text: "Animals came onto the ark, two by two.",
      interaction: {
        id: "memory-animals", kind: "memory", skill: "matching",
        prompt: "Animals came in pairs! Find the matching animals.",
        items: [it("a-ele", "🐘", "Elephant"), it("a-gir", "🦒", "Giraffe"), it("a-lion", "🦁", "Lion")],
      },
    },
    {
      emoji: "🌧️", scenery: ["🌊", "☁️"],
      text: "Lots of rain came and water covered the land.",
      interaction: {
        id: "cause-rain", kind: "cause", skill: "following-directions",
        prompt: "Tap the cloud to make the rain fall.",
        trigger: it("c-cloud", "☁️", "A cloud"), effect: it("c-rain", "🌧️", "Rain"), say: "Splash! The water rose higher and higher.",
      },
    },
    {
      emoji: "🌈", scenery: ["🚢", "☀️"],
      text: "The ark kept everyone safe. Allah takes care of those who trust Him.",
      interaction: {
        id: "order-nuh", kind: "order", skill: "sequencing", prompt: "Put the story in order. Tap what happened first.",
        events: [it("o1", "🔨", "Build the ark"), it("o2", "🐘", "Animals came"), it("o3", "🌧️", "Rain fell"), it("o4", "🌈", "Everyone was safe")],
      },
    },
  ],
};

const MUSA: Adventure = {
  id: "story-musa",
  title: "Prophet Musa and the sea",
  emoji: "🌊",
  scenes: [
    { emoji: "👑", scenery: ["🏰", "🏜️"], text: "A cruel king called Firawn was hurting people." },
    {
      emoji: "🌙", scenery: ["🏜️", "⭐"],
      text: "Prophet Musa, peace be upon him, led the people away at night.",
      interaction: {
        id: "explore-desert", kind: "explore", skill: "following-directions", prompt: "Tap the things the people saw on their journey.",
        spots: [
          { item: it("e-moon", "🌙", "The moon"), say: "The moon lit the way." },
          { item: it("e-dunes", "🏜️", "Sand"), say: "Lots of sand." },
          { item: it("e-camel", "🐪", "A camel"), say: "A camel walking." },
        ],
      },
    },
    {
      emoji: "🌊", scenery: ["😟", "🌊"],
      text: "They came to the sea. They were scared. What happens next?",
      interaction: {
        id: "next-sea", kind: "next", skill: "comprehension", prompt: "What happened next?",
        answer: it("n-open", "↔️", "Allah made the sea open"), choices: [it("n-swim", "🏊", "They swam fast"), it("n-plane", "✈️", "They flew away"), it("n-stop", "🛑", "They went home")],
      },
    },
    {
      emoji: "🪄", scenery: ["🌊", "✨"],
      text: "Allah told Musa to hit the sea with his stick. The sea opened!",
      interaction: {
        id: "place-stick", kind: "place", skill: "receptive-id", prompt: "Move the stick to the sea.",
        zone: "🌊🌊🌊", zoneLabel: "the sea", answer: it("p-stick", "🦯", "A stick"), choices: [it("p-cup", "☕", "A cup"), it("p-hat", "🎩", "A hat")],
      },
    },
    {
      emoji: "😊", scenery: ["🏝️", "✨"],
      text: "Everyone walked across safely. Allah always helps.",
      interaction: {
        id: "order-musa", kind: "order", skill: "sequencing", prompt: "Put the story in order. Tap what happened first.",
        events: [it("o1", "👑", "A cruel king"), it("o2", "🌊", "They reached the sea"), it("o3", "🪄", "The sea opened"), it("o4", "😊", "Everyone was safe")],
      },
    },
  ],
};

const YUNUS: Adventure = {
  id: "story-yunus",
  title: "Prophet Yunus and the whale",
  emoji: "🐋",
  scenes: [
    {
      emoji: "⛵", scenery: ["🌊", "☁️"], text: "Prophet Yunus, peace be upon him, went on a boat.",
      interaction: {
        id: "pick-boat", kind: "pick", skill: "picture-discrimination", prompt: "Which one is a boat?",
        answer: it("p-boat", "⛵", "A boat"), choices: [it("p-bus", "🚌", "A bus"), it("p-bike", "🚲", "A bike"), it("p-house", "🏠", "A house")],
      },
    },
    {
      emoji: "🐋", scenery: ["🌊", "🐟"], text: "He fell into the sea and a big whale swallowed him.",
      interaction: {
        id: "diff-sea", kind: "difference", skill: "picture-discrimination", prompt: "Tap the one thing that is different in the sea.",
        left: [it("l1", "🐟", "Fish"), it("l2", "🐋", "Whale"), it("l3", "🐚", "Shell")],
        right: [it("r1", "🐟", "Fish"), it("r2", "🐋", "Whale"), it("r3", "⭐", "Starfish")], answerIndex: 2,
      },
    },
    {
      emoji: "🌑", scenery: ["🌑"], text: "It was very dark inside the whale.",
      interaction: {
        id: "cause-dark", kind: "cause", skill: "following-directions", prompt: "Tap the hands to make dua in the dark.",
        trigger: it("c-hands", "🤲", "Hands making dua"), effect: it("c-light", "✨", "Allah heard"), say: "Allah hears us everywhere, even in the dark.",
      },
    },
    {
      emoji: "🤲", scenery: ["✨"], text: "Yunus made dua to Allah.",
      arabic: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
      translit: "La ilaha illa anta, subhanaka inni kuntu minaz-zalimin",
    },
    {
      emoji: "🏖️", scenery: ["🌴", "☀️"], text: "Allah heard him. The whale put him safely on the beach.",
      interaction: {
        id: "order-yunus", kind: "order", skill: "sequencing", prompt: "Put the story in order. Tap what happened first.",
        events: [it("o1", "⛵", "On a boat"), it("o2", "🐋", "The whale"), it("o3", "🤲", "He made dua"), it("o4", "🏖️", "Safe on the beach")],
      },
    },
  ],
};

const AUTHORED: Record<string, Adventure> = { [ADAM.id]: ADAM, [NUH.id]: NUH, [MUSA.id]: MUSA, [YUNUS.id]: YUNUS };

export function adventureFor(lesson: Lesson): Adventure {
  return AUTHORED[lesson.id] ?? autoAdventure(lesson);
}

/** Parses the skill out of a recorded step key ("story:<skill>:<id>"). */
export function skillOf(stepKey: string | null | undefined): Skill | null {
  if (!stepKey?.startsWith("story:")) return null;
  const s = stepKey.split(":")[1] as Skill;
  return s in SKILL_LABELS ? s : null;
}
export const storyStepKey = (x: Interaction) => `story:${x.skill}:${x.id}`;
