import adam from "@/assets/story/adam-garden.jpg";
import nuh from "@/assets/story/nuh-ark.jpg";
import ibrahim from "@/assets/story/ibrahim-fire-garden.jpg";
import musa from "@/assets/story/musa-sea.jpg";
import yunus from "@/assets/story/yunus-whale.jpg";
import madinah from "@/assets/story/madinah-palms.jpg";
import makkahDawn from "@/assets/story/makkah-dawn.jpg";
import market from "@/assets/story/market-amin.jpg";
import hira from "@/assets/story/hira-cave.jpg";
import hijrah from "@/assets/story/hijrah-desert.jpg";
import makkahPeace from "@/assets/story/makkah-peace.jpg";
import kindness from "@/assets/story/kindness-oasis.jpg";

/** One scene-setting backdrop per story. Places and objects only — never people or prophets. */
export const STORY_BACKDROPS: Record<string, string> = {
  "story-adam": adam,
  "story-nuh": nuh,
  "story-ibrahim": ibrahim,
  "story-musa": musa,
  "story-yunus": yunus,
  "story-muhammad": makkahDawn,
  "seerah-birth": makkahDawn,
  "seerah-amin": market,
  "seerah-hira": hira,
  "seerah-hijrah": hijrah,
  "seerah-masjid": madinah,
  "seerah-makkah": makkahPeace,
  "seerah-kindness": kindness,
};

/** Matches extra lessons by keyword so they get a fitting scene too. */
const KEYWORDS: [RegExp, string][] = [
  [/adam|garden|creat/i, adam], [/nuh|noah|ark|flood/i, nuh], [/ibrahim|fire|kaaba build/i, ibrahim],
  [/musa|moses|sea|pharaoh/i, musa], [/yunus|jonah|whale|fish/i, yunus], [/hira|cave|revelation|quran/i, hira],
  [/hijrah|journey|migrat|thawr/i, hijrah], [/madinah|masjid|mosque/i, madinah], [/makkah|mecca|conquest/i, makkahPeace],
  [/kind|cat|animal|share|charity|orphan/i, kindness], [/trade|honest|amin|market/i, market], [/birth|elephant|child/i, makkahDawn],
];

export function storyBackdrop(lesson: { id: string; title?: string }, fallback?: string) {
  if (STORY_BACKDROPS[lesson.id]) return STORY_BACKDROPS[lesson.id];
  const text = `${lesson.id} ${lesson.title ?? ""}`;
  return KEYWORDS.find(([re]) => re.test(text))?.[1] ?? fallback;
}
