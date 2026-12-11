import { Link } from "@tanstack/react-router";
import { Check, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";
import type { Lesson, Section } from "@/lib/content";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import { CalmAnimatedArt } from "@/components/calm/CalmAnimatedArt";
import { resolveSectionLessonThumb, sectionPreviewArt } from "@/components/calm/section-art";
import "@/components/wudu/wudu.css";

type LessonStatus = {
  mastered: boolean;
  tried: boolean;
  locked?: boolean | undefined;
  qualifyingStreak?: number | undefined;
  sessionsNeeded?: number | undefined;
  requiredLessonTitle?: string | undefined;
};

function MasteryStreakPips({
  streak,
  needed,
}: {
  streak: number;
  needed: number;
}) {
  if (streak <= 0 || needed <= 0) return null;
  return (
    <div
      className="mt-1.5 flex items-center gap-1"
      aria-label={`${streak} of ${needed} independent mastery sessions completed`}
    >
      {Array.from({ length: needed }, (_, idx) => (
        <span
          key={idx}
          aria-hidden
          className={`h-1.5 w-4 rounded-full transition-colors ${
            idx < streak ? "bg-[var(--wudu-sage)]" : "bg-[var(--wudu-border)]"
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Calm, low-stimulation section view shared across all 8 sections:
 * spacious 8pt-grid card list with non-numeric progress dots, existing cover artwork,
 * exact lesson order and titles, and Quran Arabic Path preserved.
 */
export function CalmSectionView({
  section,
  lessons,
  status,
  reducedMotion = false,
}: {
  section: Section;
  lessons: Lesson[];
  status: LessonStatus[];
  reducedMotion?: boolean;
}) {
  const firstLesson = lessons[0];
  const restLessons = lessons.slice(1);
  const doneCount = status.filter((s) => s.mastered).length;
  const dotCap = Math.min(lessons.length, 10);
  const filledDots = lessons.length ? Math.round((doneCount / lessons.length) * dotCap) : 0;
  const heroPreview = sectionPreviewArt(section.id);

  return (
    <div className="space-y-6 pb-8">
      {/* Calm Hero Header with subtle looping section preview */}
      <section className="wudu-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        <div className="wudu-art-frame size-24 shrink-0 overflow-hidden p-1 sm:size-28">
          <CalmAnimatedArt
            src={section.image}
            alt={section.title}
            fallbackEmoji="🌙"
            videoSrc={heroPreview.videoSrc}
            blendMode="normal"
            reducedMotion={reducedMotion}
            compact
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
            aria-label={`${doneCount} of ${lessons.length} lessons completed`}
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

      {/* Quran Arabic Path Entry Card (verbatim copy) */}
      {section.id === "quran" && (
        <section aria-label="Arabic Path">
          <Link
            to="/kid/arabic"
            className="wudu-card wudu-focus calm-interactive-card group flex min-h-[100px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/50 sm:gap-6 sm:p-5"
          >
            <div className="wudu-art-frame flex size-20 shrink-0 items-center justify-center sm:size-24">
              <span dir="rtl" lang="ar" className="font-arabic text-3xl text-[var(--wudu-water)] sm:text-4xl">
                أ ب ت
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xl font-extrabold text-[var(--wudu-ink)] sm:text-2xl">Arabic Path</p>
              <p className="mt-1 text-base font-medium text-[var(--wudu-muted)]">
                Learn all 28 letters, then read words from the Quran
              </p>
            </div>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--wudu-water)] text-white transition-colors group-hover:bg-[var(--wudu-water-hover)]">
              <ChevronRight className="size-6" aria-hidden />
            </span>
          </Link>
        </section>
      )}

      {/* Featured first lesson */}
      {firstLesson && (
        <section aria-label={firstLesson.title}>
          <Link
            to="/kid/lesson/$lessonId"
            params={{ lessonId: firstLesson.id }}
            aria-label={firstLesson.title}
            className="wudu-card wudu-focus calm-interactive-card group flex min-h-[104px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/50 sm:gap-6 sm:p-5"
          >
            <div className="wudu-art-frame size-20 shrink-0 overflow-hidden sm:size-24">
              <WuduIllustration
                src={resolveSectionLessonThumb(firstLesson).src}
                alt={resolveSectionLessonThumb(firstLesson).alt}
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
              {!status[0]?.mastered && (
                <MasteryStreakPips
                  streak={status[0]?.qualifyingStreak ?? 0}
                  needed={status[0]?.sessionsNeeded ?? 3}
                />
              )}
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

      {/* Calm spacious grid for all remaining lessons in exact order */}
      {restLessons.length > 0 && (
        <section aria-label={`More ${section.title} lessons`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {restLessons.map((lesson, idx) => {
              const st = status[idx + 1];
              const thumb = resolveSectionLessonThumb(lesson);
              const isLocked = Boolean(st?.locked);

              if (isLocked) {
                const unlockHint = st?.requiredLessonTitle
                  ? `Master "${st.requiredLessonTitle}" to open`
                  : "Master the previous level to open";
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    aria-disabled="true"
                    aria-label={`${lesson.title} — locked. ${unlockHint}`}
                    onClick={() =>
                      toast.info(
                        st?.requiredLessonTitle
                          ? `Master "${st.requiredLessonTitle}" to open this level.`
                          : "Master the level before this to open this level.",
                      )
                    }
                    className="wudu-card wudu-focus flex min-h-[88px] w-full cursor-not-allowed items-center gap-4 border-dashed border-[var(--wudu-border)] bg-[var(--wudu-surface)]/75 p-4 text-left opacity-85"
                  >
                    <div className="wudu-art-frame size-16 shrink-0 overflow-hidden p-1 opacity-65 grayscale-[30%]">
                      <WuduIllustration
                        src={thumb.src}
                        alt={thumb.alt}
                        fallbackEmoji={lesson.emoji}
                        className="size-full rounded-xl object-cover"
                        emojiClassName="flex size-full items-center justify-center text-3xl"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-lg font-bold leading-snug text-[var(--wudu-muted)]">
                        {lesson.title}
                      </span>
                      <span className="mt-0.5 block text-xs font-semibold text-[var(--wudu-muted)]/90">
                        {unlockHint}
                      </span>
                    </div>
                    <span
                      aria-hidden
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--wudu-water-soft)]/80 text-[var(--wudu-muted)]"
                    >
                      <Lock className="size-4" />
                    </span>
                  </button>
                );
              }

              return (
                <Link
                  key={lesson.id}
                  to="/kid/lesson/$lessonId"
                  params={{ lessonId: lesson.id }}
                  aria-label={lesson.title}
                  className="wudu-card wudu-focus calm-interactive-card group flex min-h-[88px] items-center gap-4 p-4 transition-colors hover:bg-[var(--wudu-water-soft)]/40"
                >
                  <div className="wudu-art-frame size-16 shrink-0 overflow-hidden p-1">
                    <WuduIllustration
                      src={thumb.src}
                      alt={thumb.alt}
                      fallbackEmoji={lesson.emoji}
                      className="size-full rounded-xl object-cover"
                      emojiClassName="flex size-full items-center justify-center text-3xl"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-lg font-bold leading-snug text-[var(--wudu-ink)]">
                      {lesson.title}
                    </span>
                    {!st?.mastered && (
                      <MasteryStreakPips
                        streak={st?.qualifyingStreak ?? 0}
                        needed={st?.sessionsNeeded ?? 3}
                      />
                    )}
                  </div>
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
