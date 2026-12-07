import { deriveExperience } from "@/lib/experience";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { BONUS_MAX_LEVEL, MAX_LEVEL, nextLevel, readLevel, saveLevel } from "@/lib/levels";
import { Link } from "@tanstack/react-router";
import { customLevelToLesson } from "@/lib/extra-levels";
import { KidShell } from "@/components/KidShell";
import { Celebrate } from "@/components/Celebrate";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RunnerGame } from "@/components/games/RunnerGame";
import { ColorGame } from "@/components/games/ColorGame";
import { DrawGame } from "@/components/games/DrawGame";
import { MemoryGame } from "@/components/games/MemoryGame";
import { CountGame } from "@/components/games/CountGame";
import { MatchGame } from "@/components/games/MatchGame";
import { SortGame } from "@/components/games/SortGame";
import { CauseEffectGame } from "@/components/games/CauseEffectGame";
import { StoryGame } from "@/components/games/StoryGame";
import { ListenGame } from "@/components/games/ListenGame";
import { GameIntro } from "@/components/games/kit";
import { buildGames, type Game, type Option } from "@/lib/games";
import { speak } from "@/lib/speech";
import { useMe } from "@/hooks/use-me";
import { useAwardToken, useChildSettings, useCustomLevels, useExtraLevels, useLearningProfile } from "@/hooks/use-kid";

