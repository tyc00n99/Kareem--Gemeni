import { deriveExperience } from "@/lib/experience";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, LoaderCircle, Pause, Play, SlidersHorizontal, Square, Volume2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Lesson } from "@/lib/content";
import { SECTIONS } from "@/lib/content";
import type { Prompt } from "@/lib/aba";
import { isMastered, summarizeSessions, type Attempt } from "@/lib/mastery";
import {
  getServerVoiceState,
  getVoiceState,
  prepareSpeech,
  speak,
  speakNow,
  speakStep,
  stopSpeaking,
  subscribeVoice,
} from "@/lib/speech";
import { getClipVolume } from "@/lib/voice";
import {
  adventureFor, storyStepKey, withChoiceCount,
  type Interaction, type Item,
} from "@/lib/story-adventures";
import { useAttempts, useAwardToken, useChildSettings, useLearningProfile } from "@/hooks/use-kid";
import { useMe } from "@/hooks/use-me";
import { cn } from "@/lib/utils";
import { storyBackdrop } from "@/lib/story-backdrops";
import { SteppingStonePath, type PathCharacter } from "@/components/wudu/SteppingStonePath";
import { CalmAnimatedArt } from "@/components/calm/CalmAnimatedArt";
import { CalmFinishScreen } from "@/components/calm/CalmFinishScreen";
import {
  resolveSectionFinishArt,
  resolveStoryBackdropVideo,
  resolveStoryMotionOverlay,
  sectionDestinationLabel,
} from "@/components/calm/section-art";
import { toast } from "sonner";
import "@/components/wudu/wudu.css";

export type Result = { correct: boolean; prompt: Prompt; tries: number };
type Ctx = { say: (t: string) => void; reduced: boolean; waitSec: number; errorless: boolean; choices: number; hintNow: number };
type Props<K extends Interaction["kind"]> = { x: Extract<Interaction, { kind: K }>; ctx: Ctx; onDone: (r: Result) => void };

/** Prompting for one interaction: independent until the wait time passes, a wrong try, or Hint. */
function usePrompt(key: string, ctx: Ctx) {
  const [hint, setHint] = useState(false);
  const [tries, setTries] = useState(0);
  const [errors, setErrors] = useState(0);
  useEffect(() => {
    setHint(false); setTries(0); setErrors(0);
    const t = setTimeout(() => setHint(true), ctx.waitSec * 1000);
    return () => clearTimeout(t);
  }, [key, ctx.waitSec]);
  useEffect(() => { if (ctx.hintNow) setHint(true); }, [ctx.hintNow]);
  return {
    hint,
    miss: () => { setTries((n) => n + 1); setErrors((n) => n + 1); setHint(true); },
    result: (): Result => ({ correct: errors === 0, prompt: hint ? "gestural" : "independent", tries: tries + 1 }),
  };
}

function Tile({ item, onClick, hinted, faded, done, big, className, children, hideLabel }: { hideLabel?: boolean; item: Item; onClick?: () => void; hinted?: boolean; faded?: boolean; done?: boolean; big?: boolean; className?: string; children?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={faded || done}
      aria-label={item.label}
      className={cn(
        "wudu-focus calm-interactive-card flex min-h-28 flex-col items-center justify-center gap-1 rounded-3xl border-2 border-[var(--wudu-border)] bg-[var(--wudu-surface)] p-3 shadow-soft transition-all",
        hinted && "border-[var(--wudu-water)] ring-4 ring-[var(--wudu-water)]/30",
        faded && "opacity-25",
        done && "border-[var(--wudu-sage)] bg-[var(--wudu-sage-soft)]",
        className,
      )}
    >
      <span className={big ? "text-6xl" : "text-5xl"}>{item.emoji}</span>
      {!hideLabel && <span className="text-center text-sm font-bold leading-tight">{item.label}</span>}
      {children}
    </button>
  );
}

function useWrong(errorless: boolean) {
  const [wrong, setWrong] = useState<string[]>([]);
  return { faded: (id: string) => errorless && wrong.includes(id), add: (id: string) => setWrong((w) => [...w, id]), reset: () => setWrong([]) };
}

