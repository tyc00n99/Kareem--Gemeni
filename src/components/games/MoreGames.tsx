import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGameSupport } from "@/components/games/kit";
import { speakSequence } from "@/lib/speech";
import { difficulty } from "@/lib/levels";
import { SECTIONS } from "@/lib/content";

/** 20 extra Game Land games. Each has its own mechanic; all take a level and call onDone once. */
export type GameProps = { level: number; onDone: () => void };

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(a: T[]) => a[rand(a.length)]!;

type It = [emoji: string, label: string];
const THINGS: It[] = [["🕌", "masjid"], ["📖", "Quran"], ["📿", "prayer beads"], ["🌙", "moon"], ["⭐", "star"], ["🕋", "Kaaba"], ["💧", "water"], ["🤲", "dua hands"], ["🌴", "palm tree"], ["🐪", "camel"], ["🍎", "apple"], ["🧺", "basket"], ["🏮", "lantern"], ["🎁", "gift"], ["☀️", "sun"], ["🌸", "flower"]];

function useOnce(onDone: () => void) {
  const done = useRef(false);
  return () => { if (!done.current) { done.current = true; setTimeout(onDone, 700); } };
}

function Frame({ title, msg, value, children }: { title: string; msg: string; value: number; children: ReactNode }) {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <Progress value={value * 100} className="h-3" />
      <p aria-live="polite" className="rounded-2xl bg-card p-3 text-center text-lg font-semibold shadow-soft">{msg}</p>
      {children}
    </div>
  );
}

const tile = "flex items-center justify-center rounded-3xl border-4 bg-card shadow-soft transition active:scale-95";

