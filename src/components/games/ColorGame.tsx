import { useMemo, useState } from "react";
import { speak } from "@/lib/speech";
import { Progress } from "@/components/ui/progress";
import { difficulty } from "@/lib/levels";

const COLORS = [
  { name: "Red", emoji: "🔴", thing: "🍎" },
  { name: "Blue", emoji: "🔵", thing: "💧" },
  { name: "Yellow", emoji: "🟡", thing: "🌙" },
  { name: "Green", emoji: "🟢", thing: "🌴" },
  { name: "Orange", emoji: "🟠", thing: "🥕" },
  { name: "Purple", emoji: "🟣", thing: "🍇" },
  { name: "Brown", emoji: "🟤", thing: "🐪" },
];

export function ColorGame({ onDone, calm, level = 1 }: { onDone: () => void; calm: boolean; level?: number }) {
  const rounds = useMemo(() => [...COLORS].sort(() => Math.random() - 0.5).slice(0, Math.min(COLORS.length, difficulty(level).rounds)), [level]);
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const target = rounds[r]!;
  const options = useMemo(
    () => [target, ...COLORS.filter((c) => c.name !== target.name).sort(() => Math.random() - 0.5).slice(0, difficulty(level).options - 1)].sort(() => Math.random() - 0.5),
    [target],
  );

  function pick(name: string) {
    if (name === target.name) {
      if (!calm) speak(`Yes! ${name}!`);
      setWrong([]);
      if (r + 1 < rounds.length) setR(r + 1); else onDone();
    } else {
      setWrong((w) => [...w, name]);
      if (!calm) speak("Try again");
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Color match 🎨</h1>
      <Progress value={(r / rounds.length) * 100} className="h-4" />
      <button onClick={() => speak(`What color is this?`)} className="block w-full rounded-3xl bg-card p-8 text-center shadow-soft">
        <p className="text-xl font-semibold text-muted-foreground">What color is this?</p>
        <p className="mt-3 text-[7rem] leading-none">{target.thing}</p>
      </button>
      <div className="grid grid-cols-3 gap-3">
        {options.map((o) => (
          <button
            key={o.name}
            disabled={wrong.includes(o.name)}
            onClick={() => pick(o.name)}
            className={`flex flex-col items-center gap-2 rounded-3xl border-4 bg-card p-4 text-lg font-bold shadow-soft ${wrong.length && o.name === target.name ? "border-success" : "border-transparent"} ${wrong.includes(o.name) ? "opacity-40" : ""}`}
          >
            <span className="text-6xl">{o.emoji}</span>
            {o.name}
          </button>
        ))}
      </div>
    </div>
  );
}
