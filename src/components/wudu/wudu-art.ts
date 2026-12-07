import type { Lesson, Step } from "@/lib/content";
import wuduImg from "@/assets/wudu.jpg";

export type WuduActionKind =
  | "niyyah"
  | "hands"
  | "mouth"
  | "nose"
  | "face"
  | "right-arm"
  | "left-arm"
  | "head"
  | "ears"
  | "right-foot"
  | "left-foot"
  | "finish";

export type WuduArt = {
  src: string;
  alt: string;
  action: WuduActionKind;
  videoSrc?: string;
};

const WUDU_ACTION_VIDEOS: Record<WuduActionKind, string> = {
  niyyah: "/videos/wudu/01-niyyah-bismillah.mp4",
  hands: "/videos/wudu/02-wash-hands.mp4",
  mouth: "/videos/wudu/03-rinse-mouth.mp4",
  nose: "/videos/wudu/04-rinse-nose.mp4",
  face: "/videos/wudu/05-wash-face.mp4",
  "right-arm": "/videos/wudu/06-wash-right-arm.mp4",
  "left-arm": "/videos/wudu/07-wash-left-arm.mp4",
  head: "/videos/wudu/08-wipe-head.mp4",
  ears: "/videos/wudu/09-wipe-ears.mp4",
  "right-foot": "/videos/wudu/10-wash-right-foot.mp4",
  "left-foot": "/videos/wudu/11-wash-left-foot.mp4",
  finish: "/videos/wudu/12-wudu-finish.mp4",
};

const WUDU_STEPS_ART: WuduArt[] = [
  {
    src: "/images/wudu/01-niyyah-bismillah.jpg",
    alt: "Kareem standing calmly beside the sink, ready to say Bismillah and begin wudu",
    action: "niyyah",
  },
  {
    src: "/images/wudu/02-wash-hands.webp",
    alt: "Kareem washing both hands up to the wrists under gentle water",
    action: "hands",
  },
  {
    src: "/images/wudu/03-rinse-mouth.webp",
    alt: "Noor cupping clean water in her right hand to rinse her mouth",
    action: "mouth",
  },
  {
    src: "/images/wudu/04-rinse-nose.webp",
    alt: "Kareem gently bringing clean water in his right hand to rinse his nose",
    action: "nose",
  },
  {
    src: "/images/wudu/05-wash-face.jpg",
    alt: "Noor gently washing her whole face with both hands",
    action: "face",
  },
  {
    src: "/images/wudu/06-wash-right-arm.webp",
    alt: "Kareem washing his right arm up past the elbow",
    action: "right-arm",
  },
  {
    src: "/images/wudu/08-wipe-head.webp",
    alt: "Kareem gently wiping his wet hands over his head",
    action: "head",
  },
  {
    src: "/images/wudu/09-wipe-ears.webp",
    alt: "Kareem gently wiping inside and behind both ears",
    action: "ears",
  },
  {
    src: "/images/wudu/10-wash-right-foot.webp",
    alt: "Kareem seated comfortably, washing his right foot up to the ankle",
    action: "right-foot",
  },
  {
    src: "/images/wudu/12-wudu-finish.webp",
    alt: "Kareem and Noor standing peacefully side by side, clean and ready",
    action: "finish",
  },
];

