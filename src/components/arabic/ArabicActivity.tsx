import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { prepareSpeech, speak, speakNow, stopSpeaking } from "@/lib/speech";
import {
  ACTIVITY_INFO, CHECK_KEY, FONTS, LETTERS, NON_CONNECTORS, POSITIONS, READING, VOCAB,
  connectsForward, form, letter, levelLessonId, scoreCheck,
  type ActivityKind, type ArabicConfig, type Level, type Position, type ReadItem, type Word,
} from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mascot";
import { cn } from "@/lib/utils";

type P = "independent" | "visual" | "gestural";
type Rec = (key: string, correct: boolean, prompt: P, opportunities?: number) => void;
export type Env = { cfg: ArabicConfig; quiet: boolean; reduced: boolean; record: Rec };

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; };
const pickN = <T,>(a: T[], n: number) => shuffle(a).slice(0, n);
const POS_LABEL: Record<Position, string> = { isolated: "Alone", beginning: "Start", middle: "Middle", end: "End" };

export function Ar({ children, font = 0, size = "text-6xl", className }: { children: ReactNode; font?: number; size?: string | undefined; className?: string | undefined }) {
  return <span dir="rtl" lang="ar" className={cn("leading-[1.6]", size, className)} style={{ fontFamily: FONTS[font % FONTS.length]!.family }}>{children}</span>;
}
const sayAr = (env: Env, t: string) => { if (!env.quiet) speak(t, "ar"); };
const sayEn = (env: Env, t: string) => { if (!env.quiet) speak(t); };

// ---------------- Generic choice rounds (several activities share the trial runner) ----------------
type Opt = { id: string; node: ReactNode; label: string };
type Trial = { key: string; prompt: string; stim?: ReactNode; audio?: { text: string; lang: "ar" | "en" }; caption?: string; options: Opt[]; answer: string };

