import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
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

function characterMotionClass(kind: WuduActionKind): string {
  switch (kind) {
    case "hands":
    case "face":
    case "right-foot":
    case "left-foot":
      return "wudu-motion-wash";
    case "mouth":
    case "nose":
      return "wudu-motion-scoop";
    case "right-arm":
    case "left-arm":
      return "wudu-motion-arm";
    case "head":
    case "ears":
      return "wudu-motion-head";
    default:
      return "wudu-motion-breathe";
  }
}

function actionCueLabel(kind: WuduActionKind): string {
  switch (kind) {
    case "niyyah":
      return "Calm & ready";
    case "hands":
      return "Rub hands gently";
    case "mouth":
      return "Swish & rinse";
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
 * Calm, looping mini-animation stage for each Wudu step:
 * combines the childlike watercolor illustration with task-specific motion cues
 * (flowing water droplets, directional wash arcs, and gentle 1-2-3 pacing dots).
 */
export function WuduAnimatedArt({
  src,
  alt,
  fallbackEmoji,
  action,
  reduced = false,
}: {
  src: string;
  alt: string;
  fallbackEmoji: string;
  action: WuduActionKind;
  reduced?: boolean;
}) {
  const repeats = repeatTarget(action);
  const [paused, setPaused] = useState(false);
  const [beat, setBeat] = useState(1);

  const isPlaying = !reduced && !paused;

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
      {/* Animated watercolor character container */}
      <div
        className={`relative flex aspect-square h-full max-h-full max-w-full items-center justify-center ${
          isPlaying ? characterMotionClass(action) : ""
        }`}
      >
        <WuduIllustration
          src={src}
          alt={alt}
          fallbackEmoji={fallbackEmoji}
          eager
          className="size-full rounded-2xl object-contain mix-blend-multiply"
          emojiClassName="text-[7rem] leading-none"
        />

        {/* Task-specific animated SVG motion overlay */}
        {isPlaying && (
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden
          >
            {action === "niyyah" && (
              <g>
                <path d="M56 54 L59 61 L66 64 L59 67 L56 74 L53 67 L46 64 L53 61 Z" fill="#f7c95c" className="wudu-sparkle" />
                <path d="M142 46 L144 51 L149 53 L144 55 L142 60 L140 55 L135 53 L140 51 Z" fill="#7ec8f4" className="wudu-sparkle-delay" />
                <path
                  d="M100 32 C100 32 96 39 96 42 a4 4 0 0 0 8 0 c0-3-4-10-4-10z"
                  fill="#66b8eb"
                  className="wudu-drop"
                />
              </g>
            )}

            {action === "hands" && (
              <g>
                <ellipse cx="132" cy="144" rx="22" ry="11" fill="none" stroke="#3fa0e0" strokeWidth="2.5" strokeDasharray="6 6" className="wudu-guide-path" />
                <circle cx="136" cy="118" r="2.8" fill="#63bdf2" className="wudu-drop" />
                <circle cx="126" cy="126" r="2.4" fill="#8bd3fa" className="wudu-drop-delay-1" />
                <circle cx="144" cy="124" r="2.6" fill="#4aaee9" className="wudu-drop-delay-2" />
                <ellipse cx="132" cy="170" rx="14" ry="4" fill="none" stroke="#63bdf2" strokeWidth="2" className="wudu-ripple" />
              </g>
            )}

            {(action === "mouth" || action === "nose") && (
              <g>
                <path
                  d={action === "mouth" ? "M138 148 Q126 116 112 96" : "M138 148 Q128 112 114 88"}
                  fill="none"
                  stroke="#3fa0e0"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="wudu-guide-path"
                />
                <circle cx="138" cy="122" r="2.6" fill="#63bdf2" className="wudu-drop" />
                <circle cx="143" cy="134" r="2.3" fill="#8bd3fa" className="wudu-drop-delay-1" />
                <ellipse cx="138" cy="170" rx="13" ry="4" fill="none" stroke="#63bdf2" strokeWidth="2" className="wudu-ripple" />
                <path d="M104 82 L106 87 L111 89 L106 91 L104 96 L102 91 L97 89 L102 87 Z" fill="#7ec8f4" className="wudu-sparkle" />
              </g>
            )}

            {action === "face" && (
              <g>
                <circle
                  cx="88"
                  cy="88"
                  r="26"
                  fill="none"
                  stroke="#3fa0e0"
                  strokeWidth="2.8"
                  strokeDasharray="14 10"
                  className="wudu-orbit"
                  opacity="0.7"
                />
                <circle cx="76" cy="94" r="2.5" fill="#63bdf2" className="wudu-drop" />
                <circle cx="100" cy="96" r="2.5" fill="#63bdf2" className="wudu-drop-delay-1" />
                <circle cx="140" cy="128" r="2.5" fill="#8bd3fa" className="wudu-drop-delay-2" />
              </g>
            )}

            {(action === "right-arm" || action === "left-arm") && (
              <g>
                <path
                  d="M144 146 Q118 138 92 124"
                  fill="none"
                  stroke="#2b8ad0"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  className="wudu-guide-path"
                />
                <circle cx="134" cy="120" r="2.7" fill="#63bdf2" className="wudu-drop" />
                <circle cx="118" cy="132" r="2.5" fill="#8bd3fa" className="wudu-drop-delay-1" />
                <circle cx="144" cy="136" r="2.4" fill="#4aaee9" className="wudu-drop-delay-2" />
                <ellipse cx="132" cy="172" rx="15" ry="4" fill="none" stroke="#63bdf2" strokeWidth="2" className="wudu-ripple" />
              </g>
            )}

            {action === "head" && (
              <g>
                <path
                  d="M120 42 Q88 22 58 46"
                  fill="none"
                  stroke="#3fa0e0"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="wudu-guide-path"
                />
                <path d="M132 52 L134 57 L139 59 L134 61 L132 66 L130 61 L125 59 L130 57 Z" fill="#7ec8f4" className="wudu-sparkle" />
              </g>
            )}

            {action === "ears" && (
              <g>
                <circle cx="67" cy="75" r="10" fill="none" stroke="#3fa0e0" strokeWidth="2.5" className="wudu-ripple" />
                <circle cx="122" cy="79" r="10" fill="none" stroke="#3fa0e0" strokeWidth="2.5" className="wudu-ripple" />
              </g>
            )}

            {(action === "right-foot" || action === "left-foot") && (
              <g>
                <path
                  d={action === "right-foot" ? "M52 146 Q68 140 84 128" : "M154 146 Q136 140 120 128"}
                  fill="none"
                  stroke="#2b8ad0"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="wudu-guide-path"
                />
                <circle cx={action === "right-foot" ? 62 : 146} cy="122" r="2.7" fill="#63bdf2" className="wudu-drop" />
                <circle cx={action === "right-foot" ? 72 : 136} cy="134" r="2.4" fill="#8bd3fa" className="wudu-drop-delay-1" />
                <ellipse cx={action === "right-foot" ? 64 : 142} cy="168" rx="14" ry="4" fill="none" stroke="#63bdf2" strokeWidth="2" className="wudu-ripple" />
              </g>
            )}

            {action === "finish" && (
              <g>
                <path d="M40 36 L43 43 L50 46 L43 49 L40 56 L37 49 L30 46 L37 43 Z" fill="#f7c95c" className="wudu-sparkle" />
                <path d="M162 34 L165 40 L171 43 L165 46 L162 52 L159 46 L153 43 L159 40 Z" fill="#7ec8f4" className="wudu-sparkle-delay" />
                <path d="M100 22 L102 28 L108 30 L102 32 L100 38 L98 32 L92 30 L98 28 Z" fill="#f7c95c" className="wudu-sparkle-delay" />
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Bottom-left calm task guide + 1-2-3 rhythm counter */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full border border-[var(--wudu-border)] bg-white/92 px-3 py-1 text-xs font-bold text-[var(--wudu-water)] shadow-xs backdrop-blur-xs">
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
      {!reduced && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
          aria-label={paused ? "Play step animation" : "Pause step animation"}
          title={paused ? "Play animation" : "Pause animation"}
          className="wudu-focus absolute top-2.5 right-2.5 inline-flex size-9 items-center justify-center rounded-full border border-[var(--wudu-border)] bg-white/90 text-[var(--wudu-water)] shadow-xs transition-colors hover:bg-[var(--wudu-water-soft)] cursor-pointer"
        >
          {paused ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      )}
    </div>
  );
}