function matchWuduArtByText(rawText: string, emoji: string): WuduArt {
  const t = rawText.toLowerCase();

  if (/\bleft arm\b/.test(t)) {
    return {
      src: "/images/wudu/07-wash-left-arm.webp",
      alt: "Noor washing her left arm up past the elbow",
      action: "left-arm",
    };
  }
  if (/\b(right arm|arm|arms|elbow|elbows|sleeve)\b/.test(t) || emoji === "💪") {
    return {
      src: "/images/wudu/06-wash-right-arm.webp",
      alt: "Kareem washing his right arm up past the elbow",
      action: "right-arm",
    };
  }
  if (/\bleft foot\b/.test(t)) {
    return {
      src: "/images/wudu/11-wash-left-foot.webp",
      alt: "Kareem washing his left foot up to the ankle",
      action: "left-foot",
    };
  }
  if (/\b(right foot|foot|feet|toe|toes|heel|heels|ankle|sock|socks)\b/.test(t) || emoji === "🦶" || emoji === "🧦") {
    return {
      src: "/images/wudu/10-wash-right-foot.webp",
      alt: "Kareem washing his foot up to the ankle",
      action: "right-foot",
    };
  }
  if (/\b(mouth|swish|spit|miswak|teeth)\b/.test(t) || emoji === "👄" || emoji === "🦷") {
    return {
      src: "/images/wudu/03-rinse-mouth.webp",
      alt: "Noor rinsing her mouth gently with water",
      action: "mouth",
    };
  }
  if (/\b(nose|sniff|blow)\b/.test(t) || emoji === "👃") {
    return {
      src: "/images/wudu/04-rinse-nose.webp",
      alt: "Kareem rinsing his nose gently with water",
      action: "nose",
    };
  }
  if (/\b(face|forehead|chin)\b/.test(t) || emoji === "😊") {
    return {
      src: "/images/wudu/05-wash-face.jpg",
      alt: "Noor washing her whole face gently with both hands",
      action: "face",
    };
  }
  if (/\b(head|hair|hijab)\b/.test(t) || emoji === "🧑" || emoji === "🧕") {
    return {
      src: "/images/wudu/08-wipe-head.webp",
      alt: "Kareem wiping his wet hands over his head",
      action: "head",
    };
  }
  if (/\b(ear|ears)\b/.test(t) || emoji === "👂") {
    return {
      src: "/images/wudu/09-wipe-ears.webp",
      alt: "Kareem gently wiping his ears",
      action: "ears",
    };
  }
  if (/\b(hand|hands|finger|fingers|ring|paint|glue|tap|sink|wash|water|soap|clean|ghusl)\b/.test(t) || emoji === "🙌" || emoji === "🚰" || emoji === "💧" || emoji === "🧼") {
    return {
      src: "/images/wudu/02-wash-hands.webp",
      alt: "Kareem washing his hands under gentle running water",
      action: "hands",
    };
  }
  if (/\b(all done|done|finish|finished|towel|dry|shahada|dua|ready|masjid|glow|worship|myself)\b/.test(t) || emoji === "✅" || emoji === "⭐" || emoji === "🧻" || emoji === "☝️") {
    return {
      src: "/images/wudu/12-wudu-finish.webp",
      alt: "Kareem and Noor clean and calm after wudu",
      action: "finish",
    };
  }
  return {
    src: "/images/wudu/01-niyyah-bismillah.jpg",
    alt: "Kareem standing calmly beside the sink, ready to say Bismillah and begin wudu",
    action: "niyyah",
  };
}

export function resolveWuduArt(lessonId: string, step: Step, stepIndex: number): WuduArt {
  if (step.image_url) {
    return {
      src: step.image_url,
      alt: step.text,
      action: matchWuduArtByText(step.text, step.emoji).action,
    };
  }
  const art =
    lessonId === "wudu-steps" && stepIndex >= 0 && stepIndex < WUDU_STEPS_ART.length
      ? WUDU_STEPS_ART[stepIndex]!
      : matchWuduArtByText(step.text, step.emoji);
  return {
    ...art,
    videoSrc: WUDU_ACTION_VIDEOS[art.action],
  };
}

export function resolveWuduLessonThumb(lesson: Lesson): WuduArt {
  if (lesson.id === "wudu-steps") {
    return { src: wuduImg, alt: lesson.title, action: "hands" };
  }
  const firstStep = lesson.steps[0];
  return matchWuduArtByText(`${lesson.title} ${firstStep?.text ?? ""}`, lesson.emoji);
}
