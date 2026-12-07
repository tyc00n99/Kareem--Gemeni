import { createFileRoute, Link } from "@tanstack/react-router";
import { KidShell } from "@/components/KidShell";
import { Progress } from "@/components/ui/progress";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useLearningProfile } from "@/hooks/use-kid";
import { achievements, levelStates, readConfig, STAGES } from "@/lib/arabic";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/kid/arabic/")({
  head: () => ({ meta: [{ title: "Arabic Path — Kareem Learning Explorer" }, { name: "description", content: "From the 28 Arabic letters to reading words from the Quran." }, { property: "og:title", content: "Arabic Path — Kareem Learning Explorer" }, { property: "og:description", content: "Explore accessible Islamic learning with Kareem Learning Explorer." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ArabicMap,
});

const OFFSETS = [0, 36, 60, 36, 0, -36, -60, -36];

function ArabicMap() {
  const { data: me } = useMe();
  const { data: attempts } = useAttempts(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const cfg = readConfig((profile as { arabic_config?: unknown } | null)?.arabic_config);
  const states = levelStates(attempts ?? [], cfg);
  const current = states.find((s) => s.status === "open");
  const mastered = states.filter((s) => s.status === "mastered").length;
  const ach = achievements(states);
  const reviews = states.filter((s) => s.review);

  return (
    <KidShell back>
      <div className="space-y-4 rounded-[2rem] bg-card p-5 shadow-soft">
        <div className="flex items-center gap-4">
          <span dir="rtl" lang="ar" className="text-6xl text-primary" style={{ fontFamily: "'Amiri', serif" }}>أ ب</span>
          <div className="flex-1">
            <h1 className="text-2xl font-bold md:text-3xl">Arabic Path</h1>
            <p className="text-muted-foreground">From the 28 letters to words in the Quran</p>
          </div>
        </div>
        <Progress value={(mastered / states.length) * 100} className="h-4" />
        <p className="text-sm font-semibold text-muted-foreground">{mastered} of {states.length} levels mastered · {ach.letters} of 28 letters learned</p>
        {current && (
          <Link to="/kid/arabic/$levelId" params={{ levelId: current.level.id }} className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground shadow-soft">
            <span className="text-3xl">▶</span>
            <span className="flex-1"><span className="block text-xs font-bold uppercase">You are here</span><span className="text-lg font-bold">{current.level.title}</span></span>
            <span className="text-sm">{current.doneActivities}/{current.total} games</span>
          </Link>
        )}
        {ach.badges.length > 0 && (
          <div className="flex flex-wrap gap-2">{ach.badges.map((b) => <span key={b.title} className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">{b.emoji} {b.title}</span>)}</div>
        )}
        {reviews.length > 0 && (
          <div className="rounded-2xl bg-accent/40 p-3 text-sm">
            <span className="font-bold">🔁 Time to review: </span>
            {reviews.slice(0, 4).map((r, i) => (
              <Link key={r.level.id} to="/kid/arabic/$levelId" params={{ levelId: r.level.id }} className="font-semibold text-primary underline">{i ? ", " : ""}{r.level.title}</Link>
            ))}
          </div>
        )}
      </div>

      {STAGES.map((stage) => {
        const list = states.filter((s) => s.level.stage === stage.id);
        return (
          <section key={stage.id} className={cn("mt-6 rounded-[2rem] p-5", stage.theme)}>
            <h2 className="text-xl font-bold">{stage.title}</h2>
            <p className="mb-4 text-sm text-muted-foreground">{stage.blurb}</p>
            <div className="flex flex-col items-center gap-4">
              {list.map((s, i) => {
                const node = (
                  <span className={cn("flex size-20 flex-col items-center justify-center rounded-full border-4 text-center shadow-soft",
                    s.status === "mastered" ? "border-success bg-success text-success-foreground" : s.status === "open" ? "border-primary bg-card" : "border-muted bg-muted text-muted-foreground",
                    s === current && "ring-8 ring-primary/30")}>
                    {s.status === "locked" ? <span className="text-2xl">🔒</span> : s.status === "mastered" ? <span className="text-2xl">🏅</span> : <span className="text-sm font-bold">{s.doneActivities}/{s.total}</span>}
                  </span>
                );
                return (
                  <div key={s.level.id} style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }} className="flex flex-col items-center">
                    {s.status === "locked" ? <div aria-label={`${s.level.title} (locked)`}>{node}</div> : (
                      <Link to="/kid/arabic/$levelId" params={{ levelId: s.level.id }} aria-label={s.level.title}>{node}</Link>
                    )}
                    <span className="mt-1 max-w-40 rounded-full bg-card px-2 py-0.5 text-center text-xs font-bold shadow-soft">{s.level.title}{s.review ? " 🔁" : ""}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </KidShell>
  );
}
