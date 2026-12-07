import { useMemo, useState } from "react";
import { speak } from "@/lib/speech";
import { difficulty } from "@/lib/levels";

const PAIRS = [["🕌", "Masjid"], ["📖", "Quran"], ["🌙", "Moon"], ["🐪", "Camel"], ["🌴", "Palm tree"], ["🕋", "Kaaba"], ["📿", "Prayer beads"], ["🧕", "Hijab"], ["🍇", "Grapes"], ["🌟", "Star"]] as const;

export function MemoryGame({ onDone, calm, level = 1 }: { onDone: () => void; calm: boolean; level?: number }) {
  const pairs = PAIRS.slice(0, difficulty(level).pairs);
  const cards = useMemo(
    () => pairs.flatMap(([e, n], i) => [{ k: i, e, n, id: i * 2 }, { k: i, e, n, id: i * 2 + 1 }]).sort(() => Math.random() - 0.5),
    [],
  );
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);

  function flip(idx: number) {
    const card = cards[idx]!;
    if (open.length === 2 || open.includes(idx) || found.includes(card.k)) return;
    if (!calm) speak(card.n);
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((i) => cards[i]!);
      if (a!.k === b!.k) {
        const f = [...found, a!.k];
        setFound(f);
        setOpen([]);
        if (f.length === pairs.length) setTimeout(onDone, 500);
      } else {
        setTimeout(() => setOpen([]), 900);
      }
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Memory match 🃏</h1>
      <p className="text-muted-foreground">Find the two pictures that are the same.</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c, i) => {
          const shown = open.includes(i) || found.includes(c.k);
          return (
            <button key={c.id} onClick={() => flip(i)} className={`flex aspect-square items-center justify-center rounded-3xl text-6xl shadow-soft ${shown ? "bg-card" : "bg-sky"} ${found.includes(c.k) ? "opacity-60" : ""}`}>
              {shown ? c.e : "❔"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
