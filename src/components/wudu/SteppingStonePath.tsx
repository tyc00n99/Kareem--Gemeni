import { useEffect, useId, useRef, useState } from "react";
import type { WuduActionKind } from "@/components/wudu/wudu-art";

export type PathCharacter = "kareem" | "noor";

export interface SteppingStoneStep {
  key?: string | undefined;
  text: string;
  emoji?: string | undefined;
  action?: WuduActionKind | string | undefined;
}

export interface SteppingStonePathProps {
  steps: SteppingStoneStep[];
  current: number;
  completed?: boolean;
  character?: PathCharacter;
  reducedMotion?: boolean;
  dim?: boolean;
  destinationLabel?: string;
  scene?: "wudu" | "garden";
  className?: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Natural watercolor portrait badge matching Kareem or Noor from the app's storybook art.
 * Stands neatly above the active stone so stone numbers remain 100% uncovered.
 */
function ChildCharacterBadge({
  character,
  clipId,
}: {
  character: PathCharacter;
  clipId: string;
}) {
  const isNoor = character === "noor";
  const href = isNoor ? "/images/wudu/05-wash-face.jpg" : "/images/wudu/01-niyyah-bismillah.jpg";

  return (
    <g>
      {/* Subtle drop shadow above the stone */}
      <circle cx="0" cy="-21.5" r="18.5" fill="rgba(30, 51, 70, 0.14)" />
      {/* Tiny pointer resting just above the stone */}
      <path d="M-4.5 -7.5 L0 -1.5 L4.5 -7.5 Z" fill="#ffffff" stroke="#8ab7d8" strokeWidth="1.2" />
      {/* Clean cream-white storybook medallion */}
      <circle cx="0" cy="-23.5" r="18" fill="#ffffff" stroke="#8ab7d8" strokeWidth="2" />
      <image
        href={href}
        x={isNoor ? -25 : -24}
        y={isNoor ? -41 : -43}
        width={isNoor ? 50 : 62}
        height={isNoor ? 50 : 62}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
      />
      <circle cx="0" cy="-23.5" r="17" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
    </g>
  );
}

/**
 * Calm, storybook stepping-stone progress path for child-paced lessons.
 * - Stone count reads directly from `steps.length` (never hard-coded)
 * - Non-clickable stones (navigation stays on Back / Hear / Next buttons)
 * - Supports Reduce Motion, Dim the light, Kareem/Noor character, and auto-scroll on small screens
 */
export function SteppingStonePath({
  steps,
  current,
  completed = false,
  character = "kareem",
  reducedMotion = false,
  dim = false,
  destinationLabel = "Ready to pray",
  className = "",
}: SteppingStonePathProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `wudu-char-clip-${uid}`;
  const osReduced = usePrefersReducedMotion();
  const noMotion = Boolean(reducedMotion || dim || osReduced);
  const total = Math.max(1, steps.length);
  const clampedCurrent = Math.max(0, Math.min(current, total - 1));
  const stepNumber = completed ? total : clampedCurrent + 1;
  const activeStep = steps[clampedCurrent];

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevStateRef = useRef<{ current: number; completed: boolean } | null>(null);
  const [hopTick, setHopTick] = useState(0);

  // Trigger a gentle hop animation whenever the child steps forward, backward, or finishes
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = { current: clampedCurrent, completed };
    if (!prev || noMotion) return;
    if (prev.current !== clampedCurrent || prev.completed !== completed) {
      setHopTick((t) => t + 1);
    }
  }, [clampedCurrent, completed, noMotion]);

  const stepSpacing = 72;
  const firstStoneX = 56;
  const mosqueX = firstStoneX + Math.max(0, total - 1) * stepSpacing + 88;
  const svgWidth = Math.max(580, mosqueX + 80);

  const stonePoints = steps.map((_, idx) => ({
    x: firstStoneX + idx * stepSpacing,
    y: 94 + Math.sin(idx * 1.15) * 10,
  }));

  const targetX = completed
    ? mosqueX - 28
    : (stonePoints[clampedCurrent]?.x ?? firstStoneX);
  const targetY = completed
    ? 68
    : (stonePoints[clampedCurrent]?.y ?? 94) - 15;

  // Keep the active stone (or mosque when finished) cleanly visible on narrow phone viewports
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(() => {
      const desiredLeft = completed
        ? Math.max(0, el.scrollWidth - el.clientWidth)
        : Math.max(0, (targetX / svgWidth) * el.scrollWidth - el.clientWidth * 0.5);
      el.scrollTo({
        left: desiredLeft,
        behavior: noMotion ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [targetX, svgWidth, completed, noMotion]);

  // Build smooth winding stream path across full width
  const streamSegments = Math.max(4, Math.ceil(svgWidth / 150));
  const streamTop = Array.from({ length: streamSegments }, (_, idx) => {
    const x1 = idx * 150 + 75;
    const x2 = (idx + 1) * 150;
    const wave = idx % 2 === 0 ? -9 : 9;
    return `Q ${x1} ${72 + wave} ${x2} 74`;
  }).join(" ");

  const streamBottom = Array.from({ length: streamSegments }, (_, idx) => {
    const revIdx = streamSegments - 1 - idx;
    const x1 = revIdx * 150 + 75;
    const x2 = revIdx * 150;
    const wave = revIdx % 2 === 0 ? -9 : 9;
    return `Q ${x1} ${118 + wave} ${x2} 116`;
  }).join(" ");

  const streamPathD = `M 0 74 ${streamTop} L ${svgWidth} 116 ${streamBottom} Z`;

  const ariaLabel = completed
    ? `${destinationLabel} — all ${total} steps completed`
    : `Step ${stepNumber} of ${total}: ${activeStep?.text ?? ""}`;

  // Place small muted bank trees and flowers along top and bottom margins
  const treePositions = [36, Math.round(svgWidth * 0.34), Math.round(svgWidth * 0.67)].filter(
    (x) => x < mosqueX - 60,
  );
  const flowerPositions = [110, 268, 432, 608, 760].filter((x) => x < mosqueX - 45);
  const lilyX = firstStoneX + Math.min(total - 1, 2) * stepSpacing + 36;
  const fishX = firstStoneX + Math.min(total - 1, 5) * stepSpacing + 34;

  return (
    <div
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={stepNumber}
      aria-label={ariaLabel}
      className={`wudu-path-card relative mx-auto w-full overflow-hidden rounded-3xl ${
        dim ? "wudu-path-dim" : ""
      } ${noMotion ? "wudu-path-still" : ""} ${className}`}
    >
      {/* Small, quiet numeric indicator in top-right corner for grown-ups */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-2 right-2.5 z-10 rounded-full border border-[var(--wudu-border)] bg-white/80 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[var(--wudu-muted)]"
      >
        {stepNumber} / {total}
      </span>

      <div
        ref={scrollRef}
        className="wudu-path-scroll h-[126px] w-full overflow-x-auto overflow-y-hidden sm:h-[138px] md:h-[160px]"
      >
        <svg
          width={svgWidth}
          height={148}
          viewBox={`0 0 ${svgWidth} 148`}
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-auto max-w-none"
          style={{ minWidth: "100%" }}
          aria-hidden
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx="0" cy="-23.5" r="17" />
            </clipPath>
            <linearGradient id={`${uid}-meadow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#edf7ff" />
              <stop offset="48%" stopColor="#e8f5ee" />
              <stop offset="100%" stopColor="#dcefe5" />
            </linearGradient>
            <linearGradient id={`${uid}-stream`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#cbe8fa" />
              <stop offset="50%" stopColor="#bfe1f7" />
              <stop offset="100%" stopColor="#cfeafb" />
            </linearGradient>
            <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f7dca8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#f7dca8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft pastel meadow background */}
          <rect x="0" y="0" width={svgWidth} height="148" fill={`url(#${uid}-meadow)`} />

          {/* Gentle winding watercolor stream */}
          <path d={streamPathD} fill={`url(#${uid}-stream)`} stroke="#a9d4ef" strokeWidth="1.4" />

          {/* Slow subtle water shimmer highlights */}
          {!noMotion && (
            <g className="wudu-path-shimmer" stroke="#eef8ff" strokeWidth="1.6" strokeLinecap="round" opacity="0.7">
              <path d="M 38 89 Q 62 85 86 89" fill="none" />
              <path d="M 210 101 Q 238 97 266 101" fill="none" />
              <path d="M 390 88 Q 418 84 446 88" fill="none" />
              <path d="M 565 99 Q 593 95 621 99" fill="none" />
              {svgWidth > 720 && <path d="M 710 90 Q 738 86 766 90" fill="none" />}
            </g>
          )}

          {/* Small, still, muted storybook trees along upper bank */}
          {treePositions.map((tx, idx) => (
            <g key={`tree-${idx}`} transform={`translate(${tx}, 34)`}>
              <rect x="-2.5" y="4" width="5" height="14" rx="2.5" fill="#9c8a78" opacity="0.72" />
              <circle cx="0" cy="-2" r="12" fill="#9ac5ab" opacity="0.78" />
              <circle cx="-7" cy="2" r="8" fill="#89b89c" opacity="0.75" />
              <circle cx="7" cy="2" r="8" fill="#a8d0b8" opacity="0.75" />
            </g>
          ))}

          {/* Small muted flowers on banks */}
          {flowerPositions.map((fx, idx) => {
            const fy = idx % 2 === 0 ? 131 : 46;
            const petalColor = idx % 2 === 0 ? "#e7b9c4" : "#f2d6a2";
            return (
              <g key={`flower-${idx}`} transform={`translate(${fx}, ${fy})`} opacity="0.82">
                <circle cx="0" cy="-3" r="2.2" fill={petalColor} />
                <circle cx="3" cy="0" r="2.2" fill={petalColor} />
                <circle cx="0" cy="3" r="2.2" fill={petalColor} />
                <circle cx="-3" cy="0" r="2.2" fill={petalColor} />
                <circle cx="0" cy="0" r="1.7" fill="#d9b26a" />
              </g>
            );
          })}

          {/* Tiny muted lily pad & tiny calm fish in stream */}
          {lilyX < mosqueX - 35 && (
            <g transform={`translate(${lilyX}, 111)`} opacity="0.78">
              <path d="M0 0 L8 -2 A8 4.5 0 1 1 6 -4 Z" fill="#8bbd9f" />
              <circle cx="-1" cy="-2" r="2.2" fill="#f1cbd4" />
            </g>
          )}
          {fishX < mosqueX - 45 && (
            <g transform={`translate(${fishX}, 108)`} opacity="0.58">
              <ellipse cx="0" cy="0" rx="5.2" ry="2.7" fill="#8ebcd8" />
              <polygon points="4.5,0 8.5,-2.5 8.5,2.5" fill="#8ebcd8" />
            </g>
          )}

          {/* Soft dotted guide line connecting stones to the mosque */}
          {stonePoints.length > 0 && (
            <path
              d={[
                `M ${stonePoints[0]!.x} ${stonePoints[0]!.y}`,
                ...stonePoints.slice(1).map((p) => `L ${p.x} ${p.y}`),
                `L ${mosqueX - 18} 84`,
              ].join(" ")}
              fill="none"
              stroke="#9cc1d9"
              strokeWidth="2"
              strokeDasharray="3 6"
              strokeLinecap="round"
              opacity="0.7"
            />
          )}

          {/* Non-clickable stepping stones (1 stone per lesson step, clean numbers only) */}
          {steps.map((step, idx) => {
            const pt = stonePoints[idx]!;
            const isDone = completed || idx < clampedCurrent;
            const isCurrent = !completed && idx === clampedCurrent;

            const rx = isCurrent ? 23 : 18;
            const ry = isCurrent ? 14.5 : 11.5;
            const fill = isDone ? "#6ca68d" : isCurrent ? "#efd5aa" : "#d5e0ea";
            const stroke = isDone ? "#4d866d" : isCurrent ? "#c89f64" : "#b2c3d2";
            const textColor = isDone ? "#ffffff" : isCurrent ? "#4e391b" : "#51687c";

            return (
              <g key={step.key ?? idx} transform={`translate(${pt.x}, ${pt.y})`}>
                {isCurrent && (
                  <ellipse cx="0" cy="0" rx="31" ry="20" fill={`url(#${uid}-glow)`} />
                )}
                <ellipse
                  cx="0"
                  cy="2.5"
                  rx={rx}
                  ry={ry}
                  fill="rgba(36, 70, 94, 0.14)"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx={rx}
                  ry={ry}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isCurrent ? "2" : "1.5"}
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fontSize={isCurrent ? "12.5" : "11"}
                  fontWeight="800"
                  fill={textColor}
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {/* Destination Mosque ("Ready to pray") */}
          <g transform={`translate(${mosqueX}, 82)`}>
            {completed && (
              <ellipse cx="0" cy="-4" rx="46" ry="34" fill={`url(#${uid}-glow)`} />
            )}
            <ellipse cx="0" cy="14" rx="36" ry="12" fill="#cae3d2" stroke="#a4ccb2" strokeWidth="1.2" />
            <rect x="17" y="-34" width="7" height="44" rx="2.5" fill="#e5edf5" stroke="#8daec7" strokeWidth="1.3" />
            <path d="M16.5 -34 Q20.5 -42 24.5 -34 Z" fill="#9bc5e3" stroke="#6d9ec2" strokeWidth="1.2" />
            <path d="M-14 -14 C-14 -31 14 -31 14 -14 Z" fill="#9bc5e3" stroke="#6d9ec2" strokeWidth="1.3" />
            <rect x="-18" y="-14" width="36" height="24" rx="4" fill="#f7fbff" stroke="#8daec7" strokeWidth="1.3" />
            <path d="M-5.5 10 L-5.5 -2 A5.5 5.5 0 0 1 5.5 -2 L5.5 10 Z" fill="#c7e2f5" stroke="#7aa6c8" strokeWidth="1.2" />
            <line x1="0" y1="-27" x2="0" y2="-32" stroke="#6d9ec2" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="0" cy="-33.5" r="2" fill="none" stroke="#6d9ec2" strokeWidth="1.2" />

            <rect
              x="-38"
              y="18"
              width="76"
              height="19"
              rx="9.5"
              fill={completed ? "#e4f4ec" : "rgba(255,255,255,0.92)"}
              stroke={completed ? "#4d866d" : "#b8d2e6"}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="30.5"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={completed ? "#2d604a" : "#3a5c76"}
            >
              {destinationLabel}
            </text>
          </g>

          {/* Natural watercolor Kareem/Noor badge standing neatly above current stone */}
          <g
            className={noMotion ? "" : "wudu-path-char"}
            style={{ transform: `translate(${targetX}px, ${targetY}px)` }}
          >
            <g
              key={noMotion ? "still" : `hop-${hopTick}`}
              className={!noMotion && hopTick > 0 ? "wudu-path-hop" : ""}
            >
              <ChildCharacterBadge character={character} clipId={clipId} />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
