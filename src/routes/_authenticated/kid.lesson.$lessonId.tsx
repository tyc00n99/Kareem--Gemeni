import { createFileRoute } from "@tanstack/react-router";
import { StoryAdventure } from "@/components/story/StoryAdventure";
import { CalmShell } from "@/components/calm/CalmShell";
import { CalmLessonPlayer } from "@/components/calm/CalmLessonPlayer";
import { isStoryLesson } from "@/lib/story-adventures";
import { findLesson, findSection } from "@/lib/content";
import { useMe } from "@/hooks/use-me";
import { useCustomLessons, useCustomLevels } from "@/hooks/use-kid";
import { customLevelToLesson, findBonusLesson } from "@/lib/extra-levels";

export const Route = createFileRoute("/_authenticated/kid/lesson/$lessonId")({
  head: () => ({ meta: [{ title: "Lesson — Kareem Learning Explorer" }, { name: "description", content: "Visual Islamic lesson steps with gentle, optional AI read-aloud." }, { property: "og:title", content: "Lesson — Kareem Learning Explorer" }, { property: "og:description", content: "Visual Islamic lesson steps with gentle, optional AI read-aloud." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: LessonPage,
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const { data: me } = useMe();
  const { data: custom, isLoading } = useCustomLessons();
  const { data: levels, isLoading: l2 } = useCustomLevels(me?.id);
  const own = levels?.find((r) => `cl-${r.id}` === lessonId);
  const lesson = findLesson(lessonId) ?? findBonusLesson(lessonId) ?? (own ? customLevelToLesson(own) : undefined) ?? custom?.find((l) => l.id === lessonId);
  const section = lesson ? findSection(lesson.section) : undefined;
  const backTarget = section ? { sectionId: section.id } : ("/kid" as const);
  const backLabel = section?.title ?? "Home";

  return (
    <CalmShell backTo={backTarget} backLabel={backLabel} withBottomBar={!!lesson}>
      {lesson && me ? (
        isStoryLesson(lesson) ? (
          <StoryAdventure key={lesson.id} lesson={lesson} childId={me.id} />
        ) : (
          <CalmLessonPlayer key={lesson.id} lesson={lesson} childId={me.id} />
        )
      ) : (
        <p className="p-10 text-center text-[var(--wudu-muted)]">{isLoading || l2 ? "Loading…" : "Lesson not found"}</p>
      )}
    </CalmShell>
  );
}
