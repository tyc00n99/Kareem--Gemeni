import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KidShell } from "@/components/KidShell";
import { Mascot } from "@/components/Mascot";
import { buildGames } from "@/lib/games";
import { BONUS_MAX_LEVEL, readLevel } from "@/lib/levels";
import { useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/kid/games/")({
  head: () => ({ meta: [{ title: "Game Land — Kareem Learning Explorer" }, { name: "description", content: "Explore games for Islamic learning, matching and memory." }, { property: "og:title", content: "Game Land — Kareem Learning Explorer" }, { property: "og:description", content: "Explore games for Islamic learning, matching and memory." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: GamesPage,
});

function GamesPage() {
  const games = buildGames().filter((g) => !g.hidden);
  const { data: me } = useMe();
  const [levels, setLevels] = useState<Record<string, number>>({});
  useEffect(() => setLevels(Object.fromEntries(games.map((g) => [g.id, readLevel(me?.id, g.id, BONUS_MAX_LEVEL)]))), [me?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <KidShell back>
      <div className="rounded-[2rem] bg-world-sun/50 p-5 shadow-soft">
        <Mascot say="Welcome to Game Land! Every game is different. Pick one!" size={80} />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {games.map((g) => (
          <Link key={g.id} to="/kid/games/$gameId" params={{ gameId: g.id }}
            className={`group relative overflow-hidden rounded-[2rem] border-b-8 border-foreground/10 p-5 shadow-soft transition active:translate-y-1 active:border-b-2 ${g.theme ?? "bg-card"}`}>
            <span className="absolute right-4 top-4 rounded-full bg-card px-3 py-1 text-sm font-bold shadow-soft">Level {levels[g.id] ?? 1}</span>
            <span className="block text-7xl transition group-hover:scale-110">{g.emoji}</span>
            <span className="mt-2 block font-display text-2xl font-bold">{g.title}</span>
            <span className="mt-1 inline-block rounded-full bg-card/80 px-3 py-0.5 text-xs font-bold uppercase">{g.type}</span>
            <span className="mt-2 block text-sm">{g.objective}</span>
          </Link>
        ))}
      </div>
    </KidShell>
  );
}