function ChoiceRound({ trials, env, onFinish, assess }: { trials: Trial[]; env: Env; onFinish: (r: { correct: boolean; prompt: P }[]) => void; assess?: boolean }) {
  const [i, setI] = useState(0);
  const [prompt, setPrompt] = useState<P>("independent");
  const [wrong, setWrong] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  const results = useRef<{ correct: boolean; prompt: P }[]>([]);
  const t = trials[i];
  useEffect(() => {
    setPrompt("independent"); setWrong([]); setOk(false);
    if (t?.audio) (t.audio.lang === "ar" ? sayAr : sayEn)(env, t.audio.text);
    return () => stopSpeaking();
  }, [i, env.quiet]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const next = trials[i + 1]?.audio;
    if (!env.quiet && next) void prepareSpeech(next.text, next.lang);
  }, [i, env.quiet, trials[i + 1]?.audio?.text, trials[i + 1]?.audio?.lang]);
  if (!t) return null;
  const choose = (o: Opt) => {
    if (ok) return;
    if (o.id === t.answer) {
      setOk(true);
      const r = { correct: wrong.length === 0, prompt };
      results.current.push(r);
      env.record(t.key, r.correct, prompt, wrong.length + 1);
      sayEn(env, assess ? "Okay!" : "Yes! Great job.");
      setTimeout(() => (i + 1 < trials.length ? setI(i + 1) : onFinish(results.current)), assess ? 500 : 900);
    } else {
      setWrong((w) => [...w, o.id]);
      setPrompt("gestural");
      if (!assess) sayEn(env, "Good try. Look again.");
    }
  };
  const hinted = prompt !== "independent";
  return (
    <div className="space-y-4">
      <p className="text-center text-sm font-bold text-muted-foreground">{i + 1} / {trials.length}</p>
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-card p-5 shadow-soft">
        <p className="text-center text-lg font-bold">{t.prompt}</p>
        {t.stim}
        {t.audio && <Button variant="outline" className="rounded-full" onClick={() => { if (t.audio) speakNow(t.audio.text, t.audio.lang); }}>🔊 Hear it again</Button>}
        {t.caption && <p className="text-sm text-muted-foreground">Caption: {t.caption}</p>}
      </div>
      <div className={cn("grid gap-3", t.options.length > 3 ? "grid-cols-2 sm:grid-cols-4" : t.options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {t.options.map((o) => (
          <button key={o.id} type="button" aria-label={o.label} disabled={(env.cfg && wrong.includes(o.id)) || ok}
            onClick={() => choose(o)}
            className={cn("flex min-h-28 items-center justify-center rounded-3xl border-4 border-transparent bg-card p-3 shadow-soft transition-all active:scale-95",
              wrong.includes(o.id) && "opacity-25",
              hinted && o.id === t.answer && !ok && "border-primary ring-4 ring-primary/30",
              ok && o.id === t.answer && "border-success bg-success/15")}>
            {o.node}
          </button>
        ))}
      </div>
      {!ok && prompt === "independent" && (
        <div className="flex justify-center"><Button variant="ghost" className="rounded-full" onClick={() => setPrompt("visual")}>💡 Show me a hint</Button></div>
      )}
    </div>
  );
}

function letterOpt(ch: string, font = 0, size?: string | undefined): Opt { return { id: ch, node: <Ar font={font} size={size}>{ch}</Ar>, label: letter(ch)?.name ?? ch }; }
function withAnswer(answer: string, pool: string[], n: number) { return shuffle([answer, ...pickN(pool.filter((p) => p !== answer), n - 1)]); }

function buildTrials(kind: ActivityKind, level: Level, cfg: ArabicConfig, count: number): Trial[] {
  const n = cfg.choices;
  const big = cfg.bigLetters ? "text-8xl" : "text-6xl";
  const all = LETTERS.map((l) => l.ch);
  const pool = [...level.letters, ...level.review];
  const reading = level.reading ? READING[level.reading]!.items : [];
  const words = level.words ?? [];
  const out: Trial[] = [];
  for (let k = 0; k < count; k++) {
    switch (kind) {
      case "listen": case "review": {
        const src = kind === "review" ? (level.review.length ? level.review : level.letters) : level.letters;
        const ch = src[k % src.length]!;
        const L = letter(ch);
        const opts = withAnswer(ch, kind === "review" ? [...level.review, ...level.letters] : pool.length > 2 ? pool : all, n);
        out.push({ key: `${kind}:${ch}`, prompt: kind === "review" ? `Which one is ${L.name}?` : "Listen. Which letter is it?", audio: { text: L.arName, lang: "ar" }, caption: L.name, options: opts.map((c) => letterOpt(c, 0, big)), answer: ch });
        break;
      }
      case "context": {
        const ch = level.letters[k % level.letters.length]!;
        const font = 1 + (k % 3);
        const opts = withAnswer(ch, pool.length > 2 ? pool : all, n);
        const colors = ["text-primary", "text-foreground", "text-accent-foreground", "text-success"];
        out.push({ key: `context:${ch}:${FONTS[font]!.id}`, prompt: `This is ${letter(ch).name}. Find it in a new style!`, stim: <Ar>{ch}</Ar>,
          options: opts.map((c, j) => ({ id: c, node: <Ar font={font} size={j % 2 ? "text-5xl" : "text-7xl"} className={colors[(j + k) % colors.length]}>{c}</Ar>, label: letter(c).name })), answer: ch });
        break;
      }
      case "forms": {
        const ch = level.letters[k % level.letters.length]!;
        const pos = (level.id === "f1" ? (["beginning", "isolated"] as Position[]) : level.id === "f2" ? (["middle", "end"] as Position[]) : POSITIONS.slice(1))[k % 2 === 0 ? 0 : 1] ?? "beginning";
        const target = pos === "isolated" ? "beginning" : pos;
        const forms = POSITIONS.map((p) => ({ p, f: form(ch, p) }));
        const uniq = forms.filter((x, j) => forms.findIndex((y) => y.f === x.f) === j);
        const ans = uniq.find((x) => x.f === form(ch, target))!;
        const others = level.letters.filter((c) => c !== ch).slice(0, 3).map((c) => ({ p: target, f: form(c, target) }));
        const opts = shuffle([ans, ...shuffle([...uniq.filter((x) => x !== ans), ...others]).slice(0, n - 1)]);
        out.push({ key: `forms:${ch}:${target}`, prompt: `Which is the ${POS_LABEL[target].toLowerCase()} shape of ${letter(ch).name}?`, stim: <Ar size={big}>{ch}</Ar>,
          options: opts.map((x, j) => ({ id: `${j}-${x.f}`, node: <Ar size={big}>{x.f}</Ar>, label: x.f })), answer: "" });
        out[out.length - 1]!.answer = `${opts.indexOf(ans)}-${ans.f}`;
        break;
      }
      case "build-form": {
        const ch = level.letters[k % level.letters.length]!;
        const fwd = connectsForward(ch);
        const choices = (fwd ? POSITIONS.slice(1) : (["isolated", "end"] as Position[]));
        const pos = choices[k % choices.length]!;
        out.push({ key: `build-form:${ch}:${pos}`, prompt: `Where in a word does ${letter(ch).name} look like this?`, stim: <Ar size={big}>{form(ch, pos)}</Ar>,
          options: (fwd ? POSITIONS.slice(1) : (["isolated", "end"] as Position[])).map((p) => ({ id: p, node: <span className="text-xl font-bold">{POS_LABEL[p]}</span>, label: POS_LABEL[p] })), answer: pos });
        break;
      }
      case "read": {
        if (words.length) {
          const w = words[k % words.length]!;
          const opts = shuffle([w, ...pickN(words.filter((x) => x !== w), n - 1)]);
          out.push({ key: `read:${w.plain}`, prompt: "Read the word. How does it sound?", stim: <Ar size={big}>{w.ar}</Ar>, options: opts.map((x) => ({ id: x.plain, node: <span className="text-xl font-bold">{x.translit}</span>, label: x.translit })), answer: w.plain });
        } else {
          const it = reading[k % reading.length]!;
          const opts = shuffle([it, ...pickN(reading.filter((x) => x !== it), n - 1)]);
          out.push({ key: `read:${it.ar}`, prompt: "Read it. How does it sound?", stim: <Ar size={big}>{it.ar}</Ar>, options: opts.map((x) => ({ id: x.ar, node: <span className="text-xl font-bold">{x.translit}</span>, label: x.translit })), answer: it.ar });
        }
        break;
      }
      case "vowel-listen": {
        const it = reading[k % reading.length]!;
        const opts = shuffle([it, ...pickN(reading.filter((x) => x !== it), n - 1)]);
        out.push({ key: `vowel-listen:${it.ar}`, prompt: "Listen. Which one did you hear?", audio: { text: it.say, lang: "ar" }, caption: it.translit, options: opts.map((x) => ({ id: x.ar, node: <Ar size={big}>{x.ar}</Ar>, label: x.translit })), answer: it.ar });
        break;
      }
      case "missing": {
        const src = reading.filter((r) => r.parts);
        const it = src[k % src.length]!;
        const gap = k % it.parts!.length;
        const ans = it.parts![gap]!;
        const opts = withAnswer(ans, [...new Set([...src.flatMap((r) => r.parts!), "ب", "ن", "ل"])], n);
        out.push({ key: `missing:${it.ar}:${gap}`, prompt: `Which letter is missing from "${it.translit}"${it.emoji ? ` ${it.emoji}` : ""}?`,
          stim: <div dir="rtl" className="flex gap-2">{it.parts!.map((p, j) => <span key={j} className={cn("flex h-20 w-16 items-center justify-center rounded-2xl bg-muted", j === gap && "border-4 border-dashed border-primary")}>{j === gap ? <span className="text-3xl font-bold text-primary">?</span> : <Ar size="text-4xl">{p}</Ar>}</span>)}</div>,
          options: opts.map((c) => ({ id: c, node: <Ar size={big}>{c}</Ar>, label: letter(c)?.name ?? c })), answer: ans });
        break;
      }
      case "meaning": case "picture": {
        const list: { ar: string; key: string; meaning: string; emoji: string }[] = words.length
          ? words.map((w) => ({ ar: w.ar, key: w.plain, meaning: w.meaning, emoji: w.emoji }))
          : reading.filter((r) => r.meaning).map((r) => ({ ar: r.ar, key: r.ar, meaning: r.meaning!, emoji: r.emoji! }));
        const w = list[k % list.length]!;
        const opts = shuffle([w, ...pickN(list.filter((x) => x !== w), n - 1)]);
        out.push({ key: `${kind}:${w.key}`, prompt: kind === "meaning" ? "What does this word mean?" : "Which picture matches the word?", stim: <Ar size={big}>{w.ar}</Ar>,
          options: opts.map((x) => ({ id: x.key, node: kind === "meaning" ? <span className="text-center text-lg font-bold">{x.meaning}</span> : <span className="text-6xl">{x.emoji}</span>, label: kind === "meaning" ? x.meaning : x.meaning })), answer: w.key });
        break;
      }
      default: break;
    }
  }
  return out;
}

function checkTrials(level: Level, cfg: ArabicConfig): Trial[] {
  const kinds: ActivityKind[] =
    level.stage === "letters" ? ["listen", "context"]
    : level.stage === "forms" ? (level.id === "f3" ? ["build-form"] : ["forms", "build-form"])
    : level.stage === "reading" ? (level.activities.includes("vowel-listen") ? ["vowel-listen", "read"] : level.activities.includes("picture") ? ["read", "picture"] : ["read", "missing"])
    : ["meaning", "read", "picture"];
  const per = Math.ceil(cfg.checkTrials / kinds.length);
  const all = kinds.flatMap((k) => buildTrials(k, level, cfg, per).map((t) => ({ ...t, key: `check:${t.key.split(":").slice(1).join(":")}:${k}` })));
  return shuffle(all).slice(0, cfg.checkTrials);
}

// ---------------- Distinct mechanics ----------------
function Learn({ level, env, onFinish }: { level: Level; env: Env; onFinish: () => void }) {
  const reading = level.reading ? READING[level.reading] : null;
  return (
    <div className="space-y-4">
      {reading && <Mascot size={64} say={reading.demo} />}
      {level.stage === "letters" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {level.letters.map((ch) => {
            const L = letter(ch);
            return (
              <button key={ch} type="button" onClick={() => { sayAr(env, L.arName); }} className="flex flex-col items-center gap-2 rounded-3xl bg-card p-6 shadow-soft active:scale-95">
                <Ar size={env.cfg.bigLetters ? "text-9xl" : "text-8xl"}>{ch}</Ar>
                <span className="text-2xl font-bold">{L.name}</span>
                <span className="text-sm text-muted-foreground">Sound: “{L.sound}” · tap to hear 🔊</span>
                <div className="mt-2 flex gap-2">{FONTS.map((f, j) => <Ar key={f.id} font={j} size="text-3xl" className="rounded-xl bg-muted px-3">{ch}</Ar>)}</div>
              </button>
            );
          })}
        </div>
      )}
      {level.stage === "forms" && (
        <div className="space-y-3">
          <Mascot size={64} say={level.id === "f3" ? "Six letters never hold the next letter's hand: ا د ذ ر ز و. All the others do!" : "Letters change shape depending on where they are in a word."} />
          <div className="overflow-x-auto rounded-3xl bg-card p-4 shadow-soft">
            <table className="w-full text-center">
              <thead><tr className="text-sm text-muted-foreground">{POSITIONS.map((p) => <th key={p} className="p-2">{POS_LABEL[p]}</th>)}<th className="p-2">Name</th></tr></thead>
              <tbody>{level.letters.slice(0, 8).map((ch) => (
                <tr key={ch} className="border-t" onClick={() => sayAr(env, letter(ch).arName)}>
                  {POSITIONS.map((p) => <td key={p} className="p-1"><Ar size="text-4xl">{form(ch, p)}</Ar></td>)}
                  <td className="p-1 text-sm font-bold">{letter(ch).name}{NON_CONNECTORS.includes(ch) && <span className="block text-xs text-muted-foreground">doesn't join forward</span>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
      {reading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {reading.items.map((it) => (
            <button key={it.ar} type="button" onClick={() => sayAr(env, it.say)} className="flex flex-col items-center rounded-3xl bg-card p-4 shadow-soft active:scale-95">
              <Ar size="text-5xl">{it.ar}</Ar>
              {it.parts && <span dir="rtl" className="text-sm text-muted-foreground"><Ar size="text-lg">{it.parts.join(" + ")}</Ar></span>}
              <span className="font-bold">{it.translit}{it.emoji ? ` ${it.emoji}` : ""}</span>
            </button>
          ))}
        </div>
      )}
      <Button size="xl" variant="kid" className="w-full" onClick={() => { env.record("learn:seen", true, "independent"); onFinish(); }}>I'm ready to practice ▶</Button>
    </div>
  );
}

function LearnWords({ level, env, onFinish }: { level: Level; env: Env; onFinish: () => void }) {
  return (
    <div className="space-y-3">
      {(level.words ?? []).map((w) => (
        <div key={w.plain} className="rounded-3xl bg-card p-4 shadow-soft">
          <button type="button" className="flex w-full items-center gap-4 text-left" onClick={() => sayAr(env, w.ar)}>
            <span className="text-5xl">{w.emoji}</span>
            <div className="flex-1"><p className="text-xl font-bold">{w.meaning}</p><p className="text-sm text-muted-foreground">Say: {w.translit} · tap to hear 🔊</p></div>
            <Ar size="text-5xl">{w.ar}</Ar>
          </button>
          {w.ref && (
            <button type="button" className="mt-3 w-full rounded-2xl bg-secondary/60 p-3 text-center" onClick={() => sayAr(env, w.ref!.text)}>
              <Ar size="text-2xl">{w.ref.text}</Ar>
              <p className="text-xs text-muted-foreground">In the Quran: Surah {w.ref.surah} ({w.ref.ayah})</p>
            </button>
          )}
        </div>
      ))}
      <Button size="xl" variant="kid" className="w-full" onClick={() => { env.record("learn-word:seen", true, "independent"); onFinish(); }}>I'm ready to practice ▶</Button>
    </div>
  );
}

/** Tap a letter on the right, then its twin on the left. */
function MatchPairs({ level, env, onFinish }: { level: Level; env: Env; onFinish: () => void }) {
  const items = useMemo(() => [...level.letters, ...pickN(level.review, Math.max(0, env.cfg.choices - level.letters.length))].slice(0, Math.max(2, env.cfg.choices)), [level, env.cfg.choices]);
  const right = useMemo(() => shuffle(items), [items]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const errs = useRef(0);
  return (
    <div className="space-y-3">
      <p className="text-center text-sm text-muted-foreground">Tap a letter, then tap the same letter on the other side.</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">{items.map((ch) => (
          <button key={ch} type="button" disabled={done.includes(ch)} onClick={() => setSel(ch)} aria-label={letter(ch).name}
            className={cn("flex h-24 w-full items-center justify-center rounded-3xl bg-card shadow-soft", sel === ch && "ring-4 ring-primary", done.includes(ch) && "bg-success/20")}><Ar>{ch}</Ar></button>
        ))}</div>
        <div className="space-y-3">{right.map((ch) => (
          <button key={ch} type="button" disabled={done.includes(ch) || !sel} aria-label={letter(ch).name}
            onClick={() => {
              if (!sel) return;
              if (ch === sel) {
                env.record(`match:${ch}`, errs.current === 0, "independent");
                errs.current = 0;
                const d = [...done, ch]; setDone(d); setSel(null); sayAr(env, letter(ch).arName);
                if (d.length === items.length) setTimeout(onFinish, 700);
              } else { errs.current++; sayEn(env, "Not the same. Try again."); }
            }}
            className={cn("flex h-24 w-full items-center justify-center rounded-3xl bg-secondary shadow-soft disabled:opacity-60", done.includes(ch) && "bg-success/20")}><Ar font={1}>{ch}</Ar></button>
        ))}</div>
      </div>
    </div>
  );
}

/** Find every copy of the target in a busy grid. */
function Hunt({ targets, distractors, render, label, env, kind, onFinish }: { targets: string[]; distractors: string[]; render: (s: string) => ReactNode; label: (s: string) => string; env: Env; kind: string; onFinish: () => void }) {
  const [round, setRound] = useState(0);
  const target = targets[round]!;
  const grid = useMemo(() => shuffle([...Array(4).fill(target), ...Array.from({ length: 8 }, () => distractors[Math.floor(Math.random() * distractors.length)]!)]).map((v, i) => ({ v, i })), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  useEffect(() => { setFound([]); setWrong([]); sayEn(env, `Find every ${label(target)}`); }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const need = grid.filter((g) => g.v === target).length;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-3 rounded-3xl bg-card p-3 shadow-soft">
        <span className="font-bold">Find every</span>{render(target)}<span className="text-sm text-muted-foreground">({found.length}/{need})</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {grid.map((g) => (
          <button key={g.i} type="button" disabled={found.includes(g.i) || wrong.includes(g.i)} aria-label={label(g.v)}
            onClick={() => {
              if (g.v === target) {
                const f = [...found, g.i]; setFound(f);
                if (f.length === need) {
                  env.record(`${kind}:${target}`, wrong.length === 0, "independent", f.length + wrong.length);
                  setTimeout(() => (round + 1 < targets.length ? setRound(round + 1) : onFinish()), 600);
                }
              } else setWrong((w) => [...w, g.i]);
            }}
            className={cn("flex h-20 items-center justify-center rounded-2xl bg-card shadow-soft transition-all", found.includes(g.i) && "bg-success/25 ring-4 ring-success", wrong.includes(g.i) && "opacity-30")}
            style={{ transform: env.reduced ? undefined : `rotate(${(g.i % 3) * 4 - 4}deg)` }}>
            {render(g.v)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Memory({ items, render, env, kind, onFinish }: { items: string[]; render: (s: string, side: number) => ReactNode; env: Env; kind: string; onFinish: () => void }) {
  const cards = useMemo(() => shuffle(items.flatMap((v) => [{ v, k: `${v}-a`, side: 0 }, { v, k: `${v}-b`, side: 1 }])), [items]);
  const [open, setOpen] = useState<string[]>([]);
  const [got, setGot] = useState<string[]>([]);
  const misses = useRef(0);
  return (
    <div className={cn("grid gap-3", cards.length > 6 ? "grid-cols-4" : "grid-cols-3")}>
      {cards.map((c) => {
        const shown = open.includes(c.k) || got.includes(c.v);
        return (
          <button key={c.k} type="button" aria-label={shown ? c.v : "Hidden card"}
            className={cn("flex h-24 items-center justify-center rounded-3xl shadow-soft transition-all", shown ? "bg-card" : "bg-primary/80 text-4xl", got.includes(c.v) && "bg-success/20")}
            onClick={() => {
              if (shown || open.length === 2) return;
              const nxt = [...open, c.k]; setOpen(nxt);
              if (nxt.length === 2) {
                const [a, b] = nxt.map((k) => cards.find((x) => x.k === k)!.v);
                if (a === b) {
                  env.record(`${kind}:${a}`, misses.current === 0, "independent"); misses.current = 0;
                  const g = [...got, a!]; setGot(g); setOpen([]);
                  if (g.length === items.length) setTimeout(onFinish, 700);
                } else { misses.current++; setTimeout(() => setOpen([]), 900); }
              }
            }}>
            {shown ? render(c.v, c.side) : "⭐"}
          </button>
        );
      })}
    </div>
  );
}

/** One letter at a time — tap the right bin. */
function SortConnect({ level, env, onFinish }: { level: Level; env: Env; onFinish: () => void }) {
  const queue = useMemo(() => shuffle(level.letters), [level]);
  const [i, setI] = useState(0);
  const [hint, setHint] = useState(false);
  const [errors, setErrors] = useState(0);
  const ch = queue[i];
  if (!ch) return null;
  const answer = connectsForward(ch) ? "yes" : "no";
  const pick = (b: "yes" | "no") => {
    if (b === answer) {
      env.record(`sort-connect:${ch}`, errors === 0, hint ? "visual" : errors ? "gestural" : "independent");
      setErrors(0); setHint(false);
      sayEn(env, b === "yes" ? "Yes, it holds the next letter's hand." : "Right, it never holds the next letter's hand.");
      i + 1 < queue.length ? setI(i + 1) : setTimeout(onFinish, 600);
    } else { setErrors((e) => e + 1); setHint(true); }
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center rounded-3xl bg-card p-5 shadow-soft">
        <Ar size="text-8xl">{ch}</Ar>
        <p className="font-bold">{letter(ch).name}</p>
        {hint && <p className="text-sm text-muted-foreground">In a word it looks like: <Ar size="text-3xl">{`${ch}ب`}</Ar></p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => pick("yes")} className={cn("min-h-32 rounded-3xl bg-success/20 p-4 text-lg font-bold shadow-soft", hint && answer === "yes" && "ring-4 ring-primary")}>🤝 Holds the next letter's hand</button>
        <button type="button" onClick={() => pick("no")} className={cn("min-h-32 rounded-3xl bg-accent/40 p-4 text-lg font-bold shadow-soft", hint && answer === "no" && "ring-4 ring-primary")}>🙅 Never holds the next letter</button>
      </div>
      <p className="text-center text-sm text-muted-foreground">{i + 1} / {queue.length}</p>
    </div>
  );
}

/** Tap letter tiles in order; the word joins up live so the child sees real shaping. */
function Build({ items, env, onFinish }: { items: ReadItem[]; env: Env; onFinish: () => void }) {
  const list = useMemo(() => pickN(items.filter((x) => x.parts), Math.min(4, items.length)), [items]);
  const [i, setI] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const errors = useRef(0);
  const it = list[i];
  const tiles = useMemo(() => (it ? shuffle(it.parts!.map((p, k) => ({ p, k }))) : []), [it]);
  const [used, setUsed] = useState<number[]>([]);
  useEffect(() => { setBuilt([]); setUsed([]); errors.current = 0; }, [i]);
  if (!it) return null;
  const nextNeeded = it.parts![built.length];
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-card p-5 shadow-soft">
        <p className="font-bold">Build: “{it.translit}” {it.emoji}</p>
        <div className="flex min-h-24 min-w-48 items-center justify-center rounded-2xl border-4 border-dashed border-primary/40 px-4">
          <Ar size="text-6xl">{built.join("") || "…"}</Ar>
        </div>
        <p className="text-xs text-muted-foreground">Arabic goes right ← left. Watch the letters join!</p>
      </div>
      <div dir="rtl" className="flex flex-wrap justify-center gap-3">
        {tiles.map((t) => (
          <button key={t.k} type="button" disabled={used.includes(t.k)} aria-label={letter(t.p)?.name ?? t.p}
            className={cn("flex h-24 w-20 items-center justify-center rounded-3xl bg-card shadow-soft transition-all disabled:opacity-20", shake === t.k && !env.reduced && "animate-wiggle")}
            onClick={() => {
              if (t.p === nextNeeded) {
                const b = [...built, t.p]; setBuilt(b); setUsed((u) => [...u, t.k]);
                if (b.length === it.parts!.length) {
                  env.record(`build:${it.ar}`, errors.current === 0, "independent", it.parts!.length + errors.current);
                  sayAr(env, it.say);
                  setTimeout(() => (i + 1 < list.length ? setI(i + 1) : onFinish()), 1200);
                }
              } else { errors.current++; setShake(t.k); setTimeout(() => setShake(null), 500); }
            }}>
            <Ar size="text-5xl">{t.p}</Ar>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------- Activity switch ----------------
export function ArabicActivity({ kind, level, env, onFinish }: { kind: ActivityKind; level: Level; env: Env; onFinish: (summary?: { pct: number; passed: boolean }) => void }) {
  const info = ACTIVITY_INFO[kind];
  const trials = useMemo(() => (kind === "check" ? checkTrials(level, env.cfg) : buildTrials(kind, level, env.cfg, 5)), [kind, level, env.cfg]);
  let body: ReactNode;
  const words = level.words ?? [];
  const readItems = level.reading ? READING[level.reading]!.items : [];
  switch (kind) {
    case "learn": body = <Learn level={level} env={env} onFinish={() => onFinish()} />; break;
    case "learn-word": body = <LearnWords level={level} env={env} onFinish={() => onFinish()} />; break;
    case "match": body = <MatchPairs level={level} env={env} onFinish={() => onFinish()} />; break;
    case "hunt": {
      const look = LETTERS.map((l) => l.ch).filter((c) => !level.letters.includes(c));
      body = <Hunt targets={level.letters} distractors={[...look.slice(0, 6), ...level.review.slice(-4), ...level.letters]} render={(s) => <Ar size="text-4xl">{s}</Ar>} label={(s) => letter(s).name} env={env} kind="hunt" onFinish={() => onFinish()} />;
      break;
    }
    case "word-hunt": {
      const others = VOCAB.flat().map((w) => w.plain).filter((p) => !words.some((w) => w.plain === p));
      body = <Hunt targets={pickN(words.map((w) => w.plain), 2)} distractors={[...others, ...words.map((w) => w.plain)]} render={(s) => <Ar size="text-2xl">{s}</Ar>} label={(s) => VOCAB.flat().find((w) => w.plain === s)?.translit ?? s} env={env} kind="word-hunt" onFinish={() => onFinish()} />;
      break;
    }
    case "memory": {
      if (words.length) {
        const ws = words.slice(0, Math.max(2, env.cfg.choices));
        body = <Memory items={ws.map((w) => w.plain)} env={env} kind="memory" onFinish={() => onFinish()} render={(s, side) => { const w = ws.find((x) => x.plain === s)!; return side ? <span className="text-5xl">{w.emoji}</span> : <Ar size="text-3xl">{w.ar}</Ar>; }} />;
      } else {
        const its = [...level.letters, ...pickN(level.review, 1)].slice(0, Math.max(2, env.cfg.choices));
        body = <Memory items={its} env={env} kind="memory" onFinish={() => onFinish()} render={(s, side) => <Ar font={side ? 2 : 0} size="text-5xl">{s}</Ar>} />;
      }
      break;
    }
    case "sort-connect": case "sort-letters": body = <SortConnect level={level} env={env} onFinish={() => onFinish()} />; break;
    case "build": body = <Build items={readItems} env={env} onFinish={() => onFinish()} />; break;
    default:
      body = (
        <ChoiceRound trials={trials} env={env} assess={kind === "check"}
          onFinish={(r) => {
            if (kind !== "check") return onFinish();
            const s = scoreCheck(r, env.cfg);
            env.record(CHECK_KEY.replace("arabic:", ""), s.passed, "independent", s.pct);
            onFinish(s);
          }} />
      );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-4xl">{info.emoji}</span>
        <div>
          <h2 className="text-2xl font-bold">{info.title}</h2>
          {kind === "check" && <p className="text-sm text-muted-foreground">{env.cfg.checkTrials} questions · pass at {env.cfg.passPct}%. Take a break any time — you can try again later.</p>}
        </div>
      </div>
      {body}
    </div>
  );
}

/** Background recorder: every response becomes an attempt row, nothing shown to the child. */
export function makeRecorder(childId: string, levelId: string, sessionId: string): Rec {
  let idx = 0;
  return (key, correct, prompt, opportunities = 1) => {
    void supabase.from("attempts").insert({
      child_id: childId, lesson_id: levelLessonId(levelId), session_id: sessionId, step_index: idx++,
      step_key: `arabic:${key}`, prompt_level: prompt, correct, opportunities,
    });
  };
}
export type { Word };
