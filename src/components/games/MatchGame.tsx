import { useMemo, useRef, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { useGameSupport, useItemPrompt } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";
import { difficulty } from "@/lib/levels";

/** Matching: drag (or tap, then tap) each thing onto the thing it goes with. */
const PAIRS = [
  { a: "💧", b: "🙌", say: "Water goes with washing hands for wudu" },
  { a: "🕋", b: "🧭", say: "The Kaaba goes with the qiblah direction" },
  { a: "📖", b: "🧼", say: "We are clean when we hold the Quran" },
  { a: "🌙", b: "🌴", say: "Ramadan moon goes with dates to break the fast" },
  { a: "🕌", b: "👟", say: "Shoes go on the rack at the masjid" },
  { a: "🧎", b: "🧺", say: "Praying goes with a prayer mat" },
  { a: "🍽️", b: "🗣️", say: "Before eating we say Bismillah" },
  { a: "🛏️", b: "🤲", say: "Before sleep we make dua" },
];

export function MatchGame({ onDone, level = 1 }: { onDone: () => void; level?: number }) {
  const g = useGameSupport("match");
  const count = Math.min(PAIRS.length, difficulty(level).options + 1);
  const pairs = useMemo(() => [...PAIRS].sort(() => Math.random() - 0.5).slice(0, count), [count]);
  const targets = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs]);
  const [done, setDone] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ a: string; x: number; y: number } | null>(null);
  const [msg, setMsg] = useState("Drag each picture to the one it goes with.");
  const current = pairs.find((p) => !done.includes(p.a));
  const ip = useItemPrompt(current?.a ?? "", g.waitSec);
  const startPt = useRef({ x: 0, y: 0 });

  function tryMatch(a: string, b: string) {
    const pair = pairs.find((p) => p.a === a)!;
    if (pair.b === b) {
      g.record(`match:${a}`, a === current?.a ? ip.prompt : "independent", ip.tries === 0, ip.tries + 1);
      const nd = [...done, a];
      setDone(nd);
      setMsg(`Yes! ${pair.say}.`);
      g.say(pair.say);
      setPicked(null);
      if (nd.length === pairs.length) setTimeout(onDone, 1200);
    } else {
      ip.miss();
      setMsg("Not that one. Try the glowing one 💚");
      g.say("Let's try again");
    }
  }

  return (
    <div className="space-y-4 rounded-[2rem] bg-world-teal/40 p-4 md:p-6">
      <Mascot say={msg} size={72} />
      <Progress value={(done.length / pairs.length) * 100} className="h-4" />
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-3">
          {pairs.map((p) => {
            const gone = done.includes(p.a);
            return (
              <button
                key={p.a}
                disabled={gone}
                onClick={() => setPicked(picked === p.a ? null : p.a)}
                onPointerDown={(e) => { startPt.current = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); setDrag({ a: p.a, x: e.clientX, y: e.clientY }); }}
                onPointerMove={(e) => drag?.a === p.a && setDrag({ a: p.a, x: e.clientX, y: e.clientY })}
                onPointerUp={(e) => {
                  const moved = Math.hypot(e.clientX - startPt.current.x, e.clientY - startPt.current.y) > 12;
                  setDrag(null);
                  if (!moved) return;
                  const el = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n as HTMLElement).dataset?.["target"]);
                  if (el) tryMatch(p.a, (el as HTMLElement).dataset["target"]!);
                }}
                className={`flex h-24 w-full touch-none items-center justify-center rounded-3xl bg-card text-6xl shadow-soft transition ${gone ? "opacity-30" : ""} ${picked === p.a ? "ring-4 ring-primary" : ""} ${ip.hint && current?.a === p.a && !gone ? "animate-wiggle ring-4 ring-success/50" : ""}`}
              >
                {p.a}
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          {targets.map((p) => {
            const matched = done.includes(p.a);
            const glow = ip.hint && current?.b === p.b;
            return (
              <button
                key={p.b}
                data-target={p.b}
                onClick={() => picked && tryMatch(picked, p.b)}
                className={`flex h-24 w-full items-center justify-center rounded-3xl border-4 border-dashed text-6xl ${matched ? "border-success bg-success/30" : glow ? "border-success bg-card" : "border-primary/30 bg-card/70"}`}
              >
                {matched ? <span>{p.a}{p.b}</span> : p.b}
              </button>
            );
          })}
        </div>
      </div>
      {drag && (
        <div className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 text-6xl drop-shadow-xl" style={{ left: drag.x, top: drag.y }}>{drag.a}</div>
      )}
    </div>
  );
}
