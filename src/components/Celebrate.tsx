import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { speak } from "@/lib/speech";

const MOVES = [
  { e: "🐸", t: "Jump 3 times like a frog!" },
  { e: "🙌", t: "Reach up high to the sky, then touch your toes." },
  { e: "👏", t: "Clap your hands 5 times." },
  { e: "🦩", t: "Stand on one foot and count to 5." },
  { e: "🌀", t: "Turn around slowly 2 times." },
  { e: "🐢", t: "March in place like a slow turtle." },
];

export function Celebrate({ reward, onAgain, quiet, still, moveBreak }: { reward?: string | null; onAgain?: () => void; quiet?: boolean; still?: boolean; moveBreak?: boolean }) {
  const [move, setMove] = useState(() => (moveBreak ? MOVES[Math.floor(Math.random() * MOVES.length)]! : null));
  if (move) return <MovementBreak move={move} quiet={quiet} onDone={() => setMove(null)} />;
  return <CelebrateInner reward={reward} onAgain={onAgain} quiet={quiet} still={still} />;
}

function MovementBreak({ move, quiet, onDone }: { move: { e: string; t: string }; quiet?: boolean | undefined; onDone: () => void }) {
  const [left, setLeft] = useState(15);
  useEffect(() => { if (!quiet) speak("Movement break! " + move.t); }, [move.t, quiet]);
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft((n) => n - 1), 1000); return () => clearTimeout(id); }, [left]);
  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl bg-card p-10 text-center shadow-soft" role="region" aria-label="Movement break">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Movement break</p>
      <div className="lively-wiggle text-8xl" aria-hidden>{move.e}</div>
      <h2 className="text-3xl font-bold">{move.t}</h2>
      <p className="text-xl font-semibold text-muted-foreground">{left > 0 ? `${left} seconds` : "All done!"}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="xl" onClick={onDone}>✅ I moved!</Button>
        <Button size="xl" variant="kid" onClick={onDone}>⏭️ Skip</Button>
      </div>
    </div>
  );
}

function CelebrateInner({ reward, onAgain, quiet, still }: { reward?: string | null | undefined; onAgain?: (() => void) | undefined; quiet?: boolean | undefined; still?: boolean | undefined }) {
  const msg = reward ? "Amazing! You earned your reward!" : "Great job! MashaAllah! You worked so hard and got a star!";
  useEffect(() => { if (!quiet) speak(msg); }, [msg, quiet]);
  return (
    <div className="flex flex-col items-center gap-6 rounded-3xl bg-card p-10 text-center shadow-soft">
      <div className={`text-8xl ${still ? "" : "animate-bounce [animation-duration:1.5s]"}`}>{reward ? "🎁" : "⭐"}</div>
      <h2 className="text-3xl font-bold">{reward ? "You earned your reward!" : "MashaAllah! Great job!"}</h2>
      {reward && <p className="text-2xl">{reward}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {onAgain && <Button size="xl" variant="kid" onClick={onAgain}>🔁 Again</Button>}
        <Button asChild size="xl"><Link to="/kid">🏠 Home</Link></Button>
      </div>
    </div>
  );
}
