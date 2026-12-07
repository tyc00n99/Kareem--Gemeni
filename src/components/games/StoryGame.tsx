import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useGameSupport, useItemPrompt } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";

/** Interactive story: the child chooses what Amina does next and sees what happens. Kind choices move the story on. */
type Scene = { id: string; scene: string; text: string; choices: { emoji: string; label: string; good: boolean; result: string; next?: string }[] };

const STORIES: Scene[][] = [
  [
    { id: "1", scene: "🏫🧒🍎", text: "Amina is at school. Her friend Zaid forgot his snack. He looks sad.", choices: [
      { emoji: "🤝", label: "Share her apple", good: true, result: "Zaid smiles! Sharing makes Allah happy.", next: "2" },
      { emoji: "🙈", label: "Hide her apple", good: false, result: "Zaid is still sad. What else could Amina do?" },
    ] },
    { id: "2", scene: "🧒👦🔊", text: "They hear the adhan from the masjid next door. It is Dhuhr time.", choices: [
      { emoji: "🚰", label: "Make wudu", good: true, result: "Amina washes for wudu, step by step.", next: "3" },
      { emoji: "⚽", label: "Keep playing", good: false, result: "First pray, then play. Let's try again." },
    ] },
    { id: "3", scene: "🕌🧎🧎", text: "In the masjid, a little boy is crying. He can't find his mom.", choices: [
      { emoji: "🧑‍🏫", label: "Tell a grown-up", good: true, result: "The teacher helps him find his mom. Amina was so kind!", next: "end" },
      { emoji: "🏃", label: "Run away", good: false, result: "He still needs help. Who can help?" },
    ] },
  ],
  [
    { id: "1", scene: "🏠🧸💥", text: "Yusuf is playing. Oops! He breaks his sister's toy by accident.", choices: [
      { emoji: "😔", label: "Say sorry", good: true, result: "His sister feels better. Saying sorry is brave.", next: "2" },
      { emoji: "🤫", label: "Hide it", good: false, result: "Hiding isn't honest. What could Yusuf say?" },
    ] },
    { id: "2", scene: "🍽️👨‍👩‍👧", text: "It's dinner time. The food is on the table.", choices: [
      { emoji: "🗣️", label: "Say Bismillah", good: true, result: "Bismillah! Now the food has barakah.", next: "3" },
      { emoji: "😋", label: "Grab food fast", good: false, result: "First we say something. What do we say?" },
    ] },
    { id: "3", scene: "🛏️🌙", text: "Bedtime. Yusuf is in bed.", choices: [
      { emoji: "🤲", label: "Make his bedtime dua", good: true, result: "Bismika Allahumma amutu wa ahya. Good night!", next: "end" },
      { emoji: "📱", label: "Play on the tablet", good: false, result: "It's sleep time. What do we do before sleep?" },
    ] },
  ],
];

export function StoryGame({ onDone, level = 1 }: { onDone: () => void; level?: number }) {
  const g = useGameSupport("story");
  const story = STORIES[(level - 1) % STORIES.length]!;
  const [sid, setSid] = useState("1");
  const [result, setResult] = useState<string | null>(null);
  const [pendingNext, setPendingNext] = useState<string | null>(null);
  const scene = story.find((s) => s.id === sid)!;
  const ip = useItemPrompt(`${level}-${sid}`, g.waitSec + 4);

  function choose(c: Scene["choices"][number]) {
    setResult(c.result);
    g.say(c.result);
    if (c.good) {
      g.record(`story:${level}-${sid}`, ip.prompt, ip.tries === 0, ip.tries + 1);
      setPendingNext(c.next ?? null);
    } else ip.miss();
  }

  function next() {
    setResult(null);
    if (pendingNext === "end") return onDone();
    if (pendingNext) setSid(pendingNext);
    setPendingNext(null);
  }

  return (
    <div className="space-y-4 rounded-[2rem] bg-world-coral/30 p-4 md:p-6">
      <div key={sid} className="animate-pop rounded-[2rem] bg-card p-6 text-center shadow-soft">
        <p className="text-7xl tracking-widest">{scene.scene}</p>
        <p className="mt-4 text-2xl font-semibold">{scene.text}</p>
        <Button variant="kid" className="mt-3 rounded-full" onClick={() => g.say(scene.text)}>🔊 Read to me</Button>
      </div>
      {result ? (
        <div className="space-y-3">
          <Mascot say={result} mood={pendingNext ? "cheer" : "think"} size={72} />
          <Button size="xl" variant={pendingNext ? "success" : "kid"} className="w-full" onClick={next}>{pendingNext ? (pendingNext === "end" ? "🏁 The end" : "➡️ What happens next?") : "🔁 Choose again"}</Button>
        </div>
      ) : (
        <>
          <p className="text-center text-lg font-bold">What should they do?</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {scene.choices.map((c) => (
              <button key={c.label} onClick={() => choose(c)}
                className={`flex items-center gap-4 rounded-3xl border-4 bg-card p-5 text-left text-xl font-bold shadow-soft ${ip.hint && c.good ? "border-success ring-4 ring-success/30" : "border-transparent"}`}>
                <span className="text-5xl">{c.emoji}</span>{c.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
