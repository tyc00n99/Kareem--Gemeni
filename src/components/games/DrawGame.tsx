import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const PALETTE = ["#38bdf8", "#f9a8a8", "#4ade80", "#facc15", "#a78bfa", "#fb923c", "#334155"];
const TRACE = ["", "ا", "ب", "ت", "A", "B", "1", "2", "🌙", "⭐", "🕌"];

export function DrawGame({ onDone }: { onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(PALETTE[0]!);
  const [size, setSize] = useState(14);
  const [trace, setTrace] = useState("ا");
  const drawing = useRef(false);

  useEffect(() => {
    const c = canvas.current!;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.clientWidth * ratio;
    c.height = c.clientHeight * ratio;
    c.getContext("2d")!.scale(ratio, ratio);
  }, []);

  function pos(e: React.PointerEvent) {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function down(e: React.PointerEvent) {
    drawing.current = true;
    const ctx = canvas.current!.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    canvas.current!.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    if (!drawing.current) return;
    const ctx = canvas.current!.getContext("2d")!;
    const p = pos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function clear() {
    const c = canvas.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Draw and trace ✏️</h1>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TRACE.map((t) => (
          <button key={t || "free"} onClick={() => setTrace(t)} className={`min-w-14 rounded-2xl px-3 py-2 text-2xl font-bold ${trace === t ? "bg-primary text-primary-foreground" : "bg-card shadow-soft"}`}>
            {t || "Free"}
          </button>
        ))}
      </div>
      <div className="relative h-[55vh] overflow-hidden rounded-3xl bg-card shadow-soft">
        {trace && (
          <span className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-arabic text-[14rem] leading-none text-muted opacity-80">
            {trace}
          </span>
        )}
        <canvas
          ref={canvas}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (drawing.current = false)}
          onPointerLeave={() => (drawing.current = false)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {PALETTE.map((c) => (
          <button key={c} aria-label={`color ${c}`} onClick={() => setColor(c)} className={`size-12 rounded-full border-4 ${color === c ? "border-foreground" : "border-card"}`} style={{ background: c }} />
        ))}
        <button onClick={() => setSize(size === 14 ? 28 : 14)} className="rounded-full bg-card px-4 py-3 font-bold shadow-soft">{size === 14 ? "Thin" : "Thick"}</button>
        <Button variant="kid" className="h-12 rounded-full" onClick={clear}>🧽 Clear</Button>
        <Button variant="success" className="h-12 rounded-full" onClick={onDone}>✅ Done</Button>
      </div>
    </div>
  );
}
