import { useState } from "react";
import { speakNow, stopSpeaking } from "@/lib/speech";

const CORE = [
  { emoji: "🙋", label: "Help" },
  { emoji: "✋", label: "Break" },
  { emoji: "🛑", label: "Stop" },
  { emoji: "👍", label: "Yes" },
  { emoji: "👎", label: "No" },
  { emoji: "🏁", label: "Finished" },
];

/**
 * Always-available picture communication buttons. Works without speech, eye contact or fine motor precision:
 * big targets, one tap, spoken aloud and shown on screen so grown-ups see the message.
 */
export function AacBar({ extra, onBreak }: { extra: { emoji: string; label: string }[]; onBreak: () => void }) {
  const [said, setSaid] = useState<string | null>(null);
  function tap(label: string) {
    if (label === "Stop") stopSpeaking();
    speakNow(label === "Help" ? "I need help please" : label === "Finished" ? "I am finished" : label);
    setSaid(label);
    setTimeout(() => setSaid(null), 3000);
    if (label === "Break") onBreak();
  }
  return (
    <nav aria-label="Talk buttons" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-2 py-2 backdrop-blur">
      {said && <p className="pb-1 text-center text-sm font-bold" role="status">💬 “{said}” — thank you for telling me!</p>}
      <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto">
        {[...CORE, ...extra].map((b) => (
          <button key={b.label} onClick={() => tap(b.label)} className="flex min-w-16 flex-1 flex-col items-center rounded-2xl bg-secondary px-2 py-1 font-bold">
            <span className="text-3xl" aria-hidden>{b.emoji}</span>
            <span className="text-xs">{b.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
