import { Link } from "@tanstack/react-router";
import type { Lesson, Section } from "@/lib/content";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import { resolveWuduLessonThumb } from "@/components/wudu/wudu-art";
import "@/components/wudu/wudu.css";

/**
 * Calm Wudu topic card for the landing page grid.
 * Keeps the existing section artwork (`wudu.jpg`) and verbatim title & blurb.
 */
export function WuduTopicCard({ section }: { section: Section }) {
  return (
    <div className="wudu-theme wudu-card overflow-hidden transition-shadow duration-200">
      <div className="bg-[var(--wudu-art-bg)]">
        <img
          src={section.image}
          alt={section.title}
          loading="lazy"
          width={816}
          height={816}
          className="aspect-square w-full object-cover"
        />
      </div>
      <div className="border-t border-[var(--wudu-border)] p-4">
        <p className="text-lg font-extrabold tracking-tight text-[var(--wudu-ink)]">{section.title}</p>
        <p className="mt-1 text-sm font-medium text-[var(--wudu-muted)]">{section.blurb}</p>
      </div>
    </div>
  );
}

/** Calm Wudu lesson row for Kid Home when a Wudu lesson appears in "After that", "My tasks", or "From my teacher". */
export function WuduKidLessonRow({ lesson, stepNumber }: { lesson: Lesson; stepNumber?: number }) {
  const thumb = resolveWuduLessonThumb(lesson);
  return (
    <Link
      to="/kid/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      className="wudu-theme wudu-card wudu-focus flex min-h-[72px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/40"
    >
      {stepNumber !== undefined && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--wudu-water-soft)] font-bold text-[var(--wudu-water)]">
          {stepNumber}
        </span>
      )}
      <div className="wudu-art-frame size-14 shrink-0 overflow-hidden p-1">
        <WuduIllustration
          src={thumb.src}
          alt={thumb.alt}
          fallbackEmoji={lesson.emoji}
          className="size-full rounded-xl object-cover"
          emojiClassName="text-3xl leading-none flex size-full items-center justify-center"
        />
      </div>
      <span className="text-lg font-bold text-[var(--wudu-ink)]">{lesson.title}</span>
    </Link>
  );
}
