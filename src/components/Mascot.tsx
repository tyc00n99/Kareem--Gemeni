import mascot from "@/assets/mascot-noor.png";

/** Noor the moon — the guide character who gives instructions and feedback. */
export function Mascot({ say, size = 96, mood = "happy" }: { say?: string | null; size?: number; mood?: "happy" | "cheer" | "think" }) {
  return (
    <div className="flex items-end gap-2">
      <img
        src={mascot}
        alt="Noor the moon"
        width={size}
        height={size}
        className={`shrink-0 drop-shadow-lg ${mood === "cheer" ? "animate-wiggle" : "animate-float"}`}
        style={{ width: size, height: size }}
      />
      {say && (
        <div key={say} className="relative mb-4 animate-pop rounded-3xl border-2 border-primary/20 bg-card px-4 py-3 text-lg font-bold shadow-soft">
          {say}
          <span className="absolute -left-2 bottom-3 size-4 rotate-45 border-b-2 border-l-2 border-primary/20 bg-card" />
        </div>
      )}
    </div>
  );
}