export const Route = createFileRoute("/_authenticated/kid/games/$gameId")({
  head: () => ({ meta: [{ title: "Game — Kareem Learning Explorer" }, { name: "description", content: "Play an Islamic learning game at your own pace." }, { property: "og:title", content: "Game — Kareem Learning Explorer" }, { property: "og:description", content: "Play an Islamic learning game at your own pace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: GamePage,
});

function GamePage() {
  const { gameId } = Route.useParams();
  const [seed, setSeed] = useState(0);
  const { data: me } = useMe();
  const [level, setLevel] = useState(1);
  const { data: extra } = useExtraLevels(me?.id);
  const { data: profile } = useLearningProfile(me?.id);
  const { data: own } = useCustomLevels(me?.id);
  const ownLevels = (own ?? []).filter((r) => r.program === `game:${gameId}`).map(customLevelToLesson);
  const maxLevel = extra?.games.includes(gameId) ? BONUS_MAX_LEVEL : MAX_LEVEL;
  useEffect(() => setLevel(readLevel(me?.id, gameId, maxLevel)), [me?.id, gameId, maxLevel]);
  const game = useMemo(() => buildGames(level).find((g) => g.id === gameId), [gameId, seed, level]);
  const { data: settings } = useChildSettings(me?.id);
  const award = useAwardToken(me?.id);
  const [done, setDone] = useState<null | { reward: string | null }>(null);
  const [started, setStarted] = useState(false);

  const finished = useRef(false);
  async function finish() {
    if (finished.current) return;
    finished.current = true;
    if (me) { const nl = nextLevel(level, maxLevel); saveLevel(me.id, gameId, nl); setLevel(nl); }
    const reached = await award();
    setDone({ reward: reached ? (settings?.reward_name ?? "a reward") : null });
  }

  return (
    <KidShell back>
      {game && !done && <LevelBar level={level} />}
      {game && !started && !done && ownLevels.length > 0 && (
        <div className="mb-4 rounded-3xl bg-card p-4 shadow-soft">
          <p className="font-bold">⭐ Levels made just for you</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ownLevels.map((l) => (
              <Link key={l.id} to="/kid/lesson/$lessonId" params={{ lessonId: l.id }} className="rounded-full bg-accent px-4 py-2 font-bold text-accent-foreground">{l.emoji} {l.title}</Link>
            ))}
          </div>
        </div>
      )}
      {!game ? (
        <p>Game not found</p>
      ) : !started && !done ? (
        <GameIntro
          title={`${game.emoji} ${game.title}`}
          objective={game.objective ?? "Practice and have fun."}
          howTo={game.howTo ?? "Let's play!"}
          theme={game.theme ?? "bg-sky/50"}
          demo={<p className="text-lg">👆 {game.howTo} When you need help, the right answer will glow 💚. You can take a break any time with ✋.</p>}
          onStart={() => setStarted(true)}
        />
      ) : done ? (
        <>
        <p className="mb-4 rounded-2xl bg-success p-4 text-center text-xl font-bold text-success-foreground">⬆️ Level up! Now level {level}</p>
        <Celebrate reward={done.reward} onAgain={() => { finished.current = false; setDone(null); setSeed((s) => s + 1); }} />
        </>
      ) : game.kind === "runner" ? (
        <RunnerGame key={`${seed}-${level}`} level={level} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : game.kind === "colors" ? (
        <ColorGame key={`${seed}-${level}`} level={level} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : game.kind === "draw" ? (
        <DrawGame key={seed} onDone={finish} />
      ) : game.kind === "memory" ? (
        <MemoryGame key={`${seed}-${level}`} level={level} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : game.kind === "count" ? (
        <CountGame key={`${seed}-${level}`} level={level} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : game.kind === "match" ? (
        <MatchGame key={`${seed}-${level}`} level={level} onDone={finish} />
      ) : game.kind === "sort" ? (
        <SortGame key={`${seed}-${level}`} level={level} onDone={finish} />
      ) : game.kind === "cause" ? (
        <CauseEffectGame key={`${seed}-${level}`} onDone={finish} />
      ) : game.kind === "story" ? (
        <StoryGame key={`${seed}-${level}`} level={level} onDone={finish} />
      ) : game.kind === "listen" ? (
        <ListenGame key={`${seed}-${level}`} level={level} onDone={finish} />
      ) : game.kind === "choice" ? (
        <ChoiceGame key={`${seed}-${level}`} game={game} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : game.kind === "order" ? (
        <OrderGame key={`${seed}-${level}`} items={game.items} title={game.title} onDone={finish} calm={deriveExperience(settings, profile).quiet} />
      ) : null}
    </KidShell>
  );
}

function ChoiceGame({ game, onDone, calm }: { game: Extract<Game, { kind: "choice" }>; onDone: () => void; calm: boolean }) {
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const round = game.rounds[r]!;

  function pick(idx: number) {
    if (idx === round.answer) {
      if (!calm) speak("Yes! Good job!");
      setWrong([]);
      if (r + 1 < game.rounds.length) setR(r + 1);
      else onDone();
    } else {
      if (!calm) speak("Let's try again.");
      setWrong((w) => [...w, idx]);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{game.title}</h1>
      <Progress value={(r / game.rounds.length) * 100} className="h-4" />
      <div className="rounded-3xl bg-card p-8 text-center shadow-soft">
        <p className="text-xl font-semibold text-muted-foreground">{round.prompt}</p>
        <p dir={round.arabic ? "rtl" : undefined} className={`mt-4 ${round.arabic ? "font-arabic text-5xl leading-relaxed md:text-6xl" : "text-[7rem] leading-none"}`}>
          {round.big}
        </p>
        {round.arabic && (
          <Button variant="kid" className="mt-3 rounded-full" onClick={() => speak(round.big, "ar")}>🔊 Hear it</Button>
        )}
      </div>
      <div className="grid gap-3">
        {round.options.map((o, idx) => {
          const isWrong = wrong.includes(idx);
          const hint = wrong.length > 0 && idx === round.answer;
          return (
            <button
              key={idx}
              disabled={isWrong}
              onClick={() => pick(idx)}
              className={`flex items-center gap-4 rounded-3xl border-4 bg-card p-5 text-left text-xl font-bold shadow-soft transition ${hint ? "border-success" : "border-transparent"} ${isWrong ? "opacity-40" : ""}`}
            >
              {o.emoji && <span className="text-4xl">{o.emoji}</span>}
              {o.label}
            </button>
          );
        })}
      </div>
      {wrong.length > 0 && <p className="text-center text-lg text-muted-foreground">Nice try! Look at the green one 💚</p>}
    </div>
  );
}

function OrderGame({ items, title, onDone, calm }: { items: Option[]; title: string; onDone: () => void; calm: boolean }) {
  const shuffled = useMemo(() => items.map((it, i) => ({ ...it, i })).sort(() => Math.random() - 0.5), [items]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [miss, setMiss] = useState(false);
  const nextIdx = placed.length;

  function tap(i: number) {
    if (i === nextIdx) {
      const np = [...placed, i];
      setPlaced(np);
      setMiss(false);
      if (!calm) speak(items[i]!.label);
      if (np.length === items.length) setTimeout(onDone, 600);
    } else {
      setMiss(true);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-lg text-muted-foreground">Tap the steps in order. What comes first?</p>
      <div className="flex min-h-24 flex-wrap gap-2 rounded-3xl bg-card p-4 shadow-soft">
        {placed.map((i, n) => (
          <div key={i} className="flex items-center gap-2 rounded-2xl bg-secondary px-3 py-2 text-lg font-bold">
            <span>{n + 1}.</span> <span className="text-2xl">{items[i]!.emoji}</span> {items[i]!.label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shuffled
          .filter((s) => !placed.includes(s.i))
          .map((s) => (
            <button
              key={s.i}
              onClick={() => tap(s.i)}
              className={`flex flex-col items-center gap-2 rounded-3xl border-4 bg-card p-5 text-lg font-bold shadow-soft ${miss && s.i === nextIdx ? "border-success" : "border-transparent"}`}
            >
              <span className="text-5xl">{s.emoji}</span>
              {s.label}
            </button>
          ))}
      </div>
      {miss && <p className="text-center text-lg text-muted-foreground">Almost! The green one comes next 💚</p>}
    </div>
  );
}

function LevelBar({ level }: { level: number }) {
  const start = Math.max(1, level - 2);
  return (
    <div className="mb-5 flex items-center gap-2 overflow-x-auto rounded-3xl bg-card p-3 shadow-soft">
      <span className="whitespace-nowrap font-display text-lg font-bold">Level {level}</span>
      {Array.from({ length: 6 }, (_, i) => start + i).map((n) => (
        <span key={n} className={`flex size-10 shrink-0 items-center justify-center rounded-full border-b-4 text-sm font-bold ${n < level ? "border-success/60 bg-success text-success-foreground" : n === level ? "border-primary/60 bg-primary text-primary-foreground" : "border-border bg-muted text-muted-foreground"}`}>
          {n < level ? "✓" : n}
        </span>
      ))}
    </div>
  );
}
