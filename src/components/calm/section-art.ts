import type { Lesson, Step } from "@/lib/content";
import { SECTIONS } from "@/lib/content";
import { resolveWuduArt, resolveWuduLessonThumb } from "@/components/wudu/wudu-art";
import { storyBackdrop } from "@/lib/story-backdrops";

import wuduImg from "@/assets/wudu.jpg";
import prayerImg from "@/assets/prayer.jpg";
import whyImg from "@/assets/why-pray.jpg";
import duaImg from "@/assets/dua.jpg";
import quranImg from "@/assets/quran.jpg";
import storiesImg from "@/assets/stories.jpg";
import seerahImg from "@/assets/seerah.jpg";
import mannersImg from "@/assets/manners.jpg";
import heroImg from "@/assets/hero.jpg";

import adamImg from "@/assets/story/adam-garden.jpg";
import hiraImg from "@/assets/story/hira-cave.jpg";
import kindnessImg from "@/assets/story/kindness-oasis.jpg";
import madinahImg from "@/assets/story/madinah-palms.jpg";
import makkahDawnImg from "@/assets/story/makkah-dawn.jpg";
import makkahPeaceImg from "@/assets/story/makkah-peace.jpg";
import marketImg from "@/assets/story/market-amin.jpg";
import musaImg from "@/assets/story/musa-sea.jpg";
import nuhImg from "@/assets/story/nuh-ark.jpg";
import yunusImg from "@/assets/story/yunus-whale.jpg";

export type CalmArtCueKind =
  | "none"
  | "repeat-3"
  | "rtl-read"
  | "dir-right"
  | "dir-left"
  | "dir-down"
  | "dir-up";

export type CalmMotionOverlay =
  | "none"
  | "quran-rtl"
  | "salam-wave"
  | "sharing-kind"
  | "helping-home"
  | "travel-clouds"
  | "five-prayers-sky"
  | "story-water"
  | "story-dawn";

export type CalmArt = {
  src: string;
  alt: string;
  /** Optional looping MP4 path verified present under public/videos/ */
  videoSrc?: string | undefined;
  /** Sensory-safe layered SVG/CSS motion overlay for high-res watercolor frames without an MP4 clip. */
  motionOverlay?: CalmMotionOverlay | undefined;
  /** "multiply" for white-background character videos so margins melt seamlessly; "normal" for full-bleed scenic scenes. */
  blendMode?: "multiply" | "normal" | undefined;
  /** Short 2–3 word calm movement guide pill shown at bottom-left of the animated card. */
  actionCue?: string | undefined;
  /** Optional subtle pacing or directional cue (e.g. 1-2-3 dhikr pace on Ruku/Sujood, RTL on Quran, L/R on Salam). */
  cueKind?: CalmArtCueKind | undefined;
  /** Allow 0.65x slow-motion toggle for instructional body/hand actions. */
  allowSlow?: boolean | undefined;
};

const DESTINATION_LABELS: Record<string, string> = {
  wudu: "Ready to pray",
  prayer: "Alhamdulillah",
  "why-pray": "Alhamdulillah",
  duas: "Ameen",
  quran: "MashaAllah",
  stories: "All done",
  seerah: "Peace",
  manners: "Kind heart",
};

export function sectionDestinationLabel(sectionId: string): string {
  return DESTINATION_LABELS[sectionId] ?? "All done";
}

function sectionDefaultImage(sectionId: string): string {
  return SECTIONS.find((s) => s.id === sectionId)?.image ?? heroImg;
}

