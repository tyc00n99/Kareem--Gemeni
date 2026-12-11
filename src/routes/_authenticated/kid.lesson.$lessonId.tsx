import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { StoryAdventure } from "@/components/story/StoryAdventure";
import { CalmShell } from "@/components/calm/CalmShell";
import { CalmLessonPlayer } from "@/components/calm/CalmLessonPlayer";
import { isStoryLesson } from "@/lib/story-adventures";
import { findLesson, findSection, lessonsFor } from "@/lib/content";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useChildSettings, useCustomLessons, useCustomLevels, useExtraLevels } from "@/hooks/use-kid";
import { bonusLessonsFor, customLevelToLesson, findBonusLesson } from "@/lib/extra-levels";
import { activeUnlockedLessonId, sectionLockStates } from "@/lib/mastery";
import "@/components/wudu/wudu.css";

export const Route = createFileRoute("/_authenticated/kid/lesson/$lessonId")({
  head: () => ({
    meta: [
      { title: "Lesson — Kareem Learning Explorer" },
      { name: "description", content: "Visual Islamic lesson steps with gentle, optional AI read-aloud." },
      { property: "og:title", content: "Lesson — Kareem Learning Explorer" },
      { property: "og:description", content: "Visual Islamic lesson steps with gentle, optional AI read-aloud." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LessonPage,
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const { data: me } = useMe();
  const { data: custom, isLoading } = useCustomLessons();
  const { data: levels, isLoading: l2 } = useCustomLevels(me?.id);
  const { data: attempts, isLoading: attemptsLoading } = useAttempts(me?.id);
  const { data: settings, isLoading: settingsLoading } = useChildSettings(me?.id);
  const { data: extra, isLoading: extraLoading } = useExtraLevels(me?.id);

  const own = levels?.find((r) => `cl-${r.id}` === lessonId);
  const lesson =
    findLesson(lessonId) ??
    findBonusLesson(lessonId) ??
    (own ? customLevelToLesson(own) : undefined) ??
    custom?.find((l) => l.id === lessonId);
  const section = lesson ? findSection(lesson.section) : undefined;
  const backTarget = section ? { sectionId: section.id } : ("/kid" as const);
  const backLabel = section?.title ?? "Home";

  const sectionLessons = section
    ? [
        ...lessonsFor(section.id),
        ...(extra?.sections.includes(section.id) ? bonusLessonsFor(section.id) : []),
        ...(levels ?? []).filter((r) => r.program === section.id).map(customLevelToLesson),
      ]
    : [];

  const lockStates = section
    ? sectionLockStates(sectionLessons, attempts ?? [], {
        masteryPct: settings?.mastery_pct ?? 80,
        masterySessions: settings?.mastery_sessions ?? 3,
      })
    : [];

  const currentLock = lesson ? lockStates.find((s) => s.lessonId === lesson.id) : undefined;
  const activeId = activeUnlockedLessonId(lockStates);
  const activeLesson = activeId ? sectionLessons.find((l) => l.id === activeId) : undefined;
  const currentIdx = lesson ? sectionLessons.findIndex((l) => l.id === lesson.id) : -1;
  const nextSectionLesson =
    currentIdx >= 0 && currentIdx + 1 < sectionLessons.length ? sectionLessons[currentIdx + 1] : undefined;
  const nextLesson = nextSectionLesson
    ? { id: nextSectionLesson.id, title: nextSectionLesson.title }
    : undefined;

  const gateLoading = Boolean(section && me && (attemptsLoading || settingsLoading || extraLoading));
  const isLocked = Boolean(currentLock?.locked);

  return (
    <CalmShell backTo={backTarget} backLabel={backLabel} withBottomBar={Boolean(lesson && !gateLoading && !isLocked)}>
      {lesson && me ? (
        gateLoading ? (
          <p role="status" className="p-10 text-center text-lg font-semibold text-[var(--wudu-muted)]">
            Loading…
          </p>
        ) : isLocked ? (
          <section className="wudu-card mx-auto mt-6 flex max-w-xl flex-col items-center gap-5 p-6 text-center sm:p-8">
            <div
              className="flex size-20 items-center justify-center rounded-full bg-[var(--wudu-water-soft)] text-[var(--wudu-water)]"
              aria-hidden
            >
              <Lock className="size-9" />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-bold uppercase tracking-wide text-[var(--wudu-muted)]">
                {section?.title}
              </p>
              <h1 className="text-2xl font-extrabold text-[var(--wudu-ink)] sm:text-3xl">{lesson.title}</h1>
              <p className="text-lg font-medium text-[var(--wudu-muted)]">
                Master{" "}
                <span className="font-bold text-[var(--wudu-ink)]">
                  {currentLock?.requiredLessonTitle ?? "the previous level"}
                </span>{" "}
                first to open this level.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              {activeLesson && (
                <Link
                  to="/kid/lesson/$lessonId"
                  params={{ lessonId: activeLesson.id }}
                  className="wudu-focus inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-water)] px-6 text-lg font-extrabold text-white transition-colors hover:bg-[var(--wudu-water-hover)]"
                >
                  <span>Practice {activeLesson.title}</span>
                  <ArrowRight className="size-5 shrink-0" aria-hidden />
                </Link>
              )}
              {section && (
                <Link
                  to="/kid/section/$sectionId"
                  params={{ sectionId: section.id }}
                  className="wudu-focus inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-6 text-lg font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-water-soft)]"
                >
                  <ArrowLeft className="size-5 shrink-0" aria-hidden />
                  <span>Back to {section.title}</span>
                </Link>
              )}
            </div>
          </section>
        ) : isStoryLesson(lesson) ? (
          <StoryAdventure key={lesson.id} lesson={lesson} childId={me.id} nextLesson={nextLesson} />
        ) : (
          <CalmLessonPlayer key={lesson.id} lesson={lesson} childId={me.id} nextLesson={nextLesson} />
        )
      ) : (
        <p className="p-10 text-center text-[var(--wudu-muted)]">
          {isLoading || l2 ? "Loading…" : "Lesson not found"}
        </p>
      )}
    </CalmShell>
  );
}
