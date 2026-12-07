import { useMemo, useState } from "react";
import { useGameSupport, useItemPrompt } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";
import { difficulty } from "@/lib/levels";

/** Sorting: put each object in the right group. Different contexts each level (generalization). */
const SETS: { title: string; bins: { id: string; label: string; emoji: string }[]; items: [string, string, string][] }[] = [
  { title: "Masjid or home?", bins: [{ id: "masjid", label: "Masjid", emoji: "🕌" }, { id: "home", label: "Home", emoji: "🏠" }],
    items: [["🧺", "masjid", "Prayer rows"], ["👟", "masjid", "Shoe rack"], ["🔊", "masjid", "Adhan speaker"], ["📚", "masjid", "Quran shelf"], ["🛏️", "home", "Bed"], ["🍳", "home", "Kitchen pan"], ["🛁", "home", "Bathtub"], ["🧸", "home", "Toys"]] },
  { title: "Used in wudu or not?", bins: [{ id: "yes", label: "Wudu", emoji: "💧" }, { id: "no", label: "Not wudu", emoji: "🚫" }],
    items: [["🙌", "yes", "Hands"], ["😊", "yes", "Face"], ["🦶", "yes", "Feet"], ["💪", "yes", "Arms"], ["🎒", "no", "Backpack"], ["⚽", "no", "Ball"], ["📱", "no", "Tablet"], ["🍪", "no", "Cookie"]] },
  { title: "Day or night?", bins: [{ id: "day", label: "Day", emoji: "☀️" }, { id: "night", label: "Night", emoji: "🌙" }],
    items: [["🌅", "day", "Fajr sunrise"], ["🏫", "day", "School"], ["🌤️", "day", "Asr"], ["🧃", "day", "Lunch"], ["⭐", "night", "Stars"], ["😴", "night", "Sleep"], ["🌌", "night", "Isha sky"], ["🦉", "night", "Owl"]] },
  { title: "Kind or unkind?", bins: [{ id: "kind", label: "Kind", emoji: "💛" }, { id: "unkind", label: "Unkind", emoji: "💔" }],
    items: [["🤝", "kind", "Sharing"], ["👋", "kind", "Saying salam"], ["🎁", "kind", "Giving a gift"], ["🧹", "kind", "Helping clean"], ["😡", "unkind", "Yelling"], ["👊", "unkind", "Hitting"], ["🗑️", "unkind", "Littering"], ["🙉", "unkind", "Not listening"]] },
];

export function SortGame({ onDone, level = 1 }: { onDone: () => void; level?: number }) {
  const g = useGameSupport("sort");
  const set = SETS[(level - 1) % SETS.length]!;
  const n = Math.min(set.items.length, difficulty(level).rounds);
  const items = useMemo(() => [...set.items].sort(() => Math.random() - 0.5).slice(0, n), [set, n]);
  const [i, setI] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string[]>>({});
  const [msg, setMsg] = useState(`${set.title} Tap the right box.`);
  const [shake, setShake] = useState(false);
  const item = items[i];
  const ip = useItemPrompt(item?.[0] ?? "", g.waitSec);

  function drop(bin: string) {
    if (!item) return;
    if (bin === item[1]) {
      g.record(`sort:${item[2]}`, ip.prompt, ip.tries === 0, ip.tries + 1);
      setPlaced((p) => ({ ...p, [bin]: [...(p[bin] ?? []), item[0]] }));
      const label = set.bins.find((b) => b.id === bin)!.label;
      setMsg(`Yes! ${item[2]} goes in ${label}.`);
      g.say(`${item[2]}. ${label}.`);
      if (i + 1 < items.length) setI(i + 1); else setTimeout(onDone, 1000);
    } else {
      ip.miss();
      setShake(true); setTimeout(() => setShake(false), 500);
      setMsg("Hmm, try the other box 💚");
    }
  }

  return (
    <div className="space-y-5 rounded-[2rem] bg-world-sun/40 p-4 md:p-6">
      <Mascot say={msg} size={72} />
      <h2 className="text-center font-display text-2xl font-bold">{set.title}</h2>
      {item && (
        <div className={`mx-auto flex size-40 flex-col items-center justify-center rounded-full bg-card shadow-soft ${shake ? "animate-wiggle" : "animate-pop"}`} key={i}>
          <span className="text-7xl">{item[0]}</span>
          <span className="font-bold">{item[2]}</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {set.bins.map((b) => {
          const glow = ip.hint && item?.[1] === b.id;
          return (
            <button key={b.id} onClick={() => drop(b.id)}
              className={`min-h-48 rounded-[2rem] border-4 bg-card/80 p-4 shadow-soft transition ${glow ? "border-success ring-4 ring-success/30" : "border-transparent"}`}>
              <div className="text-6xl">{b.emoji}</div>
              <div className="font-display text-2xl font-bold">{b.label}</div>
              <div className="mt-2 flex flex-wrap justify-center gap-1 text-3xl">{(placed[b.id] ?? []).map((e, k) => <span key={k} className="animate-pop">{e}</span>)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
