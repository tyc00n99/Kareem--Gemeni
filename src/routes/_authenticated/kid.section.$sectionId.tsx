import { createFileRoute, notFound } from "@tanstack/react-router";
import { CalmShell } from "@/components/calm/CalmShell";
import { CalmSectionView } from "@/components/calm/CalmSectionView";
import { findSection, lessonsFor } from "@/lib/content";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useChildSettings, useCustomLevels, useExtraLevels, useLearningProfile } from "@/hooks/use-kid";
import { deriveExperience } from "@/lib/experience";
import { bonusLessonsFor, customLevelToLesson } from "@/lib/extra-levels";
import { isMastered, summarizeSessions } from "@/lib/mastery";

export const Route = createFileRoute("/_authenticated/kid/section/$sectionId")({
  loader: ({ params }) => {
    const section = findSection(params.sectionId);
    if (!section) throw notFound();
    return { section };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.section.title ?? "Section"} — Kareem Learning Explorer` },
      { name: "description", content: "Explore visual lessons in this Islamic learning section." },
      { property: "og:title", content: `${loaderData?.section.title ?? "Section"} — Kareem Learning Explorer` },
      { property: "og:description", content: "Explore visual lessons in this Islamic learning section." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SectionPage,
});

function SectionPage() {
  const { section } = Route.useLoaderData();
  const { data: me } = useMe();
  const { data: attempts } = useAttempts(me?.id);
  const { data: settings } = useChildSettings(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const { data: extra } = useExtraLevels(me?.id);
  const { data: own } = useCustomLevels(me?.id);
  const lessons = [
    ...lessonsFor(section.id),
    ...(extra?.sections.includes(section.id) ? bonusLessonsFor(section.id) : []),
    ...(own ?? []).filter((r) => r.program === section.id).map(customLevelToLesson),
  ];
  const status = lessons.map((l) => {
    const s = summarizeSessions((attempts ?? []).filter((a) => a.lesson_id === l.id));
    return { mastered: isMastered(s, settings?.mastery_pct ?? 80, settings?.mastery_sessions ?? 3), tried: s.length > 0 };
  });

  const exp = deriveExperience(settings, profile);

  return (
    <CalmShell backTo="/kid">
      <CalmSectionView section={section} lessons={lessons} status={status} reducedMotion={exp.reduced} />
    </CalmShell>
  );
}
