import { useCallback, useEffect, useRef, useState } from "react";
import bgSrc from "@/assets/runner-bg.jpg";
import { Button } from "@/components/ui/button";
import { difficulty } from "@/lib/levels";
import { useGameSupport } from "@/components/games/kit";
import { Mascot } from "@/components/Mascot";

export const PROPHETS = [
  "Adam", "Idris", "Nuh", "Hud", "Salih", "Ibrahim", "Lut", "Ismail", "Ishaq", "Yaqub", "Yusuf", "Ayyub", "Shuayb",
  "Musa", "Harun", "Dhul-Kifl", "Dawud", "Sulayman", "Ilyas", "Al-Yasa", "Yunus", "Zakariya", "Yahya", "Isa", "Muhammad ﷺ",
];

/** Learning gates: the run pauses (no timer) and the child answers. Prophets are named, never drawn. */
const QUESTIONS: { q: string; a: string; wrong: string[]; emoji: string }[] = [
  { q: "Which prophet built a big boat (the ark)?", a: "Nuh", wrong: ["Yunus", "Dawud"], emoji: "🚢" },
  { q: "Which prophet was inside a big whale?", a: "Yunus", wrong: ["Musa", "Adam"], emoji: "🐋" },
  { q: "Who was the first person Allah made?", a: "Adam", wrong: ["Isa", "Hud"], emoji: "🌍" },
  { q: "Which prophet built the Kaaba with his son?", a: "Ibrahim", wrong: ["Salih", "Yahya"], emoji: "🕋" },
  { q: "The sea opened into a path for which prophet?", a: "Musa", wrong: ["Nuh", "Lut"], emoji: "🌊" },
  { q: "Which prophet could talk with ants and birds?", a: "Sulayman", wrong: ["Ayyub", "Ishaq"], emoji: "🐜" },
  { q: "Which prophet had a dream of the sun, moon and stars?", a: "Yusuf", wrong: ["Harun", "Idris"], emoji: "🌟" },
  { q: "Who is the last prophet?", a: "Muhammad ﷺ", wrong: ["Isa", "Musa"], emoji: "🕌" },
  { q: "Which prophet was very patient when he was sick?", a: "Ayyub", wrong: ["Yusuf", "Dawud"], emoji: "🩹" },
  { q: "Which prophet's camel had to share water?", a: "Salih", wrong: ["Hud", "Ilyas"], emoji: "🐫" },
];

type Thing = { x: number; y: number; kind: "bomb" | "name"; label: string; hit?: boolean };
type Phase = "ready" | "playing" | "paused" | "question" | "crashed" | "complete";

const GROUND = 0.8; // ground line as share of height
const GRAVITY = 2400;
const JUMP_V = -880;

