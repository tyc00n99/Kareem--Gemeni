import { deriveExperience } from "@/lib/experience";
import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { KidShell } from "@/components/KidShell";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mascot";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useChildSettings, useLearningProfile } from "@/hooks/use-kid";
import { ArabicActivity, makeRecorder, type Env } from "@/components/arabic/ArabicActivity";
import { ACTIVITY_INFO, findLevel, LEVELS, levelLessonId, levelStates, readConfig, type ActivityKind } from "@/lib/arabic";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/kid/arabic/$levelId")({
  loader: ({ params }) => {
    const level = findLevel(params.levelId);
    if (!level) throw notFound();
    return { levelId: level.id };
  },
  head: () => ({ meta: [{ title: "Arabic level — Kareem Learning Explorer" }, { name: "description", content: "Practice Arabic letters and Quranic reading step by step." }, { property: "og:title", content: "Arabic level — Kareem Learning Explorer" }, { property: "og:description", content: "Practice Arabic letters and Quranic reading step by step." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: LevelPage,
});

function LevelPage() {
  const { levelId } = Route.useLoaderData();
  const level = findLevel(levelId)!;
  const { data: me } = useMe();
  const { data: attempts } = useAttempts(me?.id);
  const { data: settings } = useChildSettings(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const qc = useQueryClient();
  const cfg = readConfig((profile as { arabic_config?: unknown } | null)?.arabic_config);
  const state = levelStates(attempts ?? [], cfg).find((s) => s.level.id === levelId)!;
  const [sessionId] = useState(() => crypto.randomUUID());
  const [active, setActive] = useState<ActivityKind | null>(null);
  const [result, setResult] = useState<{ pct: number; passed: boolean } | null>(null);
  const [doneNow, setDoneNow] = useState<ActivityKind[]>([]);

  const env: Env = useMemo(() => ({
    cfg,
    quiet: !deriveExperience(settings, profile).autoSpeech,
    reduced: deriveExperience(settings, profile).reduced,
    record: me ? makeRecorder(me.id, levelId, sessionId) : () => {},
  }), [cfg.passPct, cfg.checkTrials, cfg.choices, cfg.hintsCount, cfg.bigLetters, settings, profile, me?.id, levelId, sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  const tried = new Set((attempts ?? []).filter((a) => a.lesson_id === levelLessonId(levelId)).map((a) => a.step_key?.split(":")[1]));
  const next = LEVELS[LEVELS.findIndex((l) => l.id === levelId) + 1];

  if (state.status === "locked") {
    return (
      <KidShell back>
        <div className="space-y-4 rounded-[2rem] bg-card p-6 text-center shadow-soft">
          <p className="text-6xl">🔒</p>
          <h1 className="text-2xl font-bold">{level.title}</h1>
          <p className="text-muted-foreground">Finish the level before this one to open it.</p>
          <Button asChild variant="kid" size="xl"><Link to="/kid/arabic">Back to the map</Link></Button>
        </div>
      </KidShell>
    );
  }

  return (
    <KidShell back>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Button asChild variant="outline" className="rounded-full"><Link to="/kid/arabic">🗺️ Map</Link></Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold md:text-3xl">{level.title}</h1>
          <p className="text-sm text-muted-foreground">🎯 {level.objective}</p>
        </div>
        {state.status === "mastered" && <span className="rounded-full bg-success px-3 py-1 text-sm font-bold text-success-foreground">🏅 Mastered</span>}
      </div>

      {result ? (
        <div className="space-y-4 rounded-[2rem] bg-card p-6 text-center shadow-soft">
          <Mascot mood="cheer" say={result.passed ? `MashaAllah! You scored ${result.pct}%. Level mastered!` : `You scored ${result.pct}%. Great effort! Let's practice a bit more and try again later.`} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="xl" variant="kid" onClick={() => setResult(null)}>🔁 Practice more</Button>
            {result.passed && next ? (
              <Button asChild size="xl"><Link to="/kid/arabic/$levelId" params={{ levelId: next.id }}>Next level ▶</Link></Button>
            ) : (
              <Button asChild size="xl" variant="outline"><Link to="/kid/arabic">🗺️ Back to map</Link></Button>
            )}
          </div>
        </div>
      ) : active ? (
        <div className="space-y-4">
          <ArabicActivity key={active} kind={active} level={level} env={env}
            onFinish={(s) => {
              setDoneNow((d) => [...d, active]);
              setActive(null);
              setTimeout(() => qc.invalidateQueries({ queryKey: ["attempts", me?.id] }), 400);
              if (s) setResult(s);
            }} />
          <Button variant="outline" className="rounded-full" onClick={() => setActive(null)}>⏸ Stop and go back</Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {level.activities.map((k, i) => {
            const done = tried.has(k) || doneNow.includes(k);
            const info = ACTIVITY_INFO[k];
            return (
              <button key={k} type="button" onClick={() => setActive(k)}
                className={cn("flex items-center gap-4 rounded-3xl border-4 bg-card p-4 text-left shadow-soft transition-all active:scale-95",
                  k === "check" ? "border-primary" : done ? "border-success" : "border-transparent")}>
                <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-3xl">{info.emoji}</span>
                <span className="flex-1">
                  <span className="block text-xs font-bold text-muted-foreground">{k === "check" ? "Show what you know" : `Game ${i + 1}`}</span>
                  <span className="text-lg font-bold">{info.title}</span>
                </span>
                {done && <span className="text-2xl">✅</span>}
              </button>
            );
          })}
        </div>
      )}
    </KidShell>
  );
}
