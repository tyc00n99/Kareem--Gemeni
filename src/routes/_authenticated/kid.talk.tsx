import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KidShell } from "@/components/KidShell";
import { Button } from "@/components/ui/button";
import { TALK_BOARD, type Tile } from "@/lib/talk-board";
import { speakNow, speakSequence } from "@/lib/speech";

export const Route = createFileRoute("/_authenticated/kid/talk")({
  head: () => ({ meta: [{ title: "Talk board — Kareem Learning Explorer" }, { name: "description", content: "Communicate with picture choices and tap-to-hear phrases." }, { property: "og:title", content: "Talk board — Kareem Learning Explorer" }, { property: "og:description", content: "Communicate with picture choices and tap-to-hear phrases." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: TalkPage,
});

function TalkPage() {
  const [cat, setCat] = useState(TALK_BOARD[0]!.id);
  const [strip, setStrip] = useState<Tile[]>([]);
  const category = TALK_BOARD.find((c) => c.id === cat)!;

  function tap(t: Tile) {
    speakNow(t.say ?? t.label);
    setStrip((s) => [...s, t].slice(-12));
  }

  return (
    <KidShell back>
      <div className="sticky top-0 z-10 flex items-center gap-2 rounded-3xl bg-card p-3 shadow-soft">
        <div className="flex min-h-14 flex-1 flex-wrap items-center gap-2">
          {strip.length === 0 && <span className="text-muted-foreground">Tap pictures to talk</span>}
          {strip.map((t, i) => (
            <span key={i} className="rounded-xl bg-secondary px-2 py-1 text-lg font-bold">
              {t.emoji} {t.label}
            </span>
          ))}
        </div>
        <Button size="lg" className="h-14 rounded-2xl" disabled={!strip.length} onClick={() => speakSequence(strip.map((t) => t.say ?? t.label))}>
          🔊 Say
        </Button>
        <Button size="lg" variant="kid" className="h-14 rounded-2xl" onClick={() => setStrip((s) => s.slice(0, -1))}>⬅️</Button>
        <Button size="lg" variant="kid" className="h-14 rounded-2xl" onClick={() => setStrip([])}>✖️</Button>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {TALK_BOARD.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`whitespace-nowrap rounded-full px-4 py-3 text-lg font-bold ${cat === c.id ? "bg-primary text-primary-foreground" : "bg-card shadow-soft"}`}
          >
            {c.emoji} {c.title}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {category.tiles.map((t) => (
          <button
            key={t.label}
            onClick={() => tap(t)}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl border-2 border-transparent bg-card p-2 shadow-soft active:border-primary"
          >
            {t.emoji ? <span className="text-5xl">{t.emoji}</span> : <span className="font-display text-5xl font-bold text-primary">{t.label}</span>}
            {t.emoji && <span className="text-center text-sm font-bold leading-tight">{t.label}</span>}
          </button>
        ))}
      </div>
    </KidShell>
  );
}