const PRAYER_STEPS_ART: CalmArt[] = [
  {
    src: prayerImg,
    alt: "Kareem standing calmly on a prayer mat facing the Qibla",
    videoSrc: "/videos/prayer/01-stand-qibla.mp4",
    blendMode: "normal",
    actionCue: "Face Qibla",
    cueKind: "none",
    allowSlow: false,
  },
  {
    src: "/images/prayer/01-takbir.jpg",
    alt: "Kareem raising his hands gently by his ears for Takbir",
    videoSrc: "/videos/prayer/02-takbir.mp4",
    blendMode: "multiply",
    actionCue: "Hands to ears",
    cueKind: "dir-up",
    allowSlow: true,
  },
  {
    src: "/images/prayer/02-qiyam.jpg",
    alt: "Noor standing calmly on a prayer mat with hands folded",
    videoSrc: "/videos/prayer/03-qiyam.mp4",
    blendMode: "multiply",
    actionCue: "Fold hands gently",
    cueKind: "none",
    allowSlow: true,
  },
  {
    src: "/images/prayer/03-ruku.jpg",
    alt: "Kareem bowing gently in ruku with a straight back and hands on his knees",
    videoSrc: "/videos/prayer/04-ruku.mp4",
    blendMode: "multiply",
    actionCue: "Bow flat back",
    cueKind: "repeat-3",
    allowSlow: true,
  },
  {
    src: "/images/prayer/05-rise-ruku.jpg",
    alt: "Kareem standing up calmly and straight on his prayer mat",
    videoSrc: "/videos/prayer/05-rise-ruku.mp4",
    blendMode: "multiply",
    actionCue: "Stand tall",
    cueKind: "dir-up",
    allowSlow: true,
  },
  {
    src: "/images/prayer/04-sujood.jpg",
    alt: "Kareem in calm prostration (sujood) on his prayer mat",
    videoSrc: "/videos/prayer/06-sujood.mp4",
    blendMode: "multiply",
    actionCue: "Forehead on mat",
    cueKind: "repeat-3",
    allowSlow: true,
  },
  {
    src: "/images/prayer/05-tashahhud.webp",
    alt: "Noor sitting calmly between prostrations on her prayer mat",
    videoSrc: "/videos/prayer/07-sit-tashahhud.mp4",
    blendMode: "multiply",
    actionCue: "Sit calmly",
    cueKind: "none",
    allowSlow: true,
  },
  {
    src: "/images/prayer/04-sujood.jpg",
    alt: "Kareem doing sujood calmly a second time on his prayer mat",
    videoSrc: "/videos/prayer/06-sujood.mp4",
    blendMode: "multiply",
    actionCue: "Sujood again",
    cueKind: "repeat-3",
    allowSlow: true,
  },
  {
    src: "/images/prayer/05-tashahhud.webp",
    alt: "Noor sitting peacefully for tashahhud on her prayer mat",
    videoSrc: "/videos/prayer/07-sit-tashahhud.mp4",
    blendMode: "multiply",
    actionCue: "Sit for tashahhud",
    cueKind: "none",
    allowSlow: true,
  },
  {
    src: "/images/prayer/06-salam-right.webp",
    alt: "Kareem turning his head gently to his right shoulder for salam",
    videoSrc: "/videos/prayer/08-salam-right.mp4",
    blendMode: "multiply",
    actionCue: "Turn right",
    cueKind: "dir-right",
    allowSlow: true,
  },
  {
    src: "/images/prayer/07-salam-left.webp",
    alt: "Kareem turning his head gently to his left shoulder for salam",
    videoSrc: "/videos/prayer/09-salam-left.mp4",
    blendMode: "multiply",
    actionCue: "Turn left",
    cueKind: "dir-left",
    allowSlow: true,
  },
  {
    src: heroImg,
    alt: "Kareem and Noor sitting peacefully together on a prayer mat",
    videoSrc: "/videos/prayer/10-prayer-finish.mp4",
    blendMode: "normal",
    actionCue: "Prayer complete",
    cueKind: "none",
    allowSlow: false,
  },
];

