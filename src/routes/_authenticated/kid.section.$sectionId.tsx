import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { KidShell } from "@/components/KidShell";
import { WuduShell } from "@/components/wudu/WuduShell";
import { WuduSectionView } from "@/components/wudu/WuduSectionView";
import { Progress } from "@/components/ui/progress";
import { findSection, lessonsFor } from "@/lib/content";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useChildSettings, useCustomLevels, useExtraLevels } from "@/hooks/use-kid";
import { bonusLessonsFor, customLevelToLesson } from "@/lib/extra-levels";
import { isMastered, summarizeSessions } from "@/lib/mastery";

export const Route = createFileRoute("/_authenticated/kid/section/$sectionId")({
  loader: ({ params }) => {
    const section = findSection(params.sectionId);
    if (!section) throw notFound();
    return { section };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.section.title ?? "Section"} — Kareem Learning Explorer` }, { name: "description", content: "Explore visual lessons in this Islamic learning section." }, { property: "og:title", content: `${loaderData?.section.title ?? "Section"} — Kareem Learning Explorer` }, { property: "og:description", content: "Explore visual lessons in this Islamic learning section." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: SectionPage,
});

const OFFSETS = [0, 40, 70, 40, 0, -40, -70, -40];

function SectionPage() {
  const { section } = Route.useLoaderData();
  const { data: me } = useMe();
  const { data: attempts } = useAttempts(me?.id);
  const { data: settings } = useChildSettings(me?.id);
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
  const doneCount = status.filter((s) => s.mastered).length;
  const current = status.findIndex((s) => !s.mastered);
  const units = Array.from({ length: Math.ceil(lessons.length / 5) }, (_, u) => lessons.slice(u * 5, u * 5 + 5));

  if (section.id === "wudu") {
    return (
      <WuduShell backTo="/kid">
        <WuduSectionView section={section} lessons={lessons} status={status} />
      </WuduShell>
    );
  }

  return (
    <KidShell back>
      <div className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-soft">
        <img src={section.image} alt="" width={816} height={816} className="size-20 rounded-2xl object-cover" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold md:text-3xl">{section.title}</h1>
          <p className="text-muted-foreground">{section.blurb}</p>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={(doneCount / lessons.length) * 100} className="h-3" />
            <span className="whitespace-nowrap text-sm font-bold">🏅 {doneCount}/{lessons.length}</span>
          </div>
        </div>
      </div>

      {section.id === "quran" && (
        <Link to="/kid/arabic" className="mt-6 flex items-center gap-4 rounded-3xl bg-primary p-5 text-primary-foreground shadow-soft">
          <span dir="rtl" lang="ar" className="text-5xl" style={{ fontFamily: "'Amiri', serif" }}>أ ب ت</span>
          <span className="flex-1"><span className="block text-xl font-bold">Arabic Path</span><span className="text-sm opacity-90">Learn all 28 letters, then read words from the Quran</span></span>
          <span className="text-3xl">▶</span>
        </Link>
      )}

      {units.map((unit, u) => (
        <section key={u} className="mt-8">
          <div className="rounded-2xl bg-primary px-5 py-3 text-primary-foreground shadow-soft">
            <p className="text-xs font-bold uppercase opacity-80">Unit {u + 1}</p>
            <p className="font-display text-lg font-bold">{unit[0]!.title} and more</p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-5">
            {unit.map((l, k) => {
              const idx = u * 5 + k;
              const st = status[idx]!;
              const isCurrent = idx === current;
              return (
                <div key={l.id} className="flex flex-col items-center" style={{ transform: `translateX(${OFFSETS[idx % OFFSETS.length]}px)` }}>
                  {isCurrent && <span className="mb-1 rounded-xl bg-accent px-3 py-1 text-sm font-bold text-accent-foreground shadow-soft">Start!</span>}
                  <Link
                    to="/kid/lesson/$lessonId"
                    params={{ lessonId: l.id }}
                    aria-label={l.title}
                    className={`flex size-20 items-center justify-center rounded-full border-b-[6px] text-4xl shadow-soft transition active:translate-y-1 active:border-b-2 ${
                      st.mastered ? "border-success/60 bg-success" : isCurrent ? "border-primary/60 bg-primary ring-4 ring-primary/30" : "border-border bg-card"
                    }`}
                  >
                    {st.mastered ? "🏅" : l.emoji}
                  </Link>
                  <span className="mt-1 max-w-36 text-center text-sm font-semibold">{l.title}</span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </KidShell>
  );
}
