import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { KidShell } from "@/components/KidShell";
import { TokenBoard } from "@/components/TokenBoard";
import { SignOutButton } from "@/components/SignOutButton";
import { useMe } from "@/hooks/use-me";
import { useAssignments, useAttempts, useChildSettings, useCustomLessons, useLearningProfile } from "@/hooks/use-kid";
import { TASKS } from "@/lib/task-library";
import { LESSONS, SECTIONS, GAMES_IMAGE, findLesson } from "@/lib/content";
import { isMastered, summarizeSessions } from "@/lib/mastery";
import { Mascot } from "@/components/Mascot";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import { WuduKidLessonRow } from "@/components/wudu/WuduTopicCard";
import { resolveWuduLessonThumb } from "@/components/wudu/wudu-art";
import worldMap from "@/assets/world-map.jpg";

/** Where each learning world sits on the map (percent of map width/height). */
const PINS: Record<string, [number, number]> = {
  "why-pray": [38, 30], wudu: [62, 58], prayer: [30, 50], duas: [14, 70], quran: [50, 80],
  stories: [84, 40], seerah: [82, 72], manners: [16, 32],
};

export const Route = createFileRoute("/_authenticated/kid/")({
  head: () => ({ meta: [{ title: "My Day — Kareem Learning Explorer" }, { name: "description", content: "Your daily Islamic learning path, lessons and activities." }, { property: "og:title", content: "My Day — Kareem Learning Explorer" }, { property: "og:description", content: "Your daily Islamic learning path, lessons and activities." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: KidHome,
});

function KidHome() {
  const { data: me } = useMe();
  const { data: settings } = useChildSettings(me?.id);
  const { data: attempts } = useAttempts(me?.id);
  const { data: custom } = useCustomLessons();
  const { data: assigned } = useAssignments(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const simple = profile?.simplified_layout ?? false;
  const pathway = useMemo(() => (profile?.pathway ?? ["wudu-steps", "prayer-steps"]).flatMap((id) => { const l = findLesson(id); return l ? [l] : []; }), [profile?.pathway]);
  const tasks = useMemo(() => [...new Set((assigned ?? []).map((a) => a.task_id))].flatMap((id) => TASKS.filter((t) => t.id === id)), [assigned]);

  const nextLessons = useMemo(() => {
    const all = [...new Map([...pathway, ...tasks, ...(custom ?? []), ...LESSONS].map((l) => [l.id, l])).values()];
    return all
      .filter((l) => {
        const s = summarizeSessions((attempts ?? []).filter((a) => a.lesson_id === l.id));
        return !isMastered(s, settings?.mastery_pct ?? 80, settings?.mastery_sessions ?? 3);
      })
      .slice(0, simple ? 2 : 3);
  }, [attempts, custom, settings, tasks, pathway]);

  const first = nextLessons[0];
  // Lessons already shown in "First / After that" aren't listed again below.
  const shown = new Set(nextLessons.map((l) => l.id));
  const moreTasks = tasks.filter((l) => !shown.has(l.id));
  const moreCustom = (custom ?? []).filter((l) => !shown.has(l.id));

  return (
    <KidShell>
      <section className="relative overflow-hidden rounded-[2rem] bg-world-sun/60 p-5 shadow-soft">
        <Mascot say={`Assalamu alaykum${me?.profile?.display_name ? `, ${me.profile.display_name}` : ""}! Ready for an adventure?`} size={90} />
        <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-card px-3 py-1 shadow-soft">⭐ {settings?.tokens ?? 0} stars</span>
          <span className="rounded-full bg-card px-3 py-1 shadow-soft">🏅 {new Set((attempts ?? []).map((a) => a.lesson_id)).size} lessons tried</span>
        </div>
      </section>

      {first && (
        <section className="mt-5">
          <h2 className="text-xl font-bold">First, then</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link
              to="/kid/lesson/$lessonId"
              params={{ lessonId: first.id }}
              className={
                first.section === "wudu"
                  ? "wudu-theme wudu-card wudu-focus flex flex-col items-center p-5 text-center transition"
                  : "flex flex-col items-center rounded-[2rem] border-b-8 border-primary/20 bg-card p-5 text-center shadow-soft transition active:translate-y-1"
              }
            >
              <span className="text-sm font-bold uppercase text-muted-foreground">First</span>
              {first.section === "wudu" ? (
                <div className="wudu-art-frame mt-2 size-24 overflow-hidden p-1">
                  <WuduIllustration
                    src={resolveWuduLessonThumb(first).src}
                    alt={resolveWuduLessonThumb(first).alt}
                    fallbackEmoji={first.emoji}
                    eager
                    className="size-full rounded-xl object-cover"
                    emojiClassName="flex size-full items-center justify-center text-5xl"
                  />
                </div>
              ) : (
                <span className="text-6xl">{first.emoji}</span>
              )}
              <span className="mt-2 text-lg font-bold">{first.title}</span>
            </Link>
            <div className="flex flex-col items-center rounded-3xl bg-accent p-5 text-center shadow-soft">
              <span className="text-sm font-bold uppercase text-accent-foreground">Then</span>
              <span className="text-6xl">⭐</span>
              <span className="mt-2 text-lg font-bold">A star!</span>
            </div>
          </div>
        </section>
      )}

      {nextLessons.length > 1 && (
        // "First" is already shown above, so this list continues with what comes after it.
        <section className="mt-6">
          <h2 className="text-xl font-bold">After that</h2>
          <ol className="mt-3 space-y-2">
            {nextLessons.slice(1).map((l, idx) => (
              <li key={l.id}>
                {l.section === "wudu" ? (
                  <WuduKidLessonRow lesson={l} stepNumber={idx + 2} />
                ) : (
                  <Link to="/kid/lesson/$lessonId" params={{ lessonId: l.id }} className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-soft">
                    <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-bold">{idx + 2}</span>
                    <span className="text-3xl">{l.emoji}</span>
                    <span className="text-lg font-semibold">{l.title}</span>
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {settings && profile?.token_board !== false && (
        <section className="mt-6">
          <TokenBoard tokens={settings.tokens} goal={settings.token_goal} reward={settings.reward_name} />
        </section>
      )}

      {!simple && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold">🗺️ Learning worlds</h2>
          <div className="relative mt-3 aspect-[4/5] overflow-hidden rounded-[2rem] shadow-soft sm:aspect-[3/2]">
            <img src={worldMap} alt="" width={1536} height={1024} className="absolute inset-0 size-full object-cover" />
            {SECTIONS.map((s) => {
              const [x, y] = PINS[s.id] ?? [50, 50];
              return (
                <Link key={s.id} to="/kid/section/$sectionId" params={{ sectionId: s.id }}
                  className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${x}%`, top: `${y}%` }}>
                  <img src={s.image} alt="" loading="lazy" width={816} height={816}
                    className="size-16 rounded-full border-4 border-card object-cover shadow-lg transition group-hover:scale-110 group-active:scale-95 sm:size-20" />
                  <span className="mt-1 whitespace-nowrap rounded-full bg-card px-2 py-0.5 text-xs font-bold shadow-soft sm:text-sm">{s.title}</span>
                </Link>
              );
            })}
            <Link to="/kid/games" className="group absolute bottom-3 right-3 flex flex-col items-center">
              <img src={GAMES_IMAGE} alt="" loading="lazy" width={816} height={816} className="size-20 rounded-3xl border-4 border-card object-cover shadow-lg transition group-hover:scale-110 sm:size-24" />
              <span className="mt-1 rounded-full bg-primary px-3 py-0.5 text-sm font-bold text-primary-foreground shadow-soft">🎮 Game Land</span>
            </Link>
          </div>
        </section>
      )}
      {simple && (
        <Link to="/kid/games" className="mt-6 block rounded-[2rem] bg-world-coral/40 p-5 text-center font-display text-2xl font-bold shadow-soft">🎮 Game Land</Link>
      )}

      {!!moreTasks.length && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">My tasks ✅</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {moreTasks.map((l) =>
              l.section === "wudu" ? (
                <WuduKidLessonRow key={l.id} lesson={l} />
              ) : (
                <Link key={l.id} to="/kid/lesson/$lessonId" params={{ lessonId: l.id }} className="flex items-center gap-4 rounded-2xl border-b-4 border-primary/30 bg-card p-4 shadow-soft">
                  <span className="text-3xl">{l.emoji}</span>
                  <span className="text-lg font-semibold">{l.title}</span>
                </Link>
              ),
            )}
          </div>
        </section>
      )}

      {!!moreCustom.length && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">From my teacher</h2>
          <div className="mt-3 grid gap-2">
            {moreCustom.map((l) =>
              l.section === "wudu" ? (
                <WuduKidLessonRow key={l.id} lesson={l} />
              ) : (
                <Link key={l.id} to="/kid/lesson/$lessonId" params={{ lessonId: l.id }} className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-soft">
                  <span className="text-3xl">{l.emoji}</span>
                  <span className="text-lg font-semibold">{l.title}</span>
                </Link>
              ),
            )}
          </div>
        </section>
      )}

      <div className="mt-10 flex justify-center">
        <SignOutButton label="Bye bye 👋" />
      </div>
    </KidShell>
  );
}
