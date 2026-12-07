import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGameSupport, useItemPrompt } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";
import { difficulty } from "@/lib/levels";

/** Listening: hear a word or instruction, then tap the matching picture. No reading or speaking needed. */
const WORDS = [
  { e: "🕌", w: "Masjid" }, { e: "📖", w: "Quran" }, { e: "🕋", w: "Kaaba" }, { e: "🌙", w: "Moon" }, { e: "🐪", w: "Camel" },
  { e: "🌴", w: "Palm tree" }, { e: "💧", w: "Water" }, { e: "🧺", w: "Prayer mat" }, { e: "📿", w: "Dhikr beads" }, { e: "🌅", w: "Fajr" },
  { e: "🌇", w: "Maghrib" }, { e: "🙇", w: "Ruku, bowing" }, { e: "🧎", w: "Sujood" }, { e: "🙌", w: "Allahu Akbar hands" }, { e: "🤲", w: "Dua hands" }, { e: "🍽️", w: "Bismillah before eating" },
];

export function ListenGame({ onDone, level = 1 }: { onDone: () => void; level?: number }) {
  const g = useGameSupport("listen");
  const d = difficulty(level);
  const rounds = useMemo(() => [...WORDS].sort(() => Math.random() - 0.5).slice(0, d.rounds), [d.rounds]);
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const target = rounds[r]!;
  const ip = useItemPrompt(target.w, g.waitSec);
  const options = useMemo(
    () => [target, ...WORDS.filter((x) => x.e !== target.e).sort(() => Math.random() - 0.5).slice(0, Math.min(5, d.options) - 1)].sort(() => Math.random() - 0.5),
    [target, d.options],
  );

  // Always speak in this game — it is the instruction. Volume follows the child's settings.
  useEffect(() => { g.say(`Find: ${target.w}`); }, [target, g]);

  function pick(e: string) {
    if (e === target.e) {
      g.record(`listen:${target.w}`, ip.prompt, ip.tries === 0, ip.tries + 1);
      g.say(`Yes! ${target.w}`);
      setWrong([]);
      if (r + 1 < rounds.length) setR(r + 1); else setTimeout(onDone, 700);
    } else {
      ip.miss();
      setWrong((w) => [...w, e]);
      g.say(`Listen again. ${target.w}`);
    }
  }

  return (
    <div className="space-y-5 rounded-[2rem] bg-world-grass/30 p-4 md:p-6">
      <Mascot say="Listen, then tap the picture 👂" size={72} />
      <Progress value={(r / rounds.length) * 100} className="h-4" />
      <Button size="xl" className="mx-auto flex h-28 w-28 rounded-full text-5xl" onClick={() => g.say(`Find: ${target.w}`)} aria-label="Play the word again">🔊</Button>
      {ip.hint && <p className="text-center text-xl font-bold">“{target.w}”</p>}
      <div className={`grid gap-3 ${options.length > 4 ? "grid-cols-3" : "grid-cols-2"}`}>
        {options.map((o) => (
          <button key={o.e} disabled={wrong.includes(o.e)} onClick={() => pick(o.e)} aria-label={o.w}
            className={`flex aspect-square items-center justify-center rounded-[2rem] border-4 bg-card text-7xl shadow-soft ${ip.hint && o.e === target.e ? "border-success ring-4 ring-success/30" : "border-transparent"} ${wrong.includes(o.e) ? "opacity-30" : ""}`}>
            {o.e}
          </button>
        ))}
      </div>
    </div>
  );
}
