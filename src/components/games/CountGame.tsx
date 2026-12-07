import { useMemo, useState } from "react";
import { speak } from "@/lib/speech";
import { Progress } from "@/components/ui/progress";
import { difficulty } from "@/lib/levels";

const THINGS = ["🌴", "⭐", "🐪", "🍎", "🌙", "🕌"];

export function CountGame({ onDone, calm, level = 1 }: { onDone: () => void; calm: boolean; level?: number }) {
  const d = difficulty(level);
  const rounds = useMemo(() => Array.from({ length: d.rounds }, () => ({ n: 1 + Math.floor(Math.random() * d.countMax), e: THINGS[Math.floor(Math.random() * THINGS.length)]! })), []);
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const round = rounds[r]!;
  const options = useMemo(() => {
    const s = new Set([round.n]);
    while (s.size < 3) s.add(1 + Math.floor(Math.random() * (d.countMax + 1)));
    return [...s].sort(() => Math.random() - 0.5);
  }, [round]);

  function pick(n: number) {
    if (n === round.n) {
      if (!calm) speak(`${n}! Great counting!`);
      setWrong([]);
      if (r + 1 < rounds.length) setR(r + 1); else onDone();
    } else setWrong((w) => [...w, n]);
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Let's count 🔢</h1>
      <Progress value={(r / rounds.length) * 100} className="h-4" />
      <div className="flex min-h-48 flex-wrap items-center justify-center gap-3 rounded-3xl bg-card p-6 shadow-soft">
        {Array.from({ length: round.n }).map((_, i) => (
          <button key={i} onClick={() => !calm && speak(String(i + 1))} className="text-6xl">{round.e}</button>
        ))}
      </div>
      <p className="text-center text-lg text-muted-foreground">How many? Tap each one to count.</p>
      <div className="grid grid-cols-3 gap-3">
        {options.map((n) => (
          <button
            key={n}
            disabled={wrong.includes(n)}
            onClick={() => pick(n)}
            className={`rounded-3xl border-4 bg-card p-6 font-display text-5xl font-bold shadow-soft ${wrong.length && n === round.n ? "border-success" : "border-transparent"} ${wrong.includes(n) ? "opacity-40" : ""}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
