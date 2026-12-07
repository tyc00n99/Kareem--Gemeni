import { Link } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import type { Lesson, Section } from "@/lib/content";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import { resolveWuduLessonThumb } from "@/components/wudu/wudu-art";
import "@/components/wudu/wudu.css";

type LessonStatus = {
  mastered: boolean;
  tried: boolean;
};

/**
 * Calm, low-stimulation Wudu section view:
 * replaces the zigzag/medal path with a spacious 8pt-grid card list while keeping
 * exact lesson order, titles, and existing Wudu cover artwork.
 */
export function WuduSectionView({
  section,
  lessons,
  status,
}: {
  section: Section;
  lessons: Lesson[];
  status: LessonStatus[];
}) {
  const firstLesson = lessons[0];
  const restLessons = lessons.slice(1);
  const doneCount = status.filter((s) => s.mastered).length;
  const dotCap = Math.min(lessons.length, 10);
  const filledDots = lessons.length ? Math.round((doneCount / lessons.length) * dotCap) : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Calm Wudu Hero Header */}
      <section className="wudu-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        <div className="wudu-art-frame size-24 shrink-0 overflow-hidden sm:size-28">
          <img
            src={section.image}
            alt={section.title}
            width={816}
            height={816}
            className="size-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--wudu-ink)] sm:text-4xl">
            {section.title}
          </h1>
          <p className="text-lg font-medium text-[var(--wudu-muted)]">{section.blurb}</p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={lessons.length}
            aria-valuenow={doneCount}
            aria-label={`${doneCount} of ${lessons.length} wudu lessons completed`}
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            {Array.from({ length: dotCap }, (_, idx) => (
              <span
                key={idx}
                aria-hidden
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx < filledDots
                    ? "w-5 bg-[var(--wudu-sage)]"
                    : "w-2.5 bg-[var(--wudu-border)]"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured core Wudu routine */}
      {firstLesson && (
        <section aria-label={firstLesson.title}>
          <Link
            to="/kid/lesson/$lessonId"
            params={{ lessonId: firstLesson.id }}
            aria-label={firstLesson.title}
            className="wudu-card wudu-focus group flex min-h-[104px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/50 sm:gap-6 sm:p-5"
          >
            <div className="wudu-art-frame size-20 shrink-0 overflow-hidden sm:size-24">
              <WuduIllustration
                src={resolveWuduLessonThumb(firstLesson).src}
                alt={resolveWuduLessonThumb(firstLesson).alt}
                fallbackEmoji={firstLesson.emoji}
                eager
                className="size-full object-cover"
                emojiClassName="flex size-full items-center justify-center text-4xl"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xl font-extrabold text-[var(--wudu-ink)] sm:text-2xl">
                {firstLesson.title}
              </p>
              <div className="mt-2 flex items-center gap-1.5" aria-hidden>
                {firstLesson.steps.slice(0, 10).map((_, idx) => (
                  <span key={idx} className="size-2 rounded-full bg-[var(--wudu-water)]/30" />
                ))}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {status[0]?.mastered && (
                <span
                  aria-label="Completed"
                  className="flex size-9 items-center justify-center rounded-full bg-[var(--wudu-sage-soft)] text-[var(--wudu-sage)]"
                >
                  <Check className="size-5" aria-hidden />
                </span>
              )}
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--wudu-water)] text-white transition-colors group-hover:bg-[var(--wudu-water-hover)]">
                <ChevronRight className="size-6" aria-hidden />
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* Calm spacious grid for all remaining Wudu lessons in exact order */}
      {restLessons.length > 0 && (
        <section aria-label="More Wudu lessons">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {restLessons.map((lesson, idx) => {
              const st = status[idx + 1];
              const thumb = resolveWuduLessonThumb(lesson);
              return (
                <Link
                  key={lesson.id}
                  to="/kid/lesson/$lessonId"
                  params={{ lessonId: lesson.id }}
                  aria-label={lesson.title}
                  className="wudu-card wudu-focus group flex min-h-[88px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/40"
                >
                  <div className="wudu-art-frame size-16 shrink-0 overflow-hidden p-1">
                    <WuduIllustration
                      src={thumb.src}
                      alt={thumb.alt}
                      fallbackEmoji={lesson.emoji}
                      className="size-full rounded-xl object-contain"
                      emojiClassName="flex size-full items-center justify-center text-3xl"
                    />
                  </div>
                  <span className="min-w-0 flex-1 text-lg font-bold leading-snug text-[var(--wudu-ink)]">
                    {lesson.title}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    {st?.mastered ? (
                      <span
                        aria-label="Completed"
                        className="flex size-8 items-center justify-center rounded-full bg-[var(--wudu-sage-soft)] text-[var(--wudu-sage)]"
                      >
                        <Check className="size-4" aria-hidden />
                      </span>
                    ) : st?.tried ? (
                      <span
                        aria-label="In progress"
                        className="size-3 rounded-full bg-[var(--wudu-water)]/50"
                      />
                    ) : null}
                    <ChevronRight
                      className="size-5 text-[var(--wudu-muted)] transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