export function RunnerGame({ onDone, level = 1 }: { onDone: () => void; calm?: boolean; level?: number }) {
  const d = difficulty(level);
  const goal = Math.min(30, 6 + level * 2);
  const support = useGameSupport("runner");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLImageElement | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [slow, setSlow] = useState(support.reduced);
  const [sound, setSound] = useState(!support.quiet);
  const [question, setQuestion] = useState<(typeof QUESTIONS)[number] | null>(null);
  const [qWrong, setQWrong] = useState<string[]>([]);
  const [lastName, setLastName] = useState<string | null>(null);
  const phaseRef = useRef<Phase>("ready");
  const st = useRef({ y: 0, vy: 0, onGround: true, things: [] as Thing[], scroll: 0, spawn: 0, t: 0, score: 0, sinceQ: 0 });

  const speakIf = useCallback((t: string) => { if (sound) support.say(t); }, [sound, support]);
  const setP = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => {
    const img = new Image();
    img.src = bgSrc;
    img.onload = () => { bg.current = img; };
  }, []);

  const reset = useCallback(() => {
    st.current = { y: 0, vy: 0, onGround: true, things: [], scroll: 0, spawn: 0, t: 0, score: 0, sinceQ: 0 };
    setScore(0);
    setLastName(null);
  }, []);

  const jump = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    const s = st.current;
    if (s.onGround) { s.vy = JUMP_V; s.onGround = false; }
  }, []);

  // keyboard: space / up to jump, P to pause
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); jump(); }
      if (e.key === "p") setP(phaseRef.current === "playing" ? "paused" : phaseRef.current === "paused" ? "playing" : phaseRef.current);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [jump]);

  // main loop
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const resize = () => {
      const w = wrapRef.current?.clientWidth ?? c.clientWidth;
      const h = Math.max(240, Math.min(420, w * 0.55));
      const r = window.devicePixelRatio || 1;
      c.width = w * r; c.height = h * r;
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = c.clientWidth, H = c.clientHeight, gy = H * GROUND;
      const s = st.current;
      const speed = (180 + d.runnerSpeed * 110) * (slow ? 0.6 : support.lively ? 1.15 : 1);
      const playing = phaseRef.current === "playing";

      if (playing) {
        s.t += dt;
        s.scroll += speed * dt;
        s.vy += GRAVITY * dt;
        s.y = Math.min(0, s.y + s.vy * dt);
        if (s.y === 0) { s.vy = 0; s.onGround = true; }
        s.spawn -= dt;
        if (s.spawn <= 0) {
          const bomb = Math.random() < Math.min(0.55, 0.35 + level * 0.03);
          s.things.push(bomb
            ? { x: W + 40, y: gy - 22, kind: "bomb", label: "💣" }
            : { x: W + 40, y: gy - 70 - Math.random() * 70, kind: "name", label: PROPHETS[Math.floor(Math.random() * PROPHETS.length)] ?? "Adam" });
          s.spawn = (1.1 + Math.random() * 0.9) * (slow ? 1.4 : 1);
        }
        const px = W * 0.18, py = gy - 46 + s.y;
        for (const t of s.things) {
          t.x -= speed * dt;
          if (t.hit) continue;
          const dx = Math.abs(t.x - px), dy = Math.abs(t.y - py);
          if (t.kind === "bomb" && dx < 26 && dy < 34) {
            t.hit = true;
            setP("crashed");
            speakIf("Boom! Let's start over. You can do it!");
          } else if (t.kind === "name" && dx < 46 && dy < 42) {
            t.hit = true;
            s.score++; s.sinceQ++;
            setScore(s.score);
            setLastName(t.label);
            speakIf(`Prophet ${t.label.replace(" ﷺ", "")}`);
            if (s.score >= goal) { setP("complete"); speakIf("You finished the run! MashaAllah!"); }
            else if (s.sinceQ >= 4) {
              s.sinceQ = 0;
              const q = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
              if (!q) continue;
              setQuestion(q); setQWrong([]); setP("question");
              speakIf(q.q);
            }
          }
        }
        s.things = s.things.filter((t) => t.x > -80 && !(t.hit && t.kind === "name"));
      }

      // draw: parallax background
      ctx.clearRect(0, 0, W, H);
      if (bg.current) {
        const img = bg.current;
        const ih = H, iw = (img.width / img.height) * ih;
        const off = -((s.scroll * 0.3) % iw);
        for (let x = off; x < W; x += iw) ctx.drawImage(img, x, 0, iw, ih);
      } else {
        ctx.fillStyle = "#f6c48d"; ctx.fillRect(0, 0, W, H);
      }
      // ground
      ctx.fillStyle = "#d58a4a"; ctx.fillRect(0, gy, W, H - gy);
      ctx.fillStyle = "#b8703a";
      for (let x = -((s.scroll) % 40); x < W; x += 40) ctx.fillRect(x, gy + 10, 18, 4);

      // things
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const t of s.things) {
        if (t.kind === "bomb") {
          ctx.font = "38px serif";
          ctx.fillText(t.hit ? "💥" : "💣", t.x, t.y);
        } else {
          ctx.font = "bold 16px 'Nunito Sans', sans-serif";
          const w = ctx.measureText(t.label).width + 26;
          ctx.fillStyle = "#fff8e7"; ctx.strokeStyle = "#c98b2e"; ctx.lineWidth = 3;
          roundRect(ctx, t.x - w / 2, t.y - 17, w, 34, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#6b3f12"; ctx.fillText(t.label, t.x, t.y + 1);
        }
      }

      // player: a child runner in a kufi (never a prophet)
      const px = W * 0.18, base = gy + s.y;
      const leg = playing && s.onGround ? Math.sin(s.t * 18) * 9 : 4;
      ctx.strokeStyle = "#3b3b5c"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(px, base - 30); ctx.lineTo(px - leg, base - 2); ctx.moveTo(px, base - 30); ctx.lineTo(px + leg, base - 2); ctx.stroke();
      ctx.fillStyle = "#4aa3df"; roundRect(ctx, px - 15, base - 62, 30, 36, 10); ctx.fill();
      ctx.strokeStyle = "#4aa3df"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(px - 12, base - 54); ctx.lineTo(px - 22 - leg / 2, base - 40); ctx.moveTo(px + 12, base - 54); ctx.lineTo(px + 22 + leg / 2, base - 40); ctx.stroke();
      ctx.fillStyle = "#f3c79b"; ctx.beginPath(); ctx.arc(px, base - 76, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px, base - 82, 15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#3b3b5c";
      for (const offset of [-5, 5]) { ctx.beginPath(); ctx.arc(px + offset, base - 76, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = "#3b3b5c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, base - 71, 5, 0.1 * Math.PI, 0.8 * Math.PI); ctx.stroke();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [d.runnerSpeed, goal, level, slow, speakIf, support.lively]);

  useEffect(() => { if (phase !== "complete") return; const t = setTimeout(onDone, 1500); return () => clearTimeout(t); }, [phase, onDone]);

  function answer(opt: string) {
    if (!question) return;
    if (opt === question.a) {
      support.record(`runner-q:${question.a}`, qWrong.length ? "gestural" : "independent", qWrong.length === 0, qWrong.length + 1);
      speakIf("Yes! " + (support.praise ? "Great remembering!" : ""));
      setQuestion(null);
      setP("playing");
    } else {
      setQWrong((w) => [...w, opt]);
      speakIf("Let's look again. The glowing one.");
    }
  }

  const options = question ? [question.a, ...question.wrong].sort() : [];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold">Prophet Runner 🏃</h1>
        <span className="rounded-full bg-card px-4 py-2 text-lg font-bold shadow-soft">📜 {score} / {goal}</span>
      </div>

      <div ref={wrapRef} className="relative w-full overflow-hidden rounded-3xl shadow-soft" onPointerDown={jump} role="application" aria-label="Prophet Runner game. Tap to jump.">
        <canvas ref={canvasRef} className="block w-full touch-none select-none" />

        {phase !== "playing" && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/30 p-4" onPointerDown={(e) => e.stopPropagation()}>
            <div className="w-full max-w-md animate-pop space-y-4 rounded-3xl bg-card p-5 text-center shadow-soft">
              {phase === "ready" && <>
                <Mascot say="Jump over the bombs 💣 and catch the names of the prophets 📜!" size={72} />
                <p className="text-sm text-muted-foreground">Tap the game or the big Jump button. Every few names, a question appears — take your time.</p>
                <Button size="xl" variant="success" className="w-full" onClick={() => { reset(); setP("playing"); }}>▶️ Start</Button>
              </>}
              {phase === "paused" && <>
                <p className="font-display text-2xl font-bold">Paused ⏸️</p>
                <Button size="xl" variant="success" className="w-full" onClick={() => setP("playing")}>▶️ Keep going</Button>
              </>}
              {phase === "crashed" && <>
                <p className="text-5xl">💥</p>
                <p className="font-display text-2xl font-bold">Boom! Start over.</p>
                <p className="text-muted-foreground">You caught {score} names. You can do it!</p>
                <Button size="xl" variant="success" className="w-full" onClick={() => { reset(); setP("playing"); }}>🔁 Start over</Button>
              </>}
              {phase === "question" && question && <>
                <p className="text-5xl">{question.emoji}</p>
                <p className="text-xl font-bold">{question.q}</p>
                <div className="grid gap-2">
                  {options.map((o) => {
                    const glow = qWrong.length > 0 && o === question.a;
                    return (
                      <button key={o} disabled={qWrong.includes(o)} onClick={() => answer(o)}
                        className={`rounded-2xl border-4 bg-secondary p-3 text-lg font-bold ${glow ? "border-success ring-4 ring-success/30" : "border-transparent"} ${qWrong.includes(o) ? "opacity-30" : ""}`}>
                        Prophet {o}
                      </button>
                    );
                  })}
                </div>
              </>}
              {phase === "complete" && <>
                <p className="text-5xl">🏁</p>
                <p className="font-display text-2xl font-bold">Run complete! MashaAllah!</p>
              </>}
            </div>
          </div>
        )}
      </div>

      {lastName && phase === "playing" && <p className="text-center font-semibold">Caught: Prophet {lastName}</p>}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Button size="xl" variant="success" className="col-span-2 sm:col-span-1" onClick={jump} disabled={phase !== "playing"}>⬆️ Jump</Button>
        <Button size="lg" variant="kid" onClick={() => setP(phase === "playing" ? "paused" : "playing")} disabled={phase !== "playing" && phase !== "paused"}>
          {phase === "paused" ? "▶️ Resume" : "⏸️ Pause"}
        </Button>
        <Button size="lg" variant="kid" onClick={() => { reset(); setP("ready"); }}>🔁 Restart</Button>
        <Button size="lg" variant="kid" onClick={() => setSound((v) => !v)} aria-pressed={sound}>{sound ? "🔊 Sound on" : "🔇 Sound off"}</Button>
        <Button size="lg" variant="kid" onClick={() => setSlow((v) => !v)} aria-pressed={slow}>{slow ? "🐢 Slow" : "🐇 Normal"} speed</Button>
      </div>
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
