export function TokenBoard({ tokens, goal, reward }: { tokens: number; goal: number; reward: string }) {
  return (
    <div className="rounded-3xl bg-card p-5 shadow-soft">
      <p className="font-display text-lg font-bold">My stars</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            className={`flex size-12 items-center justify-center rounded-full border-2 text-2xl ${i < tokens ? "border-star bg-star/30" : "border-dashed"}`}
          >
            {i < tokens ? "⭐" : ""}
          </div>
        ))}
      </div>
      <p className="mt-3 text-muted-foreground">Then I get: <strong className="text-foreground">{reward}</strong></p>
    </div>
  );
}
