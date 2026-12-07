import { createFileRoute } from "@tanstack/react-router";
import { KidShell } from "@/components/KidShell";
import { LessonPlayer } from "@/components/LessonPlayer";
import { StoryAdventure } from "@/components/story/StoryAdventure";
import { WuduShell } from "@/components/wudu/WuduShell";
import { WuduLessonPlayer } from "@/components/wudu/WuduLessonPlayer";
import { isStoryLesson } from "@/lib/story-adventures";
import { findLesson } from "@/lib/content";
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
  if (lesson?.section === "wudu" && me) {
    return (
      <WuduShell backTo="/kid/section/wudu" backLabel="Wudu" withBottomBar>
        <WuduLessonPlayer key={lesson.id} lesson={lesson} childId={me.id} />
      </WuduShell>
    );
  }
  return (
    <KidShell back>
      {lesson && me ? (
        isStoryLesson(lesson) ? (
          <StoryAdventure key={lesson.id} lesson={lesson} childId={me.id} />
        ) : (
          <LessonPlayer key={lesson.id} lesson={lesson} childId={me.id} />
        )
      ) : (
        <p className="p-10 text-center text-muted-foreground">{isLoading || l2 ? "Loading…" : "Lesson not found"}</p>
      )}
    </KidShell>
  );
}