/* 1. Balloon Pop — moving targets */
export function BalloonGame({ level, onDone }: GameProps) {
  const g = useGameSupport("balloon");
  const finish = useOnce(onDone);
  const goal = Math.min(10, 3 + Math.floor(level / 2));
  const count = Math.min(6, 3 + Math.floor(level / 3));
  const speed = (g.reduced ? 0.25 : g.lively ? 0.55 : 0.45) + Math.min(level, 60) * 0.03;
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<It>(() => pick(THINGS));
  const [balloons, setBalloons] = useState(() => spawn());
  function spawn() {
    return Array.from({ length: count }, (_, i) => ({ id: Math.random(), x: 8 + i * (84 / count), y: 100 + rand(60), it: pick(THINGS) }));
  }
  useEffect(() => {
    setBalloons((b) => (b.some((x) => x.it[0] === target[0]) ? b : b.map((x, i) => (i === rand(b.length) || i === 0 ? { ...x, it: target } : x))));
  }, [target]);
  useEffect(() => {
    const t = setInterval(() => setBalloons((b) => b.map((x) => (x.y < -15 ? { ...x, y: 105, it: Math.random() < 0.4 ? target : pick(THINGS) } : { ...x, y: x.y - speed }))), 50);
    return () => clearInterval(t);
  }, [speed, target]);
  useEffect(() => { g.say(`Pop the ${target[1]}`); }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  function pop(id: number, it: It) {
    if (it[0] === target[0]) {
      g.record(`balloon:${it[1]}`, "independent", true);
      const s = score + 1; setScore(s);
      if (s >= goal) finish(); else setTarget(pick(THINGS));
      setBalloons((b) => b.map((x) => (x.id === id ? { ...x, y: 110 + rand(30), it: pick(THINGS) } : x)));
    } else if (!g.quiet) {
      speakSequence([`That is the ${it[1]}.`, `Find the ${target[1]}`]);
    }
  }
  return (
    <Frame title="🎈 Balloon Pop" msg={`Pop the ${target[0]} ${target[1]}! (${score}/${goal})`} value={score / goal}>
      <div className="relative h-[26rem] overflow-hidden rounded-[2rem] bg-sky/40 shadow-soft">
        {balloons.map((b) => (
          <button key={b.id} onClick={() => pop(b.id, b.it)} aria-label={b.it[1]}
            className="absolute flex size-20 -translate-x-1/2 flex-col items-center justify-center rounded-full bg-card text-4xl shadow-soft"
            style={{ left: `${b.x + 6}%`, top: `${b.y}%` }}>
            {b.it[0]}
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* 2. Odd One Out — categorization */
const GROUPS: { name: string; items: It[] }[] = [
  { name: "fruit", items: [["🍎", "apple"], ["🍌", "banana"], ["🍇", "grapes"], ["🍊", "orange"], ["🍓", "strawberry"]] },
  { name: "sky things", items: [["🌙", "moon"], ["⭐", "star"], ["☀️", "sun"], ["☁️", "cloud"], ["🌈", "rainbow"]] },
  { name: "animals", items: [["🐪", "camel"], ["🐑", "sheep"], ["🐦", "bird"], ["🐟", "fish"], ["🐈", "cat"]] },
  { name: "wudu body parts", items: [["🙌", "hands"], ["👃", "nose"], ["🦶", "feet"], ["💪", "arms"], ["👂", "ears"]] },
  { name: "things to read", items: [["📖", "Quran"], ["📚", "books"], ["📰", "newspaper"], ["📜", "scroll"]] },
];
export function OddOneGame({ level, onDone }: GameProps) {
  const g = useGameSupport("odd");
  const finish = useOnce(onDone);
  const rounds = Math.min(8, difficulty(level).rounds);
  const size = Math.min(5, 3 + Math.floor(level / 4));
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const round = useMemo(() => {
    const [a, b] = shuffle(GROUPS);
    const same = shuffle(a!.items).slice(0, size - 1);
    const odd = pick(b!.items);
    const items = shuffle([...same, odd]);
    return { items, odd: items.indexOf(odd), name: a!.name };
  }, [r, size]);
  function tap(i: number) {
    if (i === round.odd) {
      g.record(`odd:${round.name}`, wrong.length ? "gestural" : "independent", !wrong.length, wrong.length + 1);
      g.say(`Yes! The others are ${round.name}.`);
      setWrong([]);
      if (r + 1 >= rounds) finish(); else setR(r + 1);
    } else setWrong((w) => [...w, i]);
  }
  return (
    <Frame title="🔍 Odd One Out" msg="Which one does not belong?" value={r / rounds}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {round.items.map((it, i) => (
          <button key={i} disabled={wrong.includes(i)} onClick={() => tap(i)}
            className={`${tile} h-32 flex-col text-6xl ${wrong.includes(i) ? "opacity-30" : ""} ${wrong.length && i === round.odd && g.errorless ? "border-success" : "border-transparent"}`}>
            {it[0]}<span className="text-sm font-bold">{it[1]}</span>
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* 3. Shadow Match — visual discrimination */
export function ShadowGame({ level, onDone }: GameProps) {
  const g = useGameSupport("shadow");
  const finish = useOnce(onDone);
  const rounds = Math.min(8, difficulty(level).rounds);
  const n = Math.min(6, 2 + Math.ceil(level / 2));
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const round = useMemo(() => { const opts = shuffle(THINGS).slice(0, n); return { opts, target: pick(opts) }; }, [r, n]);
  function tap(it: It) {
    if (it[0] === round.target[0]) {
      g.record(`shadow:${it[1]}`, wrong.length ? "gestural" : "independent", !wrong.length, wrong.length + 1);
      g.say(`Yes, the ${it[1]}!`); setWrong([]);
      if (r + 1 >= rounds) finish(); else setR(r + 1);
    } else setWrong((w) => [...w, it[0]]);
  }
  return (
    <Frame title="🌑 Shadow Match" msg="Tap the shadow that matches the picture." value={r / rounds}>
      <div className="text-center text-8xl">{round.target[0]}</div>
      <div className="grid grid-cols-3 gap-3">
        {round.opts.map((it) => (
          <button key={it[0]} disabled={wrong.includes(it[0])} onClick={() => tap(it)} aria-label={`shadow ${it[1]}`}
            className={`${tile} h-28 text-6xl ${wrong.includes(it[0]) ? "opacity-30" : ""} ${wrong.length && it[0] === round.target[0] ? "border-success" : "border-transparent"}`}>
            <span style={{ filter: "brightness(0)" }}>{it[0]}</span>
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* 4. Picture Puzzle — swap tiles */
export function PuzzleGame({ level, onDone }: GameProps) {
  const g = useGameSupport("puzzle");
  const finish = useOnce(onDone);
  const n = level < 4 ? 2 : level < 15 ? 3 : 4;
  const img = SECTIONS[(level - 1) % SECTIONS.length]!.image;
  const [tiles, setTiles] = useState<number[]>(() => {
    let t = shuffle(Array.from({ length: n * n }, (_, i) => i));
    while (t.every((v, i) => v === i)) t = shuffle(t);
    return t;
  });
  const [sel, setSel] = useState<number | null>(null);
  const solved = tiles.every((v, i) => v === i);
  useEffect(() => { if (solved) { g.say("You finished the picture!"); g.record("puzzle:solved", "independent", true); finish(); } }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps
  function tap(i: number) {
    if (sel === null) { setSel(i); return; }
    setTiles((t) => { const c = [...t]; [c[i], c[sel]] = [c[sel]!, c[i]!]; return c; });
    setSel(null);
  }
  const correct = tiles.filter((v, i) => v === i).length;
  return (
    <Frame title="🧩 Picture Puzzle" msg={solved ? "Beautiful!" : "Tap two pieces to swap them. Make the picture!"} value={correct / tiles.length}>
      <div className="mx-auto grid aspect-square w-full max-w-sm gap-1 rounded-2xl bg-muted p-1" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {tiles.map((v, i) => (
          <button key={i} onClick={() => tap(i)} aria-label={`piece ${i + 1}`}
            className={`aspect-square rounded-lg border-4 ${sel === i ? "border-primary" : v === i ? "border-success/60" : "border-transparent"}`}
            style={{ backgroundImage: `url(${img})`, backgroundSize: `${n * 100}%`, backgroundPosition: `${((v % n) / (n - 1)) * 100}% ${(Math.floor(v / n) / (n - 1)) * 100}%` }} />
        ))}
      </div>
      <img src={img} alt="Finished picture" className="mx-auto size-20 rounded-xl opacity-80" />
    </Frame>
  );
}

/* 5. Good Deeds Pop-up — go/no-go */
const GOOD: It[] = [["🤝", "sharing"], ["👋", "saying salam"], ["🧹", "helping clean"], ["🤲", "making dua"], ["🎁", "giving a gift"], ["🙏", "saying thank you"]];
const NOT: It[] = [["🗑️", "littering"], ["😡", "yelling"], ["🙉", "not listening"]];
export function GoodDeedsGame({ level, onDone }: GameProps) {
  const g = useGameSupport("deeds");
  const finish = useOnce(onDone);
  const goal = Math.min(12, 4 + Math.floor(level / 2));
  const ms = Math.max(900, (g.reduced ? 2400 : g.lively ? 1600 : 1900) - level * 25);
  const [score, setScore] = useState(0);
  const [slots, setSlots] = useState<(null | { it: It; good: boolean })[]>(Array(6).fill(null));
  const [msg, setMsg] = useState("Tap only the good deeds!");
  useEffect(() => {
    const t = setInterval(() => {
      setSlots(() => {
        const s: (null | { it: It; good: boolean })[] = Array(6).fill(null);
        const good = Math.random() < 0.65;
        s[rand(6)] = { it: pick(good ? GOOD : NOT), good };
        return s;
      });
    }, ms);
    return () => clearInterval(t);
  }, [ms]);
  function tap(i: number) {
    const s = slots[i]; if (!s) return;
    setSlots((x) => x.map((v, j) => (j === i ? null : v)));
    if (s.good) {
      g.record(`deeds:${s.it[1]}`, "independent", true);
      const n = score + 1; setScore(n); setMsg(`Yes! ${s.it[1]} is a good deed.`);
      if (n >= goal) finish();
    } else { g.record(`deeds:${s.it[1]}`, "independent", false); setMsg(`${s.it[1]} is not a good deed. Let it go.`); }
  }
  return (
    <Frame title="🌟 Good Deeds Pop-up" msg={`${msg} (${score}/${goal})`} value={score / goal}>
      <div className="grid grid-cols-3 gap-3 rounded-[2rem] bg-world-grass/40 p-4">
        {slots.map((s, i) => (
          <button key={i} onClick={() => tap(i)} aria-label={s ? s.it[1] : "empty"} className="flex h-28 items-end justify-center rounded-b-[3rem] rounded-t-2xl bg-card/70 pb-2 text-5xl shadow-inner">
            {s ? <span className="animate-pop">{s.it[0]}</span> : <span className="text-muted-foreground/40">•</span>}
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* 6. Copy the Pattern — Simon-style sequence memory */
const PADS: { e: string; name: string; cls: string }[] = [
  { e: "🕋", name: "Kaaba", cls: "bg-world-lilac" }, { e: "🌙", name: "moon", cls: "bg-world-sun" },
  { e: "⭐", name: "star", cls: "bg-world-teal" }, { e: "📿", name: "beads", cls: "bg-world-coral" },
];
export function SimonGame({ level, onDone }: GameProps) {
  const g = useGameSupport("simon");
  const finish = useOnce(onDone);
  const rounds = 3;
  const len = Math.min(9, 2 + Math.floor(level / 3));
  const [r, setR] = useState(0);
  const seq = useMemo(() => Array.from({ length: len + r }, () => rand(4)), [r, len]);
  const [lit, setLit] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [showing, setShowing] = useState(true);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    setShowing(true); setPos(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    seq.forEach((p, i) => {
      timers.push(setTimeout(() => { setLit(p); g.say(PADS[p]!.name); }, 600 + i * 900));
      timers.push(setTimeout(() => setLit(null), 600 + i * 900 + 600));
    });
    timers.push(setTimeout(() => setShowing(false), 600 + seq.length * 900));
    return () => timers.forEach(clearTimeout);
  }, [seq, replay]); // eslint-disable-line react-hooks/exhaustive-deps
  function tap(i: number) {
    if (showing) return;
    setLit(i); setTimeout(() => setLit(null), 250);
    if (i !== seq[pos]) { g.record("simon:sequence", "model", false); g.say("Let's watch again."); setReplay((x) => x + 1); return; }
    if (pos + 1 === seq.length) {
      g.record("simon:sequence", "independent", true);
      if (r + 1 >= rounds) finish(); else setTimeout(() => setR(r + 1), 600);
    } else setPos(pos + 1);
  }
  return (
    <Frame title="🔁 Copy the Pattern" msg={showing ? "Watch the pictures light up…" : `Your turn! Tap ${seq.length} in the same order.`} value={r / rounds}>
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-4">
        {PADS.map((p, i) => (
          <button key={i} onClick={() => tap(i)} aria-label={p.name}
            className={`flex aspect-square items-center justify-center rounded-[2rem] text-6xl shadow-soft transition ${p.cls} ${lit === i ? "scale-105 ring-8 ring-primary" : "opacity-70"}`}>{p.e}</button>
        ))}
      </div>
    </Frame>
  );
}

/* 7. Maze to the Masjid */
function makeMaze(cells: number) {
  const size = cells * 2 + 1;
  const grid = Array.from({ length: size }, () => Array(size).fill(1) as number[]);
  const stack: [number, number][] = [[0, 0]];
  const seen = new Set(["0,0"]);
  grid[1]![1] = 0;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1]!;
    const next = shuffle<[number, number]>([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([dx, dy]) => [x + dx, y + dy] as [number, number])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < cells && b < cells && !seen.has(`${a},${b}`));
    if (!next.length) { stack.pop(); continue; }
    const [nx, ny] = next[0]!;
    seen.add(`${nx},${ny}`);
    grid[y + ny + 1]![x + nx + 1] = 0;
    grid[ny * 2 + 1]![nx * 2 + 1] = 0;
    stack.push([nx, ny]);
  }
  return grid;
}
export function MazeGame({ level, onDone }: GameProps) {
  const g = useGameSupport("maze");
  const finish = useOnce(onDone);
  const cells = Math.min(9, 3 + Math.floor(level / 3));
  const grid = useMemo(() => makeMaze(cells), [cells]);
  const size = grid.length;
  const [p, setP] = useState<[number, number]>([1, 1]);
  const goal: [number, number] = [size - 2, size - 2];
  const won = p[0] === goal[0] && p[1] === goal[1];
  function move(dx: number, dy: number) {
    if (won) return;
    setP(([x, y]) => (grid[y + dy]?.[x + dx] === 0 ? [x + dx, y + dy] : [x, y]));
  }
  useEffect(() => { if (won) { g.say("You reached the masjid!"); g.record("maze:reached", "independent", true); finish(); } }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const m: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }; const d = m[e.key]; if (d) { e.preventDefault(); move(...d); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  const arrow = "h-16 text-3xl rounded-2xl";
  return (
    <Frame title="🧭 Maze to the Masjid" msg="Use the arrows to walk to the masjid 🕌" value={won ? 1 : 0}>
      <div className="mx-auto grid w-full max-w-sm overflow-hidden rounded-2xl" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {grid.flatMap((row, y) => row.map((c, x) => (
          <div key={`${x}-${y}`} className={`flex aspect-square items-center justify-center text-[min(5vw,1.5rem)] ${c ? "bg-primary/70" : "bg-card"}`}>
            {p[0] === x && p[1] === y ? "🧒" : goal[0] === x && goal[1] === y ? "🕌" : ""}
          </div>
        )))}
      </div>
      <div className="mx-auto grid max-w-xs grid-cols-3 gap-2">
        <span /><Button variant="kid" className={arrow} onClick={() => move(0, -1)} aria-label="up">⬆️</Button><span />
        <Button variant="kid" className={arrow} onClick={() => move(-1, 0)} aria-label="left">⬅️</Button>
        <Button variant="kid" className={arrow} onClick={() => move(0, 1)} aria-label="down">⬇️</Button>
        <Button variant="kid" className={arrow} onClick={() => move(1, 0)} aria-label="right">➡️</Button>
      </div>
    </Frame>
  );
}

/* 8. Spot the Difference */
export function DifferenceGame({ level, onDone }: GameProps) {
  const g = useGameSupport("difference");
  const finish = useOnce(onDone);
  const rounds = Math.min(6, 2 + Math.floor(level / 3));
  const n = level < 5 ? 3 : 4;
  const [r, setR] = useState(0);
  const [miss, setMiss] = useState(0);
  const round = useMemo(() => {
    const left = Array.from({ length: n * n }, () => pick(THINGS)[0]);
    const at = rand(n * n);
    const right = [...left]; let e = pick(THINGS)[0]; while (e === left[at]) e = pick(THINGS)[0]; right[at] = e;
    return { left, right, at };
  }, [r, n]);
  function tap(i: number) {
    if (i === round.at) { g.record("difference:found", miss ? "gestural" : "independent", !miss, miss + 1); g.say("You found it!"); setMiss(0); if (r + 1 >= rounds) finish(); else setR(r + 1); }
    else setMiss((m) => m + 1);
  }
  const grid = (cells: string[], clickable: boolean) => (
    <div className="grid gap-1 rounded-2xl bg-muted p-2" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {cells.map((e, i) => (
        <button key={i} disabled={!clickable} onClick={() => tap(i)}
          className={`flex aspect-square items-center justify-center rounded-xl bg-card text-3xl ${clickable && miss > 1 && i === round.at ? "ring-4 ring-success" : ""}`}>{e}</button>
      ))}
    </div>
  );
  return (
    <Frame title="👀 Spot the Difference" msg="One picture on the right is different. Tap it!" value={r / rounds}>
      <div className="grid grid-cols-2 gap-3">{grid(round.left, false)}{grid(round.right, true)}</div>
    </Frame>
  );
}

/* 9. What Comes Next? — patterns */
export function PatternGame({ level, onDone }: GameProps) {
  const g = useGameSupport("pattern");
  const finish = useOnce(onDone);
  const rounds = Math.min(8, difficulty(level).rounds);
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const round = useMemo(() => {
    const shapes = [["A", "B"], ["A", "A", "B"], ["A", "B", "C"], ["A", "B", "B"], ["A", "B", "C", "D"]];
    const shape = shapes[Math.min(shapes.length - 1, rand(1 + Math.floor(level / 3)))]!;
    const pics = shuffle(THINGS).slice(0, 4).map((t) => t[0]);
    const map: Record<string, string> = { A: pics[0]!, B: pics[1]!, C: pics[2]!, D: pics[3]! };
    const full = Array.from({ length: shape.length * 2 + 1 }, (_, i) => map[shape[i % shape.length]!]!);
    const answer = full.pop()!;
    const opts = shuffle([...new Set([answer, ...pics])]).slice(0, 3);
    if (!opts.includes(answer)) opts[0] = answer;
    return { full, answer, opts: shuffle(opts) };
  }, [r, level]);
  function tap(e: string) {
    if (e === round.answer) { g.record("pattern:next", wrong.length ? "gestural" : "independent", !wrong.length, wrong.length + 1); setWrong([]); if (r + 1 >= rounds) finish(); else setR(r + 1); }
    else setWrong((w) => [...w, e]);
  }
  return (
    <Frame title="➡️ What Comes Next?" msg="Look at the pattern. What comes next?" value={r / rounds}>
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-card p-4 text-4xl shadow-soft">
        {round.full.map((e, i) => <span key={i}>{e}</span>)}<span className="rounded-xl border-4 border-dashed border-primary px-2">❔</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {round.opts.map((e) => (
          <button key={e} disabled={wrong.includes(e)} onClick={() => tap(e)} className={`${tile} h-28 text-6xl ${wrong.includes(e) ? "opacity-30" : ""} ${wrong.length && e === round.answer ? "border-success" : "border-transparent"}`}>{e}</button>
        ))}
      </div>
    </Frame>
  );
}

/* 10. Small to Big — seriation */
export function SizeGame({ level, onDone }: GameProps) {
  const g = useGameSupport("size");
  const finish = useOnce(onDone);
  const rounds = 3;
  const n = Math.min(6, 3 + Math.floor(level / 4));
  const [r, setR] = useState(0);
  const round = useMemo(() => ({ e: pick(THINGS)[0], sizes: shuffle(Array.from({ length: n }, (_, i) => i)) }), [r, n]);
  const [next, setNext] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  useEffect(() => setNext(0), [round]);
  function tap(s: number) {
    if (s < next) return;
    if (s !== next) { setShake(s); setTimeout(() => setShake(null), 400); g.say("Find a smaller one."); return; }
    if (s + 1 === n) { g.record("size:order", "independent", true); if (r + 1 >= rounds) finish(); else setR(r + 1); }
    setNext(s + 1);
  }
  return (
    <Frame title="📏 Small to Big" msg="Tap from the smallest to the biggest." value={(r + next / n) / rounds}>
      <div className="flex min-h-56 flex-wrap items-end justify-center gap-3 rounded-3xl bg-card p-4 shadow-soft">
        {round.sizes.map((s) => (
          <button key={s} onClick={() => tap(s)} aria-label={`size ${s + 1}`} className={`rounded-2xl p-1 transition ${s < next ? "opacity-25" : ""} ${shake === s ? "translate-x-1" : ""}`}
            style={{ fontSize: `${1.5 + s * 0.9}rem` }}>{round.e}</button>
        ))}
      </div>
    </Frame>
  );
}

/* 11. Catch the Dates — moving basket */
export function CatchGame({ level, onDone }: GameProps) {
  const g = useGameSupport("catch");
  const finish = useOnce(onDone);
  const lanes = 4;
  const goal = Math.min(15, 5 + Math.floor(level / 2));
  const tick = Math.max(70, (g.reduced ? 170 : g.lively ? 120 : 140) - level * 2);
  const [basket, setBasket] = useState(1);
  const [drops, setDrops] = useState<{ id: number; lane: number; y: number; e: string }[]>([]);
  const [score, setScore] = useState(0);
  const basketRef = useRef(basket); basketRef.current = basket;
  const scoreRef = useRef(0);
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      n++;
      setDrops((d) => {
        let next = d.map((x) => ({ ...x, y: x.y + 6 }));
        const landed = next.filter((x) => x.y >= 88);
        landed.forEach((x) => { if (x.lane === basketRef.current) { scoreRef.current++; setScore(scoreRef.current); } });
        next = next.filter((x) => x.y < 88);
        if (n % 5 === 0) next.push({ id: Math.random(), lane: rand(lanes), y: 0, e: pick(["🍎", "🍇", "🍊", "🍐"]) });
        return next;
      });
    }, tick);
    return () => clearInterval(t);
  }, [tick]);
  useEffect(() => { if (score >= goal) { g.record("catch:goal", "independent", true); finish(); } }, [score]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame title="🧺 Catch the Fruit" msg={`Move the basket to catch the fruit! (${score}/${goal})`} value={score / goal}>
      <div className="relative h-80 overflow-hidden rounded-[2rem] bg-world-sun/40 shadow-soft">
        {drops.map((d) => <span key={d.id} className="absolute -translate-x-1/2 text-4xl" style={{ left: `${(d.lane + 0.5) * (100 / lanes)}%`, top: `${d.y}%` }}>{d.e}</span>)}
        {Array.from({ length: lanes }, (_, i) => (
          <button key={i} aria-label={`lane ${i + 1}`} onClick={() => setBasket(i)} className="absolute bottom-0 top-0" style={{ left: `${i * (100 / lanes)}%`, width: `${100 / lanes}%` }} />
        ))}
        <span className="pointer-events-none absolute bottom-1 -translate-x-1/2 text-6xl transition-all" style={{ left: `${(basket + 0.5) * (100 / lanes)}%` }}>🧺</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button size="xl" variant="kid" onClick={() => setBasket((b) => Math.max(0, b - 1))}>⬅️</Button>
        <Button size="xl" variant="kid" onClick={() => setBasket((b) => Math.min(lanes - 1, b + 1))}>➡️</Button>
      </div>
    </Frame>
  );
}

/* 12. Number Hop — tap numbers in order */
export function NumberHopGame({ level, onDone }: GameProps) {
  const g = useGameSupport("hop");
  const finish = useOnce(onDone);
  const n = Math.min(15, 3 + level);
  const spots = useMemo(() => shuffle(Array.from({ length: 20 }, (_, i) => i)).slice(0, n), [n]);
  const [next, setNext] = useState(1);
  const [miss, setMiss] = useState<number | null>(null);
  function tap(v: number) {
    if (v < next) return;
    if (v !== next) { setMiss(v); setTimeout(() => setMiss(null), 400); return; }
    g.say(String(v));
    if (v === n) { g.record("hop:order", "independent", true); finish(); }
    setNext(v + 1);
  }
  return (
    <Frame title="🐸 Number Hop" msg={next > n ? "Great counting!" : `Find number ${next}`} value={(next - 1) / n}>
      <div className="grid grid-cols-4 gap-2 rounded-3xl bg-world-teal/30 p-3 sm:grid-cols-5">
        {Array.from({ length: 20 }, (_, cell) => {
          const v = spots.indexOf(cell) + 1;
          if (!v) return <span key={cell} className="aspect-square" />;
          return (
            <button key={cell} onClick={() => tap(v)} className={`aspect-square rounded-full text-2xl font-bold shadow-soft ${v < next ? "bg-success text-success-foreground" : "bg-card"} ${miss === v ? "ring-4 ring-destructive" : ""}`}>{v < next ? "✓" : v}</button>
          );
        })}
      </div>
    </Frame>
  );
}

/* 13. Sadaqah Jar — add coins to a target */
export function SadaqahGame({ level, onDone }: GameProps) {
  const g = useGameSupport("sadaqah");
  const finish = useOnce(onDone);
  const rounds = 3;
  const coins = level < 4 ? [1] : level < 10 ? [1, 2] : [1, 2, 5];
  const [r, setR] = useState(0);
  const target = useMemo(() => 2 + rand(Math.min(18, 3 + level)), [r, level]);
  const [jar, setJar] = useState<number[]>([]);
  const sum = jar.reduce((a, b) => a + b, 0);
  useEffect(() => setJar([]), [r]);
  function check() {
    if (sum === target) { g.record("sadaqah:amount", "independent", true); g.say(`${target}! You gave sadaqah.`); if (r + 1 >= rounds) finish(); else setR(r + 1); }
    else g.say(sum > target ? "Too many. Take one out." : "Add more coins.");
  }
  return (
    <Frame title="🫙 Sadaqah Jar" msg={`Put exactly ${target} in the jar. Now: ${sum}`} value={r / rounds}>
      <div className="flex min-h-36 flex-wrap content-start justify-center gap-2 rounded-b-[3rem] rounded-t-xl border-4 border-primary/40 bg-card p-4">
        {jar.map((c, i) => (
          <button key={i} onClick={() => setJar(jar.filter((_, j) => j !== i))} aria-label={`remove ${c}`} className="flex size-12 items-center justify-center rounded-full bg-world-sun font-bold shadow-soft">{c}</button>
        ))}
      </div>
      <div className="flex justify-center gap-3">
        {coins.map((c) => <Button key={c} size="xl" variant="kid" className="rounded-full" onClick={() => setJar([...jar, c])}>🪙 +{c}</Button>)}
      </div>
      <Button size="xl" variant="success" className="w-full" onClick={check}>✅ Done</Button>
    </Frame>
  );
}

/* 14. Pack the Bag — follow a picture checklist */
const TRIPS: { name: string; need: It[]; not: It[] }[] = [
  { name: "the masjid", need: [["📖", "Quran"], ["📿", "prayer beads"], ["🧦", "clean socks"], ["💧", "water bottle"]], not: [["⚽", "ball"], ["🎮", "game"], ["🍭", "lollipop"]] },
  { name: "Eid", need: [["🎁", "gifts"], ["👕", "nice clothes"], ["🍬", "sweets"], ["💌", "Eid card"]], not: [["🧹", "broom"], ["🛏️", "pillow"], ["📏", "ruler"]] },
  { name: "iftar", need: [["🍉", "fruit"], ["🥛", "milk"], ["🍲", "soup"], ["🫓", "bread"]], not: [["🧸", "teddy"], ["✏️", "pencil"], ["🔦", "torch"]] },
  { name: "school", need: [["🎒", "backpack"], ["✏️", "pencil"], ["📚", "books"], ["🥪", "lunch"]], not: [["🛁", "bathtub"], ["🎈", "balloon"], ["🍳", "pan"]] },
];
export function PackGame({ level, onDone }: GameProps) {
  const g = useGameSupport("pack");
  const finish = useOnce(onDone);
  const trip = TRIPS[(level - 1) % TRIPS.length]!;
  const need = trip.need.slice(0, Math.min(4, 2 + Math.floor(level / 4)));
  const shelf = useMemo(() => shuffle([...need, ...trip.not.slice(0, Math.min(3, 1 + Math.floor(level / 3)))]), [trip, need.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [bag, setBag] = useState<string[]>([]);
  const [msg, setMsg] = useState(`Pack your bag for ${trip.name}. Look at the list!`);
  function tap(it: It) {
    if (bag.includes(it[0])) return;
    if (need.some((n) => n[0] === it[0])) {
      const b = [...bag, it[0]]; setBag(b); g.record(`pack:${it[1]}`, "independent", true); setMsg(`${it[1]} goes in!`);
      if (b.length === need.length) finish();
    } else { g.record(`pack:${it[1]}`, "independent", false); setMsg(`We don't need ${it[1]} for ${trip.name}.`); }
  }
  return (
    <Frame title="🎒 Pack the Bag" msg={msg} value={bag.length / need.length}>
      <div className="flex justify-center gap-2 rounded-2xl bg-muted p-3 text-4xl">
        {need.map((n) => <span key={n[0]} className={bag.includes(n[0]) ? "opacity-30" : ""}>{n[0]}</span>)}
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {shelf.map((it) => (
          <button key={it[0]} onClick={() => tap(it)} className={`${tile} h-24 flex-col border-transparent text-5xl ${bag.includes(it[0]) ? "opacity-20" : ""}`}>{it[0]}<span className="text-xs font-bold">{it[1]}</span></button>
        ))}
      </div>
      <div className="text-center text-6xl">🎒<span className="ml-2 text-3xl">{bag.join("")}</span></div>
    </Frame>
  );
}

/* 15. Clean the Masjid — rub away the dust */
export function CleanGame({ level, onDone }: GameProps) {
  const g = useGameSupport("clean");
  const finish = useOnce(onDone);
  const cols = 6, rows = Math.min(8, 4 + Math.floor(level / 5));
  const [dust, setDust] = useState<boolean[]>(() => Array(cols * rows).fill(true));
  const down = useRef(false);
  const left = dust.filter(Boolean).length;
  useEffect(() => { if (left === 0) { g.say("Sparkling clean! The masjid is ready."); g.record("clean:done", "independent", true); finish(); } }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const wipe = (i: number) => setDust((d) => (d[i] ? d.map((v, j) => (j === i ? false : v)) : d));
  return (
    <Frame title="🧽 Clean the Masjid" msg="Rub or tap to wipe away the dust!" value={1 - left / dust.length}>
      <div className="relative mx-auto max-w-md touch-none select-none overflow-hidden rounded-[2rem] bg-world-teal/40"
        onPointerDown={() => (down.current = true)} onPointerUp={() => (down.current = false)} onPointerLeave={() => (down.current = false)}
        onPointerMove={(e) => { if (!down.current && e.pointerType === "mouse") return; const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null; const i = el?.dataset["cell"]; if (i) wipe(Number(i)); }}>
        <div className="absolute inset-0 flex items-center justify-center text-[9rem]">🕌</div>
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {dust.map((d, i) => <div key={i} data-cell={i} onClick={() => wipe(i)} className={`aspect-square transition-opacity duration-300 ${d ? "bg-muted-foreground/70" : "opacity-0"}`} />)}
        </div>
      </div>
    </Frame>
  );
}

/* 16. Calm Breathing — hold and release */
export function BreatheGame({ level, onDone }: GameProps) {
  const g = useGameSupport("breathe");
  const finish = useOnce(onDone);
  const goal = Math.min(6, 3 + Math.floor(level / 10));
  const hold = 3000;
  const [fill, setFill] = useState(0);
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState("Press and hold the circle while you breathe in.");
  const start = useRef<number | null>(null);
  useEffect(() => {
    const t = setInterval(() => { if (start.current !== null) setFill(Math.min(1, (Date.now() - start.current) / hold)); }, 50);
    return () => clearInterval(t);
  }, []);
  function press() { start.current = Date.now(); g.say("Breathe in"); setMsg("Breathe in… slowly…"); }
  function release() {
    if (start.current === null) return;
    const f = (Date.now() - start.current) / hold; start.current = null; setFill(0);
    if (f >= 0.9) {
      const c = count + 1; setCount(c); g.say("Breathe out. SubhanAllah."); setMsg("Breathe out… SubhanAllah 💛");
      if (c >= goal) { g.record("breathe:calm", "independent", true); finish(); }
    } else setMsg("Keep holding until the circle is full.");
  }
  return (
    <Frame title="🫧 Calm Breathing" msg={`${msg} (${count}/${goal})`} value={count / goal}>
      <div className="flex justify-center py-6">
        <button onPointerDown={press} onPointerUp={release} onPointerLeave={release} onContextMenu={(e) => e.preventDefault()} aria-label="Hold to breathe"
          className="relative flex size-64 touch-none select-none items-center justify-center rounded-full bg-sky/40 shadow-soft">
          <span className="absolute rounded-full bg-primary/60 transition-all" style={{ width: `${30 + fill * 70}%`, height: `${30 + fill * 70}%` }} />
          <span className="relative text-5xl">{fill >= 0.9 ? "😌" : "🫁"}</span>
        </button>
      </div>
    </Frame>
  );
}

/* 17. Find the Qibla — rotate the arrow */
export function QiblaGame({ level, onDone }: GameProps) {
  const g = useGameSupport("qibla");
  const finish = useOnce(onDone);
  const rounds = Math.min(6, 2 + Math.floor(level / 3));
  const step = level < 6 ? 90 : 45;
  const [r, setR] = useState(0);
  const target = useMemo(() => rand(360 / step) * step, [r, step]);
  const [angle, setAngle] = useState(0);
  function check() {
    if (((angle % 360) + 360) % 360 === target) { g.record("qibla:found", "independent", true); g.say("You found the qibla!"); if (r + 1 >= rounds) finish(); else { setR(r + 1); } }
    else g.say("Turn the arrow to the Kaaba.");
  }
  const rad = ((target - 90) * Math.PI) / 180;
  return (
    <Frame title="🧭 Find the Qibla" msg="Turn the arrow so it points at the Kaaba 🕋, then tap Check." value={r / rounds}>
      <div className="relative mx-auto aspect-square w-full max-w-xs rounded-full bg-card shadow-soft">
        <span className="absolute -translate-x-1/2 -translate-y-1/2 text-5xl" style={{ left: `${50 + Math.cos(rad) * 40}%`, top: `${50 + Math.sin(rad) * 40}%` }}>🕋</span>
        <span className="absolute left-1/2 top-1/2 text-7xl transition-transform" style={{ transform: `translate(-50%,-50%) rotate(${angle}deg)` }}>⬆️</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Button size="xl" variant="kid" onClick={() => setAngle((a) => a - step)} aria-label="turn left">↺</Button>
        <Button size="xl" variant="success" onClick={check}>Check</Button>
        <Button size="xl" variant="kid" onClick={() => setAngle((a) => a + step)} aria-label="turn right">↻</Button>
      </div>
    </Frame>
  );
}

/* 18. Peek-a-Boo Doors — search behind doors */
export function DoorsGame({ level, onDone }: GameProps) {
  const g = useGameSupport("doors");
  const finish = useOnce(onDone);
  const n = Math.min(9, 3 + Math.floor(level / 2));
  const rounds = Math.min(6, 3 + Math.floor(level / 5));
  const [r, setR] = useState(0);
  const round = useMemo(() => { const items = shuffle(THINGS).slice(0, n); return { items, target: pick(items) }; }, [r, n]);
  const [open, setOpen] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => { g.say(`Find the ${round.target[1]}`); setTries(0); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  function tap(i: number) {
    if (open !== null) return;
    setOpen(i);
    if (round.items[i]![0] === round.target[0]) {
      g.record(`doors:${round.target[1]}`, tries ? "gestural" : "independent", !tries, tries + 1);
      setTimeout(() => { setOpen(null); if (r + 1 >= rounds) finish(); else setR(r + 1); }, 900);
    } else { setTries((t) => t + 1); setTimeout(() => setOpen(null), 900); }
  }
  return (
    <Frame title="🚪 Peek-a-Boo Doors" msg={`Which door hides the ${round.target[0]} ${round.target[1]}?`} value={r / rounds}>
      <div className="grid grid-cols-3 gap-3">
        {round.items.map((it, i) => (
          <button key={i} onClick={() => tap(i)} className={`flex h-28 items-center justify-center rounded-t-[2rem] rounded-b-lg border-4 text-5xl shadow-soft ${open === i ? "border-transparent bg-card" : "border-primary/40 bg-world-coral/50"}`}>
            {open === i ? it[0] : "🚪"}
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* 19. Word Builder — spell Islamic words */
const WORDS: It[] = [["🤲", "DUA"], ["🌙", "EID"], ["💛", "IMAN"], ["⏳", "SABR"], ["👋", "SALAM"], ["💧", "WUDU"], ["📖", "QURAN"], ["🕌", "MASJID"], ["🪙", "ZAKAT"], ["🌙", "RAMADAN"]];
export function SpellGame({ level, onDone }: GameProps) {
  const g = useGameSupport("spell");
  const finish = useOnce(onDone);
  const pool = WORDS.filter((w) => w[1].length <= 3 + Math.ceil(level / 3));
  const rounds = 3;
  const [r, setR] = useState(0);
  const word = useMemo(() => pick(pool), [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const tiles = useMemo(() => shuffle(word[1].split("").map((c, i) => ({ c, i }))), [word]);
  const [used, setUsed] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  useEffect(() => { setUsed([]); g.say(word[1]); }, [word]); // eslint-disable-line react-hooks/exhaustive-deps
  const typed = used.map((i) => word[1][i]).join("");
  function tap(t: { c: string; i: number }) {
    if (used.includes(t.i)) return;
    if (t.c !== word[1][used.length]) { setShake(t.i); setTimeout(() => setShake(null), 400); return; }
    const u = [...used, t.i]; setUsed(u);
    if (u.length === word[1].length) { g.record(`spell:${word[1]}`, "independent", true); g.say(`${word[1]}!`); setTimeout(() => (r + 1 >= rounds ? finish() : setR(r + 1)), 600); }
  }
  return (
    <Frame title="🔤 Word Builder" msg={`Spell ${level < 8 ? word[1] : "the word"} ${word[0]}`} value={r / rounds}>
      <div className="flex justify-center gap-2">
        {word[1].split("").map((c, i) => (
          <span key={i} className="flex size-12 items-center justify-center rounded-xl border-4 border-dashed border-primary/40 bg-card text-2xl font-bold">
            {typed[i] ?? (level < 4 ? <span className="text-muted-foreground/40">{c}</span> : "")}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {tiles.map((t) => (
          <button key={t.i} onClick={() => tap(t)} disabled={used.includes(t.i)} className={`size-16 rounded-2xl bg-accent text-3xl font-bold text-accent-foreground shadow-soft ${used.includes(t.i) ? "opacity-20" : ""} ${shake === t.i ? "ring-4 ring-destructive" : ""}`}>{t.c}</button>
        ))}
      </div>
      <Button variant="kid" className="mx-auto flex rounded-full" onClick={() => g.say(word[1].split("").join(", "))}>🔊 Hear the letters</Button>
    </Frame>
  );
}

/* 20. Light the Lanterns — logic puzzle */
export function LanternsGame({ level, onDone }: GameProps) {
  const g = useGameSupport("lanterns");
  const finish = useOnce(onDone);
  const n = level < 12 ? 3 : 4;
  const presses = Math.min(n * n - 1, 1 + Math.floor(level / 3));
  const flip = (b: boolean[], i: number) => {
    const c = [...b]; const x = i % n, y = Math.floor(i / n);
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = x + dx!, b2 = y + dy!; if (a >= 0 && b2 >= 0 && a < n && b2 < n) c[b2 * n + a] = !c[b2 * n + a]; });
    return c;
  };
  const [state, setState] = useState(() => {
    const need = shuffle(Array.from({ length: n * n }, (_, i) => i)).slice(0, presses);
    return { board: need.reduce((b, i) => flip(b, i), Array(n * n).fill(true) as boolean[]), need: new Set(need) };
  });
  const [hint, setHint] = useState<number | null>(null);
  const allOn = state.board.every(Boolean);
  useEffect(() => { if (allOn) { g.say("All the lanterns are shining!"); g.record("lanterns:solved", hint === null ? "independent" : "gestural", true); finish(); } }, [allOn]); // eslint-disable-line react-hooks/exhaustive-deps
  function tap(i: number) {
    setHint(null);
    setState((s) => { const need = new Set(s.need); if (need.has(i)) need.delete(i); else need.add(i); return { board: flip(s.board, i), need }; });
  }
  return (
    <Frame title="🏮 Light the Lanterns" msg="Tapping a lantern switches it and its neighbors. Light them all!" value={state.board.filter(Boolean).length / state.board.length}>
      <div className="mx-auto grid max-w-xs gap-2 rounded-3xl bg-foreground/80 p-3" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {state.board.map((on, i) => (
          <button key={i} onClick={() => tap(i)} aria-label={`lantern ${i + 1} ${on ? "on" : "off"}`}
            className={`flex aspect-square items-center justify-center rounded-2xl text-4xl transition ${on ? "bg-world-sun" : "bg-muted/30 grayscale"} ${hint === i ? "ring-4 ring-success" : ""}`}>🏮</button>
        ))}
      </div>
      <Button variant="kid" className="mx-auto flex rounded-full" onClick={() => setHint([...state.need][0] ?? null)}>💡 Hint</Button>
    </Frame>
  );
}
