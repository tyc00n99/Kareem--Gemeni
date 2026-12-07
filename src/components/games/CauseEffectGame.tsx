import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useGameSupport } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";

/**
 * Cause and effect: tap things in a little masjid scene and see what happens.
 * No wrong answers — the goal is exploring and noticing "when I do this, that happens".
 */
const THINGS = [
  { id: "tap", before: "🚰", after: "💦", label: "Tap", effect: "Water comes out! Now I can make wudu.", say: "Splash! Water for wudu." },
  { id: "lantern", before: "🏮", after: "✨", label: "Lantern", effect: "The lantern lights up the masjid.", say: "The lantern is glowing." },
  { id: "speaker", before: "🔈", after: "🔊", label: "Speaker", effect: "The adhan: Allahu Akbar! Time to pray.", say: "Allahu Akbar, Allahu Akbar." },
  { id: "door", before: "🚪", after: "🕌", label: "Door", effect: "The door opens. Right foot first!", say: "Bismillah. Right foot in." },
  { id: "seed", before: "🌱", after: "🌴", label: "Seed", effect: "Water the seed and Allah makes a palm tree grow.", say: "SubhanAllah, a palm tree!" },
  { id: "box", before: "📦", after: "🪙", label: "Sadaqah box", effect: "I put in a coin. I helped someone!", say: "Sadaqah helps people." },
  { id: "cloud", before: "☁️", after: "🌧️", label: "Cloud", effect: "Rain! We say Allahumma sayyiban nafi'a.", say: "Rain is a gift from Allah." },
  { id: "book", before: "📕", after: "📖", label: "Quran", effect: "The Quran opens. A'udhu billah, Bismillah.", say: "Bismillah ir-Rahman ir-Raheem." },
];

export function CauseEffectGame({ onDone }: { onDone: () => void }) {
  const g = useGameSupport("cause");
  const [on, setOn] = useState<string[]>([]);
  const [msg, setMsg] = useState("Tap anything and see what happens!");

  function tap(t: (typeof THINGS)[number]) {
    const was = on.includes(t.id);
    setOn(was ? on.filter((x) => x !== t.id) : [...on, t.id]);
    if (!was) {
      setMsg(t.effect);
      g.say(t.say);
      g.record(`cause:${t.id}`, "independent", true);
    }
  }

  return (
    <div className="space-y-4 rounded-[2rem] bg-world-lilac/40 p-4 md:p-6">
      <Mascot say={msg} size={72} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {THINGS.map((t) => {
          const active = on.includes(t.id);
          return (
            <button key={t.id} onClick={() => tap(t)} aria-pressed={active}
              className={`flex aspect-square flex-col items-center justify-center rounded-[2rem] shadow-soft transition ${active ? "bg-world-sun" : "bg-card"}`}>
              <span key={String(active)} className="animate-pop text-7xl">{active ? t.after : t.before}</span>
              <span className="mt-1 font-bold">{t.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-muted-foreground">Explored {on.length} of {THINGS.length}</p>
      {on.length >= 4 && <Button size="xl" variant="success" className="w-full" onClick={onDone}>🏁 I'm finished exploring</Button>}
    </div>
  );
}