// ---------- Pick / Next ----------
function PickChoices({ x, ctx, onDone, answer, choices }: { x: Interaction; ctx: Ctx; onDone: (r: Result) => void; answer: Item; choices: Item[] }) {
  const p = usePrompt(x.id, ctx);
  const w = useWrong(ctx.errorless);
  const [ok, setOk] = useState(false);
  const list = useMemo(() => withChoiceCount(answer, choices, ctx.choices), [answer, choices, ctx.choices]);
  return (
    <div className={cn("grid gap-3", list.length > 3 ? "grid-cols-2 sm:grid-cols-4" : list.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {list.map((c) => (
        <Tile
          key={c.id} item={c} hinted={p.hint && c.id === answer.id && !ok} faded={w.faded(c.id)} done={ok && c.id === answer.id}
          onClick={() => {
            if (ok) return;
            if (c.id === answer.id) { setOk(true); ctx.say(`Yes! ${answer.label}.`); onDone(p.result()); }
            else { p.miss(); w.add(c.id); ctx.say("Good try. Look again."); }
          }}
        />
      ))}
    </div>
  );
}
function Pick({ x, ctx, onDone }: Props<"pick">) { return <PickChoices x={x} ctx={ctx} onDone={onDone} answer={x.answer} choices={x.choices} />; }
function Next({ x, ctx, onDone }: Props<"next">) { return <PickChoices x={x} ctx={ctx} onDone={onDone} answer={x.answer} choices={x.choices} />; }

// ---------- Place (drag into scene, or tap) ----------
function Place({ x, ctx, onDone }: Props<"place">) {
  const p = usePrompt(x.id, ctx);
  const w = useWrong(ctx.errorless);
  const zone = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState(false);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; sx: number; sy: number } | null>(null);
  const dragRef = useRef<typeof drag>(null);
  const dragged = useRef(false);
  const move = (v: typeof drag) => { dragRef.current = v; setDrag(v); };
  const list = useMemo(() => withChoiceCount(x.answer, x.choices, ctx.choices), [x, ctx.choices]);

  function attempt(c: Item) {
    if (placed) return;
    if (c.id === x.answer.id) { setPlaced(true); ctx.say(`Yes! ${x.answer.label}. It goes in ${x.zoneLabel}.`); onDone(p.result()); }
    else { p.miss(); w.add(c.id); ctx.say(`That is ${c.label.toLowerCase()}. Try another one.`); }
  }
  return (
    <div className="space-y-4">
      <div
        ref={zone}
        className={cn(
          "flex min-h-32 items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-primary/50 bg-success/10 p-4 text-5xl transition-all",
          placed && "border-solid border-success bg-success/25",
          !ctx.reduced && placed && "animate-pop",
        )}
        aria-label={`Drop zone: ${x.zoneLabel}`}
      >
        <span aria-hidden>{x.zone}</span>
        {placed && <span className="text-6xl">{x.answer.emoji}</span>}
      </div>
      <p className="text-center text-sm text-muted-foreground">Drag a picture into {x.zoneLabel} — or just tap it.</p>
      <div className={cn("grid gap-3", list.length > 3 ? "grid-cols-2 sm:grid-cols-4" : list.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {list.map((c) => {
          if (placed && c.id === x.answer.id) return <div key={c.id} className="min-h-28 rounded-3xl border-4 border-dashed border-muted" />;
          const d = drag?.id === c.id ? drag : null;
          return (
            <div
              key={c.id}
              style={{ transform: d ? `translate(${d.dx}px, ${d.dy}px)` : undefined, touchAction: "none", zIndex: d ? 20 : undefined }}
              className="relative"
              role="button"
              tabIndex={0}
              aria-label={`Move ${c.label}`}
              onPointerDown={(e) => {
                if (w.faded(c.id)) return;
                try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
                move({ id: c.id, dx: 0, dy: 0, sx: e.clientX, sy: e.clientY });
              }}
              onPointerMove={(e) => { const r = dragRef.current; if (r?.id === c.id) move({ ...r, dx: e.clientX - r.sx, dy: e.clientY - r.sy }); }}
              onPointerCancel={() => move(null)}
              onPointerUp={(e) => {
                const d = dragRef.current;
                if (!d || d.id !== c.id) return;
                move(null);
                const moved = Math.hypot(d.dx, d.dy) > 10;
                dragged.current = moved;
                if (!moved) return;
                const r = zone.current?.getBoundingClientRect();
                if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) attempt(c);
              }}
              onClick={() => { if (dragged.current) { dragged.current = false; return; } if (!w.faded(c.id)) attempt(c); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); attempt(c); } }}
            >
              <Tile item={c} hinted={p.hint && c.id === x.answer.id} faded={w.faded(c.id)} className="pointer-events-none w-full" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Find the missing object ----------
function Missing({ x, ctx, onDone }: Props<"missing">) {
  const [found, setFound] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-3">
        {x.shown.map((s, k) => (
          <div key={s.id + k} className={cn("flex h-24 w-24 items-center justify-center rounded-3xl bg-card text-5xl shadow-soft", k === x.gap && !found && "border-4 border-dashed border-primary text-primary")}>
            {k === x.gap && !found ? "?" : s.emoji}
          </div>
        ))}
      </div>
      {!found && <PickChoices x={x} ctx={ctx} answer={x.answer} choices={x.choices} onDone={(r) => { setFound(true); onDone(r); }} />}
    </div>
  );
}

// ---------- Put events in order ----------
function Order({ x, ctx, onDone }: Props<"order">) {
  const p = usePrompt(x.id, ctx);
  const [placed, setPlaced] = useState<Item[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const events = x.events.slice(0, Math.max(2, Math.min(x.events.length, ctx.choices)));
  const shuffled = useMemo(() => [...events].sort((a, b) => (a.label.length * 7 + a.id.charCodeAt(a.id.length - 1)) % 5 - (b.label.length * 7 + b.id.charCodeAt(b.id.length - 1)) % 5), [events.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextOne = events[placed.length];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2">
        {events.map((_, k) => (
          <div key={k} className={cn("flex h-24 w-24 flex-col items-center justify-center rounded-3xl border-4 border-dashed border-primary/40 bg-card/70", placed[k] && "border-solid border-success")}>
            <span className="text-xs font-bold text-muted-foreground">{k + 1}</span>
            <span className="text-4xl">{placed[k]?.emoji ?? ""}</span>
          </div>
        ))}
      </div>
      <div className={cn("grid gap-3", shuffled.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
        {shuffled.map((e) => (
          <Tile
            key={e.id} item={e} done={placed.includes(e)} hinted={p.hint && e.id === nextOne?.id}
            className={cn(shake === e.id && !ctx.reduced && "animate-wiggle")}
            onClick={() => {
              if (!nextOne || placed.includes(e)) return;
              if (e.id === nextOne.id) {
                const nxt = [...placed, e];
                setPlaced(nxt);
                ctx.say(e.label);
                if (nxt.length === events.length) { ctx.say("You put the whole story in order!"); onDone(p.result()); }
              } else { p.miss(); setShake(e.id); setTimeout(() => setShake(null), 500); ctx.say("Hmm, what happened before that?"); }
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ---------- Match pictures to meanings ----------
function Match({ x, ctx, onDone }: Props<"match">) {
  const p = usePrompt(x.id, ctx);
  const pairs = x.pairs.slice(0, Math.max(2, Math.min(x.pairs.length, ctx.choices)));
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const words = useMemo(() => [...pairs].reverse(), [pairs.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const target = pairs.find((q) => !matched.includes(q.picture.id));
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-3">
        {pairs.map((q) => (
          <Tile key={q.picture.id} item={q.picture} hideLabel done={matched.includes(q.picture.id)} hinted={sel === q.picture.id || (!sel && p.hint && q === target)}
            className="w-full" onClick={() => { setSel(q.picture.id); ctx.say(q.picture.label); }} />
        ))}
      </div>
      <div className="space-y-3">
        {words.map((q) => {
          const done = matched.includes(q.picture.id);
          return (
            <button key={q.meaning} type="button" disabled={done || !sel}
              className={cn("flex min-h-28 w-full items-center justify-center rounded-3xl bg-secondary p-3 text-xl font-bold shadow-soft transition-all disabled:opacity-60", done && "bg-success/20", sel && p.hint && q.picture.id === sel && "ring-4 ring-primary/40")}
              onClick={() => {
                if (!sel) return;
                if (q.picture.id === sel) {
                  const m = [...matched, sel];
                  setMatched(m); setSel(null); ctx.say(`Yes! ${q.meaning}.`);
                  if (m.length === pairs.length) onDone(p.result());
                } else { p.miss(); ctx.say("Try a different word."); }
              }}>
              {q.meaning}
            </button>
          );
        })}
        <p className="text-center text-xs text-muted-foreground">Tap a picture, then its name.</p>
      </div>
    </div>
  );
}

// ---------- Spot the difference ----------
function Difference({ x, ctx, onDone }: Props<"difference">) {
  const p = usePrompt(x.id, ctx);
  const w = useWrong(ctx.errorless);
  const [ok, setOk] = useState(false);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[x.left, x.right].map((row, side) => (
        <div key={side} className="rounded-3xl bg-card/80 p-3 shadow-soft">
          <p className="mb-2 text-center text-xs font-bold text-muted-foreground">{side === 0 ? "Picture 1" : "Picture 2 — tap the difference"}</p>
          <div className="flex justify-around">
            {row.map((t, k) => (
              <button key={t.id + k} type="button" aria-label={t.label} disabled={side === 0 || ok || w.faded(`${k}`)}
                className={cn("flex h-20 w-20 items-center justify-center rounded-2xl text-5xl transition-all",
                  side === 1 && "bg-muted/60 active:scale-95",
                  side === 1 && w.faded(`${k}`) && "opacity-30",
                  p.hint && side === 1 && k === x.answerIndex && !ok && "ring-4 ring-primary",
                  ok && k === x.answerIndex && "bg-success/25 ring-4 ring-success")}
                onClick={() => {
                  if (k === x.answerIndex) { setOk(true); ctx.say(`You found it! ${t.label}.`); onDone(p.result()); }
                  else { p.miss(); w.add(`${k}`); ctx.say("That one is the same in both. Look again."); }
                }}>
                {t.emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Explore the environment ----------
function Explore({ x, ctx, onDone }: Props<"explore">) {
  const [seen, setSeen] = useState<string[]>([]);
  const finished = useRef(false);
  const left = x.spots.filter((s) => !seen.includes(s.item.id));
  return (
    <div className="space-y-3">
      <div className="relative grid min-h-48 grid-cols-2 gap-4 rounded-3xl bg-success/10 p-4 sm:grid-cols-4">
        {x.spots.map((s, k) => (
          <button key={s.item.id} type="button" aria-label={s.item.label}
            className={cn("flex flex-col items-center justify-center rounded-3xl p-2 transition-all active:scale-95",
              seen.includes(s.item.id) ? "bg-card shadow-soft" : "bg-card/40",
              !ctx.reduced && !seen.includes(s.item.id) && "animate-float")}
            style={{ animationDelay: `${k * 0.4}s` }}
            onClick={() => {
              ctx.say(s.say);
              const nxt = seen.includes(s.item.id) ? seen : [...seen, s.item.id];
              setSeen(nxt);
              if (!finished.current && nxt.length === x.spots.length) { finished.current = true; onDone({ correct: true, prompt: "independent", tries: nxt.length }); }
            }}>
            <span className="text-6xl">{s.item.emoji}</span>
            {seen.includes(s.item.id) && <span className="text-sm font-bold">{s.say}</span>}
          </button>
        ))}
      </div>
      <p className="text-center text-sm font-semibold text-muted-foreground">{left.length ? `${left.length} more to find` : "You explored everything! ✨"}</p>
    </div>
  );
}

// ---------- Cause and effect ----------
function Cause({ x, ctx, onDone }: Props<"cause">) {
  const p = usePrompt(x.id, ctx);
  const [on, setOn] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <button type="button" aria-label={x.trigger.label} disabled={on}
        className={cn("flex h-36 w-36 items-center justify-center rounded-full bg-card text-7xl shadow-soft transition-all active:scale-90", p.hint && !on && "ring-4 ring-primary", !ctx.reduced && !on && "animate-float")}
        onClick={() => { setOn(true); ctx.say(x.say); setTimeout(() => onDone(p.result()), 600); }}>
        {x.trigger.emoji}
      </button>
      {on && (
        <div className={cn("flex items-center gap-3 rounded-3xl bg-success/15 px-6 py-4", !ctx.reduced && "animate-pop")}>
          <span className="text-6xl">{x.effect.emoji}</span>
          <span className="text-lg font-bold">{x.say}</span>
        </div>
      )}
    </div>
  );
}

// ---------- Memory pairs ----------
function Memory({ x, ctx, onDone }: Props<"memory">) {
  const p = usePrompt(x.id, ctx);
  const items = x.items.slice(0, Math.max(2, Math.min(x.items.length, ctx.choices)));
  const cards = useMemo(() => {
    const c = items.flatMap((t) => [{ key: `${t.id}-a`, t }, { key: `${t.id}-b`, t }]);
    return c.map((v, k) => ({ v, r: (k * 7 + 3) % c.length })).sort((a, b) => a.r - b.r).map((o) => o.v);
  }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [open, setOpen] = useState<string[]>([]);
  const [got, setGot] = useState<string[]>([]);
  return (
    <div className={cn("grid gap-3", cards.length > 6 ? "grid-cols-4" : "grid-cols-3")}>
      {cards.map((c) => {
        const shown = open.includes(c.key) || got.includes(c.t.id);
        return (
          <button key={c.key} type="button" aria-label={shown ? c.t.label : "Hidden card"}
            className={cn("flex h-24 items-center justify-center rounded-3xl text-5xl shadow-soft transition-all", shown ? "bg-card" : "bg-primary/80", got.includes(c.t.id) && "bg-success/20",
              p.hint && !shown && open.length === 1 && cards.find((o) => o.key === open[0])?.t.id === c.t.id && "ring-4 ring-primary")}
            onClick={() => {
              if (shown || open.length === 2) return;
              const nxt = [...open, c.key];
              setOpen(nxt);
              if (nxt.length === 2) {
                const [a, b] = nxt.map((k) => cards.find((o) => o.key === k)!.t.id);
                if (a === b) {
                  const g = [...got, a!]; setGot(g); setOpen([]); ctx.say("A match!");
                  if (g.length === items.length) onDone(p.result());
                } else { p.miss(); setTimeout(() => setOpen([]), 900); }
              }
            }}>
            {shown ? c.t.emoji : "🌙"}
          </button>
        );
      })}
    </div>
  );
}

function InteractionView({ x, ctx, onDone }: { x: Interaction; ctx: Ctx; onDone: (r: Result) => void }) {
  switch (x.kind) {
    case "pick": return <Pick x={x} ctx={ctx} onDone={onDone} />;
    case "next": return <Next x={x} ctx={ctx} onDone={onDone} />;
    case "place": return <Place x={x} ctx={ctx} onDone={onDone} />;
    case "missing": return <Missing x={x} ctx={ctx} onDone={onDone} />;
    case "order": return <Order x={x} ctx={ctx} onDone={onDone} />;
    case "match": return <Match x={x} ctx={ctx} onDone={onDone} />;
    case "difference": return <Difference x={x} ctx={ctx} onDone={onDone} />;
    case "explore": return <Explore x={x} ctx={ctx} onDone={onDone} />;
    case "cause": return <Cause x={x} ctx={ctx} onDone={onDone} />;
    case "memory": return <Memory x={x} ctx={ctx} onDone={onDone} />;
  }
}

const LEVEL_CHOICES: Record<string, number> = { beginner: 2, intermediate: 3, advanced: 4 };

/** Story Adventures player: narrated scenes that pause for playable moments. */
export function StoryAdventure({
  lesson,
  childId,
  nextLesson,
}: {
  lesson: Lesson;
  childId: string;
  nextLesson?: { id: string; title: string } | undefined;
}) {
  const navigate = useNavigate();
  const { data: me } = useMe();
  const adv = useMemo(() => adventureFor(lesson), [lesson]);
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const { data: profile } = useLearningProfile(childId);
  const award = useAwardToken(childId);
  const qc = useQueryClient();
  const sectionImage = SECTIONS.find((s) => s.id === lesson.section)?.image ?? "";
  const backdrop = storyBackdrop(lesson, sectionImage) ?? sectionImage;

  const exp = deriveExperience(settings, profile);
  const quiet = !exp.autoSpeech;
  const reduced = exp.reduced;
  const voiceState = useSyncExternalStore(subscribeVoice, getVoiceState, getServerVoiceState);
  const character: PathCharacter = /noor/i.test(
    `${me?.profile?.display_name ?? ""} ${me?.profile?.kid_username ?? ""}`,
  )
    ? "noor"
    : "kareem";
  const pathSteps = useMemo(
    () => adv.scenes.map((s, idx) => ({ key: String(idx), text: s.text, emoji: s.emoji })),
    [adv.scenes],
  );
  const destinationLabel = sectionDestinationLabel(lesson.section);

  const [choices, setChoices] = useState(LEVEL_CHOICES[profile?.skill_level ?? ""] ?? 3);
  useEffect(() => { if (profile?.skill_level) setChoices(LEVEL_CHOICES[profile.skill_level] ?? 3); }, [profile?.skill_level]);

  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [solved, setSolved] = useState(false);
  const [hintNow, setHintNow] = useState(0);
  const [tapPulseKey, setTapPulseKey] = useState(0);
  const [unlockedNext, setUnlockedNext] = useState(false);
  const [done, setDone] = useState(false);
  const pendingInsertsRef = useRef<PromiseLike<unknown>[]>([]);
  const sessionAttemptsRef = useRef<Attempt[]>([]);
  const scene = adv.scenes[i]!;
  const x = scene.interaction;
  const backdropVideo = resolveStoryBackdropVideo(backdrop);
  const backdropOverlay = resolveStoryMotionOverlay(backdrop);

  const say = (t: string) => { if (!quiet && !paused) speak(t); };

  useEffect(() => {
    setSolved(false);
    setHintNow(0);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, sessionId]);

  useEffect(() => {
    if (quiet || paused || done) return;
    speak(x ? `${scene.text} ... ${x.prompt}` : scene.text, "en", scene.arabic);
    const next = adv.scenes[i + 1];
    if (next) void prepareSpeech(next.interaction ? `${next.text} ... ${next.interaction.prompt}` : next.text, "en", next.arabic);
    return () => stopSpeaking();
  }, [i, sessionId, quiet, paused, done]);

  // After a solved moment, the story continues by itself (unless paused).
  useEffect(() => {
    if (!solved || paused) return;
    const t = setTimeout(() => go(1), 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved, paused]);

  async function go(dir: 1 | -1) {
    stopSpeaking();
    if (dir === -1) {
      if (i > 0) setI(i - 1);
      else navigate({ to: "/kid/section/$sectionId", params: { sectionId: lesson.section } });
      return;
    }
    if (i + 1 < adv.scenes.length) {
      setI(i + 1);
      return;
    }
    const combined = [
      ...(attempts ?? []).filter((a) => a.lesson_id === lesson.id),
      ...sessionAttemptsRef.current,
    ];
    const masteredNow = isMastered(
      summarizeSessions(combined),
      settings?.mastery_pct ?? 80,
      settings?.mastery_sessions ?? 3,
    );
    setUnlockedNext(masteredNow);
    setDone(true);
    void (async () => {
      await Promise.all(pendingInsertsRef.current);
      if (profile?.token_board !== false) {
        await award();
      }
      qc.invalidateQueries({ queryKey: ["attempts", childId] });
    })();
  }

  function handleHearScene() {
    setTapPulseKey((k) => k + 1);
    if (voiceState !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right to turn voice on.");
      return;
    }
    setPaused(false);
    speakStep(scene.text, scene.arabic);
  }

  function handleHearArabic() {
    if (!scene.arabic) return;
    if (voiceState !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right to turn voice on.");
      return;
    }
    speakNow(scene.arabic, "ar");
  }

  function onSolved(r: Result) {
    if (!x || solved) return;
    setSolved(true);
    const stepKey = storyStepKey(x);
    sessionAttemptsRef.current.push({
      lesson_id: lesson.id,
      session_id: sessionId,
      prompt_level: r.prompt,
      correct: r.correct,
      created_at: new Date().toISOString(),
      step_index: i,
      step_key: stepKey,
    });
    // Learning data is saved quietly in the background — no data screens for the child.
    pendingInsertsRef.current.push(
      supabase
        .from("attempts")
        .insert({
          child_id: childId,
          lesson_id: lesson.id,
          session_id: sessionId,
          step_index: i,
          step_key: stepKey,
          prompt_level: r.prompt,
          correct: r.correct,
          opportunities: r.tries,
        })
        .then(() => {}),
    );
  }

  if (done) {
    const finishArt = resolveSectionFinishArt(lesson);
    return (
      <CalmFinishScreen
        sectionId={lesson.section}
        lessonTitle={adv.title}
        art={{
          src: backdrop,
          alt: adv.title,
          fallbackEmoji: adv.emoji,
          videoSrc: finishArt.videoSrc ?? backdropVideo,
          blendMode: finishArt.blendMode ?? "normal",
          actionCue: finishArt.actionCue,
        }}
        destinationLabel={destinationLabel}
        quiet={quiet || profile?.praise === false}
        steps={pathSteps}
        character={character}
        reducedMotion={reduced}
        dim={exp.dim}
        nextLesson={unlockedNext ? nextLesson : undefined}
        onAgain={() => {
          pendingInsertsRef.current = [];
          sessionAttemptsRef.current = [];
          setUnlockedNext(false);
          setSessionId(crypto.randomUUID());
          setI(0);
          setDone(false);
        }}
      />
    );
  }

  const ctx: Ctx = { say, reduced, waitSec: paused ? 99999 : Math.max(3, profile?.wait_time_sec ?? 6), errorless: profile?.errorless ?? true, choices, hintNow };

  return (
    <div className="space-y-4 pt-1">
      {/* Subtle title + SteppingStonePath progress + calm controls */}
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h1 className="text-lg font-bold text-[var(--wudu-muted)] md:text-xl">{adv.title}</h1>
          <button
            type="button"
            onClick={() => { stopSpeaking(); setPaused((v) => !v); }}
            aria-pressed={paused}
            aria-label={paused ? "Resume story" : "Pause story"}
            className="wudu-focus inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-3 text-xs font-bold text-[var(--wudu-muted)] transition-colors hover:bg-[var(--wudu-water-soft)]"
          >
            {paused ? <Play className="size-3.5 fill-current" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={() => setChoices((c) => (c >= 4 ? 2 : c + 1))}
            aria-label="Change difficulty"
            className="wudu-focus inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-3 text-xs font-bold text-[var(--wudu-muted)] transition-colors hover:bg-[var(--wudu-water-soft)]"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden />
            <span>{choices} choices</span>
          </button>
        </div>

        <SteppingStonePath
          steps={pathSteps}
          current={i}
          character={character}
          reducedMotion={reduced}
          dim={exp.dim}
          destinationLabel={destinationLabel}
        />
      </div>

      {/* Main calm story stage */}
      <article
        key={`${sessionId}-${i}`}
        className="wudu-step-enter md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-8"
      >
        <div
          role="button"
          tabIndex={0}
          onClick={handleHearScene}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleHearScene();
            }
          }}
          aria-label={`Hear story part: ${scene.text}`}
          className="wudu-card wudu-focus calm-interactive-card block w-full cursor-pointer overflow-hidden p-3 text-left transition-colors hover:border-[var(--wudu-water)]/50 sm:p-4"
        >
          <div className="wudu-art-frame flex h-[27dvh] max-h-[250px] min-h-[165px] w-full items-center justify-center overflow-hidden p-2 md:h-[36dvh] md:max-h-[320px]">
            <CalmAnimatedArt
              src={backdrop}
              alt={adv.title}
              fallbackEmoji={scene.emoji}
              videoSrc={backdropVideo}
              motionOverlay={backdropOverlay}
              blendMode="normal"
              actionCue="Calm story scene"
              reducedMotion={reduced}
              externalPaused={paused}
              tapPulseKey={tapPulseKey}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col items-center justify-center gap-3 px-2 text-center md:mt-0 md:items-start md:gap-4 md:px-4 md:text-left">
          <p className="text-[1.5rem] font-extrabold leading-[1.4] tracking-tight text-[var(--wudu-ink)] sm:text-[1.75rem]">
            {scene.text}
          </p>

          {scene.arabic && (
            <button
              type="button"
              onClick={handleHearArabic}
              aria-label={`Hear Arabic: ${scene.translit ?? scene.arabic}`}
              className="wudu-focus inline-flex flex-col items-center rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 py-2 text-center transition-colors hover:bg-[var(--wudu-water-soft)] md:items-start md:px-5 md:py-3 md:text-left"
            >
              <span dir="rtl" lang="ar" className="font-arabic text-2xl leading-relaxed text-[var(--wudu-ink)] sm:text-3xl md:text-4xl">
                {scene.arabic}
              </span>
              {scene.translit && (
                <span className="mt-0.5 text-sm font-semibold italic text-[var(--wudu-muted)] md:mt-1 md:text-base">
                  {scene.translit}
                </span>
              )}
            </button>
          )}
        </div>
      </article>

      {/* Playable moment */}
      {x && (
        <div key={`${x.id}-${sessionId}-${choices}`} className="wudu-card space-y-4 p-4 md:p-6">
          <p className="text-center text-lg font-extrabold text-[var(--wudu-ink)] md:text-left">
            {solved ? "MashaAllah! Let's keep going." : x.prompt}
          </p>
          <InteractionView x={x} ctx={ctx} onDone={onSolved} />
          {!solved && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setHintNow((n) => n + 1)}
                className="wudu-focus inline-flex min-h-[44px] items-center rounded-full border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-sm font-bold text-[var(--wudu-water)] hover:bg-[var(--wudu-water-soft)]"
              >
                Show me a hint
              </button>
            </div>
          )}
        </div>
      )}

      {/* Fixed Bottom Navigation Bar — Back / Hear / Next */}
      <nav
        aria-label="Story navigation"
        className="wudu-bottom-bar wudu-safe-bottom fixed inset-x-0 bottom-0 z-30 px-4 pt-3"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={i > 0 ? "Previous story part" : "Back to lessons"}
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-lg font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-sand-soft)]"
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleHearScene}
            aria-label={voiceState === "idle" ? "Hear this story part" : "Stop voice"}
            aria-pressed={voiceState !== "idle"}
            className={`wudu-focus inline-flex min-h-[60px] max-w-[240px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-water)]/30 bg-[var(--wudu-water-soft)] px-5 text-lg font-extrabold text-[var(--wudu-water)] transition-colors hover:bg-[var(--wudu-water-soft)]/80 ${
              voiceState === "playing" ? "wudu-hear-glow" : ""
            }`}
          >
            {voiceState === "loading" ? (
              <LoaderCircle className="size-5 shrink-0 animate-spin" aria-hidden />
            ) : voiceState === "playing" ? (
              <Square className="size-5 shrink-0 fill-current" aria-hidden />
            ) : (
              <Volume2 className="size-6 shrink-0" aria-hidden />
            )}
            <span>{voiceState === "idle" ? "Hear" : "Stop"}</span>
          </button>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label={x && !solved ? "Skip activity" : i + 1 < adv.scenes.length ? "Next story part" : "Finish story"}
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-water)] px-5 text-lg font-extrabold text-white transition-colors hover:bg-[var(--wudu-water-hover)]"
          >
            <span>{x && !solved ? "Skip" : "Next"}</span>
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </button>
        </div>
      </nav>
    </div>
  );
}
