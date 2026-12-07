import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { WuduAnimatedScene } from "@/components/wudu/WuduAnimatedScene";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import type { WuduActionKind } from "@/components/wudu/wudu-art";

function repeatTarget(kind: WuduActionKind): 0 | 1 | 3 {
  switch (kind) {
    case "hands":
    case "mouth":
    case "nose":
    case "face":
    case "right-arm":
    case "left-arm":
    case "right-foot":
    case "left-foot":
      return 3;
    case "head":
    case "ears":
      return 1;
    default:
      return 0;
  }
}

function actionCueLabel(kind: WuduActionKind): string {
  switch (kind) {
    case "niyyah":
      return "Calm & ready";
    case "hands":
      return "Rub hands gently";
    case "mouth":
      return "Scoop & rinse";
    case "nose":
      return "Gentle rinse";
    case "face":
      return "Wash softly";
    case "right-arm":
      return "Fingers → elbow";
    case "left-arm":
      return "Fingers → elbow";
    case "head":
      return "Front → back";
    case "ears":
      return "Inside & behind";
    case "right-foot":
      return "Toes → ankle";
    case "left-foot":
      return "Toes → ankle";
    case "finish":
      return "Clean & ready!";
  }
}

/**
 * Calm, looping animated 2D task-demonstration card for Wudu:
 * water visibly pours & splashes while Kareem and Noor's hands, arms, and feet
 * perform each wudu step, paired with a rhythmic 1-2-3 counter and Pause/Play control.
 * If a parent uploaded a custom photo for generalization, displays that photo instead.
 */
export function WuduAnimatedArt({
  src,
  alt,
  fallbackEmoji,
  action,
  customImageUrl,
}: {
  src: string;
  alt: string;
  fallbackEmoji: string;
  action: WuduActionKind;
  customImageUrl?: string;
}) {
  const repeats = repeatTarget(action);
  const [paused, setPaused] = useState(false);
  const [beat, setBeat] = useState(1);

  const isPlaying = !paused;

  useEffect(() => {
    setBeat(1);
  }, [src, action]);

  useEffect(() => {
    if (!isPlaying || repeats <= 1) return;
    const id = window.setInterval(() => {
      setBeat((b) => (b >= repeats ? 1 : b + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [isPlaying, repeats, src, action]);

  return (
    <div
      className={`relative flex size-full items-center justify-center overflow-hidden ${
        !isPlaying ? "wudu-paused" : ""
      }`}
    >
      {customImageUrl ? (
        <WuduIllustration
          src={customImageUrl}
          alt={alt}
          fallbackEmoji={fallbackEmoji}
          eager
          className="max-h-full max-w-full rounded-2xl object-contain"
          emojiClassName="text-[7rem] leading-none"
        />
      ) : (
        <div className="flex size-full items-center justify-center" aria-label={alt}>
          <WuduAnimatedScene action={action} />
        </div>
      )}

      {/* Bottom-left calm task guide + 1-2-3 rhythm counter */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full border border-[var(--wudu-border)] bg-white/95 px-3 py-1 text-xs font-bold text-[var(--wudu-water)] shadow-xs">
        <span>{actionCueLabel(action)}</span>
        {repeats === 3 && (
          <span className="inline-flex items-center gap-1" aria-label="Repeat 3 times">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`inline-flex size-5 items-center justify-center rounded-full text-[11px] font-extrabold transition-colors duration-300 ${
                  n <= beat
                    ? "bg-[var(--wudu-water)] text-white"
                    : "bg-[var(--wudu-water-soft)] text-[var(--wudu-water)]"
                }`}
              >
                {n}
              </span>
            ))}
          </span>
        )}
        {repeats === 1 && (
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--wudu-sage)] text-[11px] font-extrabold text-white">
            1
          </span>
        )}
      </div>

      {/* Top-right subtle Pause/Play animation button */}
      {!customImageUrl && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
          aria-label={paused ? "Play step animation" : "Pause step animation"}
          title={paused ? "Play animation" : "Pause animation"}
          className="wudu-focus absolute top-2.5 right-2.5 inline-flex size-9 items-center justify-center rounded-full border border-[var(--wudu-border)] bg-white/95 text-[var(--wudu-water)] shadow-xs transition-colors hover:bg-[var(--wudu-water-soft)] cursor-pointer"
        >
          {paused ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      )}
    </div>
  );
}