function resolvePrayerArt(lesson: Lesson, step: Step, stepIndex: number): CalmArt {
  if (lesson.id === "prayer-steps" && stepIndex >= 0 && stepIndex < PRAYER_STEPS_ART.length) {
    return PRAYER_STEPS_ART[stepIndex]!;
  }
  const t = `${lesson.title} ${step.text}`.toLowerCase();
  if (/\b(takbir|raise|ears|allahu akbar)\b/.test(t)) {
    return PRAYER_STEPS_ART[1]!;
  }
  if (/\b(fatiha|qiyam|fold|chest|recit)\b/.test(t)) {
    return PRAYER_STEPS_ART[2]!;
  }
  if (/\b(stand up|sami|hamidah|straight)\b/.test(t)) {
    return PRAYER_STEPS_ART[4]!;
  }
  if (/\b(ruku|bow)\b/.test(t) || step.emoji === "🙇") {
    return PRAYER_STEPS_ART[3]!;
  }
  if (/\b(sujood|prostrat|forehead|elbows up)\b/.test(t) || step.emoji === "🧎") {
    return PRAYER_STEPS_ART[5]!;
  }
  if (/\b(turn.*right|right.*salam)\b/.test(t) || step.emoji === "👉") {
    return PRAYER_STEPS_ART[9]!;
  }
  if (/\b(turn.*left|left.*salam)\b/.test(t) || step.emoji === "👈") {
    return PRAYER_STEPS_ART[10]!;
  }
  if (/\b(sit|tashahhud|jalsah|between)\b/.test(t) || step.emoji === "🪑" || step.emoji === "☝️") {
    return PRAYER_STEPS_ART[8]!;
  }
  if (/\b(dua|dhikr|ask allah)\b/.test(t) || step.emoji === "🤲") {
    return {
      src: duaImg,
      alt: "Kareem raising his hands gently to make dua",
      videoSrc: "/videos/duas/01-make-dua.mp4",
      blendMode: "multiply",
      actionCue: "Cup both hands",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(qibla|qiblah|kaaba|makkah)\b/.test(t)) {
    return {
      src: makkahPeaceImg,
      alt: "Peaceful view of the Kaaba courtyard in Makkah",
      videoSrc: "/videos/stories/04-makkah-peace.mp4",
      blendMode: "normal",
      actionCue: "Face Qibla",
      cueKind: "none",
      allowSlow: false,
    };
  }
  if (/\b(masjid|jumuah|imam|row|friday)\b/.test(t) || step.emoji === "🕌") {
    return {
      src: whyImg,
      alt: "Calm blue-domed masjid under a peaceful sky",
      motionOverlay: "five-prayers-sky",
      blendMode: "normal",
      actionCue: "Masjid prayer",
      cueKind: "none",
      allowSlow: false,
    };
  }
  if (/\b(finish|complete|done|family)\b/.test(t) || step.emoji === "⭐") {
    return PRAYER_STEPS_ART[11]!;
  }
  return PRAYER_STEPS_ART[0]!;
}

function resolveWhyPrayArt(lesson: Lesson, step: Step): CalmArt {
  const t = `${lesson.title} ${step.text}`.toLowerCase();
  if (/\b(tree|trees|animal|animals|garden|flower|earth|ocean|bird|sun|moon|stars)\b/.test(t) || step.emoji === "🌳" || step.emoji === "☀️" || step.emoji === "🌙") {
    return {
      src: adamImg,
      alt: "Peaceful green garden with gentle flowing water and trees",
      videoSrc: "/videos/why-pray/02-creation.mp4",
      blendMode: "normal",
      actionCue: "Allah made nature",
      cueKind: "none",
      allowSlow: false,
    };
  }
  if (/\b(dua|thank|alhamdulillah|dhikr|subhanallah|ask allah|help|say)\b/.test(t) || step.emoji === "🤲") {
    return {
      src: duaImg,
      alt: "Kareem raising both cupped hands gently to thank Allah",
      videoSrc: "/videos/duas/01-make-dua.mp4",
      blendMode: "multiply",
      actionCue: "Cup hands calmly",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(family|mom|dad|friends|kind|calm|love)\b/.test(t) || step.emoji === "👨‍👩‍👧") {
    return {
      src: heroImg,
      alt: "Kareem and Noor sitting calmly together",
      videoSrc: "/videos/prayer/10-prayer-finish.mp4",
      blendMode: "normal",
      actionCue: "Calm & together",
      cueKind: "none",
      allowSlow: false,
    };
  }
  if (/\b(stand|mat|qibla|bow|ruku|sujood|pray)\b/.test(t) || step.emoji === "🧎") {
    return PRAYER_STEPS_ART[0]!;
  }
  return {
    src: whyImg,
    alt: "Peaceful masjid under morning, afternoon, and night skies",
    motionOverlay: "five-prayers-sky",
    blendMode: "normal",
    actionCue: "Five calm times",
    cueKind: "none",
    allowSlow: true,
  };
}

function resolveDuasArt(lesson: Lesson, step: Step): CalmArt {
  const t = `${lesson.title} ${step.text}`.toLowerCase();
  if (/\b(wash|hands|clean)\b/.test(t) || step.emoji === "🧼" || step.emoji === "💧") {
    return {
      src: "/images/wudu/02-wash-hands.webp",
      alt: "Kareem washing his hands gently under running water",
      videoSrc: "/videos/wudu/02-wash-hands.mp4",
      blendMode: "multiply",
      actionCue: "Wash hands clean",
      cueKind: "repeat-3",
      allowSlow: true,
    };
  }
  if (/\b(wake|morning|open my eyes|bedroom)\b/.test(t) || step.emoji === "🛏️" || step.emoji === "🌅") {
    return {
      src: "/images/duas/02-waking-up.jpg",
      alt: "Kareem sitting up peacefully in bed for his morning waking-up dua",
      videoSrc: "/videos/duas/02-waking-up.mp4",
      blendMode: "multiply",
      actionCue: "Morning thank you",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(eat|food|table|right hand|date|meal)\b/.test(t) || step.emoji === "🍎" || step.emoji === "🍽️" || step.emoji === "🤚") {
    return {
      src: "/images/duas/03-eating.jpg",
      alt: "Kareem sitting calmly at the table eating neatly with his right hand",
      videoSrc: "/videos/duas/03-eating.mp4",
      blendMode: "multiply",
      actionCue: "Use right hand",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(sleep|bed|night|right side|blanket)\b/.test(t) || step.emoji === "🛌" || step.emoji === "😴") {
    return {
      src: "/images/duas/04-sleeping.jpg",
      alt: "Noor resting calmly on her right side before going to sleep",
      videoSrc: "/videos/duas/04-sleeping.mp4",
      blendMode: "multiply",
      actionCue: "Lie on right side",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(home|family|door|walk into|salam|step in|step out|bathroom|foot)\b/.test(t) || step.emoji === "🏠" || step.emoji === "🚪" || step.emoji === "👋") {
    return {
      src: "/images/duas/05-home-salam.jpg",
      alt: "Kareem walking in calmly and waving warmly to say salam",
      videoSrc: "/videos/duas/05-home-salam.mp4",
      blendMode: "multiply",
      actionCue: "Say Salam warmly",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(car|ride|riding|travel|seatbelt|bus|trip)\b/.test(t) || step.emoji === "🚗") {
    return {
      src: "/images/duas/06-travel-car.jpg",
      alt: "Kareem seated safely with his seatbelt buckled, making the travel dua",
      motionOverlay: "travel-clouds",
      blendMode: "multiply",
      actionCue: "Buckle & make dua",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(dawn|rain|sky|mirror)\b/.test(t)) {
    return {
      src: makkahDawnImg,
      alt: "Calm warm dawn sky",
      motionOverlay: "story-dawn",
      blendMode: "normal",
      actionCue: "Calm sky",
      cueKind: "none",
      allowSlow: false,
    };
  }
  return {
    src: duaImg,
    alt: "Kareem raising both cupped hands calmly to make a gentle dua",
    videoSrc: "/videos/duas/01-make-dua.mp4",
    blendMode: "multiply",
    actionCue: "Cup both hands",
    cueKind: "none",
    allowSlow: true,
  };
}

function resolveQuranArt(lesson: Lesson, step: Step): CalmArt {
  const t = `${lesson.title} ${step.text}`.toLowerCase();
  if (lesson.id === "quran-letters" || /\b(letter|alif|ba|ta|tha|jeem|haa|khaa|write)\b/.test(t)) {
    return {
      src: "/images/quran/03-arabic-letters.jpg",
      alt: "Kareem practicing Arabic letters calmly from right to left",
      motionOverlay: "quran-rtl",
      blendMode: "multiply",
      actionCue: "Read right ← left",
      cueKind: "rtl-read",
      allowSlow: true,
    };
  }
  if (/\b(read|surah|recite|page|listen|verse|say:)\b/.test(t) || Boolean(step.arabic)) {
    return {
      src: "/images/quran/02-reading-quran.jpg",
      alt: "Noor reading the Quran calmly from right to left",
      motionOverlay: "quran-rtl",
      blendMode: "multiply",
      actionCue: "Follow right ← left",
      cueKind: "rtl-read",
      allowSlow: true,
    };
  }
  if (/\b(hira|cave|mountain)\b/.test(t)) {
    return {
      src: hiraImg,
      alt: "Peaceful mountain view at dawn",
      motionOverlay: "story-dawn",
      blendMode: "normal",
      actionCue: "Quiet mountain",
      cueKind: "none",
      allowSlow: false,
    };
  }
  if (/\b(earth|creation|everything|world)\b/.test(t) || step.emoji === "🌍") {
    return {
      src: whyImg,
      alt: "Peaceful masjid and nature under the sky",
      motionOverlay: "five-prayers-sky",
      blendMode: "normal",
      actionCue: "Allah made all",
      cueKind: "none",
      allowSlow: false,
    };
  }
  return {
    src: quranImg,
    alt: "Open Quran resting gently on a wooden stand with soft lantern glow",
    videoSrc: "/videos/quran/01-open-quran.mp4",
    blendMode: "multiply",
    actionCue: "Gentle recitation",
    cueKind: "rtl-read",
    allowSlow: false,
  };
}

function resolveMannersArt(lesson: Lesson, step: Step): CalmArt {
  const t = `${lesson.title} ${step.text}`.toLowerCase();
  if (/\b(salam|hello|friend|wave|peace|greet)\b/.test(t) || step.emoji === "👋" || step.emoji === "👀") {
    return {
      src: "/images/manners/01-salam.jpg",
      alt: "Kareem and Noor waving warmly and saying Assalamu alaykum",
      motionOverlay: "salam-wave",
      blendMode: "multiply",
      actionCue: "Smile & wave",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(thank|jazakallahu|gift|give|helps me)\b/.test(t) || step.emoji === "🎁") {
    return {
      src: "/images/manners/03-thanks.jpg",
      alt: "Noor handing a small gift while Kareem says JazakAllahu khayran politely",
      videoSrc: "/videos/manners/03-thanks.mp4",
      blendMode: "multiply",
      actionCue: "Say thank you",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(mom|dad|parent|home|listen|help|tidy|voice|room)\b/.test(t) || step.emoji === "👨‍👩‍👧" || step.emoji === "🧺" || step.emoji === "👂") {
    return {
      src: "/images/manners/04-parents.jpg",
      alt: "Kareem helping kindly at home with a calm smile",
      motionOverlay: "helping-home",
      blendMode: "multiply",
      actionCue: "Listen & help",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(cat|animal|bird|kitten|pet|water|tree|nature|gentle)\b/.test(t) || step.emoji === "🐈") {
    return {
      src: "/images/manners/05-kind-animals.jpg",
      alt: "Noor caring gently for a peaceful kitten with clean water",
      videoSrc: "/videos/manners/05-kind-animals.mp4",
      blendMode: "multiply",
      actionCue: "Gentle hands",
      cueKind: "none",
      allowSlow: true,
    };
  }
  if (/\b(honest|truth|market|sell|buy)\b/.test(t)) {
    return {
      src: marketImg,
      alt: "Calm storybook marketplace scene",
      motionOverlay: "story-dawn",
      blendMode: "normal",
      actionCue: "Speak the truth",
      cueKind: "none",
      allowSlow: false,
    };
  }
  return {
    src: mannersImg,
    alt: "Kareem and Noor sharing dates kindly with gentle smiles",
    motionOverlay: "sharing-kind",
    blendMode: "multiply",
    actionCue: "Share kindly",
    cueKind: "none",
    allowSlow: true,
  };
}

export function resolveStoryBackdropVideo(backdropSrc: string): string | undefined {
  if (backdropSrc === makkahPeaceImg || backdropSrc.includes("makkah-peace")) {
    return "/videos/stories/04-makkah-peace.mp4";
  }
  if (backdropSrc === adamImg || backdropSrc.includes("adam-garden") || backdropSrc === kindnessImg || backdropSrc.includes("kindness-oasis")) {
    return "/videos/why-pray/02-creation.mp4";
  }
  return undefined;
}

export function resolveStoryMotionOverlay(backdropSrc: string): CalmMotionOverlay {
  if (
    backdropSrc === nuhImg ||
    backdropSrc.includes("nuh-ark") ||
    backdropSrc === musaImg ||
    backdropSrc.includes("musa-sea") ||
    backdropSrc === yunusImg ||
    backdropSrc.includes("yunus-whale")
  ) {
    return "story-water";
  }
  if (backdropSrc === adamImg || backdropSrc.includes("adam-garden") || backdropSrc === makkahPeaceImg || backdropSrc.includes("makkah-peace")) {
    return "none";
  }
  return "story-dawn";
}

export function sectionPreviewArt(sectionId: string): CalmArt {
  switch (sectionId) {
    case "wudu":
      return {
        src: wuduImg,
        alt: "Wudu — Getting clean to pray",
        videoSrc: "/videos/wudu/02-wash-hands.mp4",
        blendMode: "multiply",
        actionCue: "Calm water steps",
      };
    case "prayer":
      return {
        src: prayerImg,
        alt: "How to Pray — Salah step by step",
        videoSrc: "/videos/prayer/01-stand-qibla.mp4",
        blendMode: "normal",
        actionCue: "Salah step by step",
      };
    case "why-pray":
      return {
        src: whyImg,
        alt: "Why We Pray — Talking to Allah",
        videoSrc: "/videos/why-pray/02-creation.mp4",
        blendMode: "normal",
        actionCue: "Five calm prayers",
      };
    case "duas":
      return {
        src: duaImg,
        alt: "Duas — Little prayers for every day",
        videoSrc: "/videos/duas/01-make-dua.mp4",
        blendMode: "multiply",
        actionCue: "Cup hands calmly",
      };
    case "quran":
      return {
        src: quranImg,
        alt: "Quran — Letters and short surahs",
        videoSrc: "/videos/quran/01-open-quran.mp4",
        blendMode: "multiply",
        actionCue: "Read right ← left",
      };
    case "stories":
      return {
        src: storiesImg,
        alt: "Stories — Stories of the prophets",
        videoSrc: "/videos/stories/04-makkah-peace.mp4",
        blendMode: "normal",
        actionCue: "Peaceful stories",
      };
    case "seerah":
      return {
        src: seerahImg,
        alt: "Seerah — The life of Prophet Muhammad",
        videoSrc: "/videos/stories/04-makkah-peace.mp4",
        blendMode: "normal",
        actionCue: "Calm journey",
      };
    case "manners":
      return {
        src: mannersImg,
        alt: "Manners — Being kind like a Muslim",
        videoSrc: "/videos/manners/03-thanks.mp4",
        blendMode: "multiply",
        actionCue: "Share & be kind",
      };
    default:
      return { src: sectionDefaultImage(sectionId), alt: sectionId, blendMode: "normal" };
  }
}

export function resolveSectionArt(lesson: Lesson, step: Step, stepIndex: number): CalmArt {
  if (step.image_url) {
    return { src: step.image_url, alt: step.text, blendMode: "normal" };
  }
  switch (lesson.section) {
    case "wudu": {
      const a = resolveWuduArt(lesson.id, step, stepIndex);
      return { src: a.src, alt: a.alt, videoSrc: a.videoSrc, blendMode: "multiply" };
    }
    case "prayer":
      return resolvePrayerArt(lesson, step, stepIndex);
    case "why-pray":
      return resolveWhyPrayArt(lesson, step);
    case "duas":
      return resolveDuasArt(lesson, step);
    case "quran":
      return resolveQuranArt(lesson, step);
    case "manners":
      return resolveMannersArt(lesson, step);
    case "stories":
    case "seerah": {
      const fallback = lesson.section === "seerah" ? seerahImg : storiesImg;
      const backdrop = storyBackdrop(lesson, fallback) ?? fallback;
      return {
        src: backdrop,
        alt: lesson.title,
        videoSrc: resolveStoryBackdropVideo(backdrop),
        motionOverlay: resolveStoryMotionOverlay(backdrop),
        blendMode: "normal",
        actionCue: "Calm story scene",
      };
    }
    default:
      return { src: sectionDefaultImage(lesson.section), alt: lesson.title, blendMode: "normal" };
  }
}

export function resolveSectionLessonThumb(lesson: Lesson): CalmArt {
  if (lesson.section === "wudu") {
    const a = resolveWuduLessonThumb(lesson);
    return { src: a.src, alt: a.alt, videoSrc: a.videoSrc, blendMode: "multiply" };
  }
  if (lesson.section === "stories" || lesson.section === "seerah") {
    const fallback = lesson.section === "seerah" ? seerahImg : storiesImg;
    const backdrop = storyBackdrop(lesson, fallback) ?? fallback;
    return {
      src: backdrop,
      alt: lesson.title,
      videoSrc: resolveStoryBackdropVideo(backdrop),
      motionOverlay: resolveStoryMotionOverlay(backdrop),
      blendMode: "normal",
    };
  }
  if (lesson.id === "prayer-steps") return PRAYER_STEPS_ART[1]!;
  if (lesson.id === "why-allah" || lesson.id === "why-five") {
    return { src: whyImg, alt: lesson.title, motionOverlay: "five-prayers-sky", blendMode: "normal" };
  }
  if (lesson.id === "quran-letters") {
    return {
      src: "/images/quran/03-arabic-letters.jpg",
      alt: lesson.title,
      motionOverlay: "quran-rtl",
      blendMode: "multiply",
    };
  }
  if (lesson.id.startsWith("surah-")) {
    return {
      src: "/images/quran/02-reading-quran.jpg",
      alt: lesson.title,
      motionOverlay: "quran-rtl",
      blendMode: "multiply",
    };
  }
  if (lesson.id === "manners-salam") {
    return {
      src: "/images/manners/01-salam.jpg",
      alt: lesson.title,
      motionOverlay: "salam-wave",
      blendMode: "multiply",
    };
  }
  if (lesson.id === "manners-sharing") {
    return {
      src: mannersImg,
      alt: lesson.title,
      motionOverlay: "sharing-kind",
      blendMode: "multiply",
    };
  }
  const firstStep = lesson.steps[0];
  if (firstStep) {
    return resolveSectionArt(lesson, firstStep, 0);
  }
  return sectionPreviewArt(lesson.section);
}

export function resolveSectionFinishArt(lesson: Lesson): CalmArt {
  switch (lesson.section) {
    case "wudu":
      return {
        src: "/images/wudu/12-wudu-finish.webp",
        alt: "Kareem and Noor standing peacefully side by side after completing wudu",
        videoSrc: "/videos/wudu/12-wudu-finish.mp4",
        blendMode: "multiply",
        actionCue: "Clean & ready!",
      };
    case "prayer":
      return PRAYER_STEPS_ART[11]!;
    case "why-pray":
      return {
        src: whyImg,
        alt: "Peaceful masjid under the sky",
        videoSrc: "/videos/why-pray/02-creation.mp4",
        blendMode: "normal",
        actionCue: "Alhamdulillah",
      };
    case "duas":
      return {
        src: duaImg,
        alt: "Kareem making a calm dua",
        videoSrc: "/videos/duas/01-make-dua.mp4",
        blendMode: "multiply",
        actionCue: "Ameen",
      };
    case "quran":
      return {
        src: quranImg,
        alt: "Open Quran resting gently on a stand",
        videoSrc: "/videos/quran/01-open-quran.mp4",
        blendMode: "multiply",
        actionCue: "MashaAllah",
      };
    case "manners":
      return {
        src: mannersImg,
        alt: "Kareem and Noor sharing kindly",
        videoSrc: "/videos/manners/03-thanks.mp4",
        blendMode: "multiply",
        actionCue: "Kind heart",
      };
    case "stories":
    case "seerah": {
      const fallback = lesson.section === "seerah" ? seerahImg : storiesImg;
      const backdrop = storyBackdrop(lesson, fallback) ?? fallback;
      return {
        src: backdrop,
        alt: lesson.title,
        videoSrc: resolveStoryBackdropVideo(backdrop) ?? "/videos/stories/04-makkah-peace.mp4",
        motionOverlay: resolveStoryMotionOverlay(backdrop),
        blendMode: "normal",
        actionCue: "All done",
      };
    }
    default:
      return {
        src: heroImg,
        alt: lesson.title,
        videoSrc: "/videos/prayer/10-prayer-finish.mp4",
        blendMode: "normal",
        actionCue: "All done",
      };
  }
}
