import { useEffect, useRef, useState } from "react";
import { Gauge, Pause, Play } from "lucide-react";
import { WuduIllustration } from "@/components/wudu/WuduIllustration";
import type { CalmArtCueKind, CalmMotionOverlay } from "@/components/calm/section-art";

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

function CueBadge({
  cueKind,
  beat,
  playing,
}: {
  cueKind: CalmArtCueKind;
  beat: number;
  playing: boolean;
}) {
  if (cueKind === "repeat-3") {
    return (
      <span className="inline-flex items-center gap-1" aria-label="Repeat calmly 3 times">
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
    );
  }
  if (cueKind === "rtl-read") {
    return (
      <span
        className="relative inline-flex h-4 w-10 items-center overflow-hidden rounded-full bg-[var(--wudu-water-soft)] px-1"
        aria-label="Read from right to left"
      >
        <span
          className={`size-2.5 rounded-full bg-[var(--wudu-water)] ${playing ? "calm-rtl-dot" : ""}`}
        />
      </span>
    );
  }
  if (cueKind === "dir-right" || cueKind === "dir-left" || cueKind === "dir-up" || cueKind === "dir-down") {
    const glyph =
      cueKind === "dir-right"
        ? "→"
        : cueKind === "dir-left"
          ? "←"
          : cueKind === "dir-up"
            ? "↑"
            : "↓";
    return (
      <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--wudu-water-soft)] text-xs font-extrabold text-[var(--wudu-water)]">
        {glyph}
      </span>
    );
  }
  return null;
}

/**
 * Crisp pastel SVG/CSS watercolor motion overlay for high-res illustrations
 * without a generated MP4 clip yet. Fully paused by .wudu-paused / Reduce Motion.
 */
function MotionOverlayLayer({
  overlay,
  slowMode,
}: {
  overlay: CalmMotionOverlay;
  slowMode: boolean;
}) {
  if (overlay === "none") return null;

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${slowMode ? "calm-slow-motion" : ""}`}
    >
      <defs>
        <radialGradient id="calm-soft-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4cf" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fff4cf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="calm-sky-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {overlay === "quran-rtl" && (
        <g>
          {/* Warm breathing lantern glow */}
          <circle cx="26" cy="128" r="22" fill="url(#calm-soft-glow)" className="calm-halo-breathe" />
          {/* Gentle golden light-dot gliding right-to-left over open Quran pages */}
          <path
            d="M 116 112 Q 86 106 58 116"
            fill="none"
            stroke="#f4d58d"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.42"
          />
          <g className="calm-quran-sweep">
            <circle cx="88" cy="112" r="8" fill="url(#calm-soft-glow)" />
            <circle cx="88" cy="112" r="3" fill="#ffffff" opacity="0.92" />
          </g>
          <circle cx="72" cy="48" r="2.2" fill="#9bc9ea" className="wudu-sparkle" />
          <circle cx="132" cy="52" r="2" fill="#f2cf88" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "salam-wave" && (
        <g>
          {/* Soft welcoming wave curves & pastel sparkles positioned neatly above hands */}
          <path
            d="M 90 66 Q 100 59 110 66"
            fill="none"
            stroke="#7fc3ec"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="calm-wave-float"
          />
          <path
            d="M 85 74 Q 100 66 115 74"
            fill="none"
            stroke="#a3d5f2"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="calm-wave-float"
          />
          <circle cx="100" cy="48" r="2.4" fill="#f3d28e" className="wudu-sparkle" />
          <circle cx="82" cy="55" r="1.9" fill="#8bc7ea" className="wudu-sparkle-delay" />
          <circle cx="118" cy="55" r="1.9" fill="#f3b6a6" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "sharing-kind" && (
        <g>
          <g className="calm-share-glide">
            <circle cx="100" cy="112" r="8" fill="url(#calm-soft-glow)" />
            <circle cx="100" cy="112" r="2.5" fill="#6ca68d" opacity="0.82" />
          </g>
          <circle cx="96" cy="84" r="2.2" fill="#f2cd80" className="wudu-sparkle" />
          <circle cx="106" cy="76" r="1.9" fill="#93cae9" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "helping-home" && (
        <g>
          <circle cx="144" cy="64" r="24" fill="url(#calm-soft-glow)" className="calm-halo-breathe" />
          <circle cx="86" cy="88" r="2.2" fill="#89c5e8" className="wudu-sparkle" />
          <circle cx="118" cy="74" r="2" fill="#f3cf85" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "travel-clouds" && (
        <g>
          <g className="calm-cloud-drift" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65">
            <path d="M 134 54 Q 146 49 158 54" fill="none" />
            <path d="M 140 62 Q 150 58 160 62" fill="none" />
          </g>
          <circle cx="92" cy="108" r="2.2" fill="#f3cf85" className="wudu-sparkle" />
          <circle cx="112" cy="104" r="1.9" fill="#8ac6ea" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "five-prayers-sky" && (
        <g>
          <circle cx="98" cy="40" r="18" fill="url(#calm-soft-glow)" className="calm-halo-breathe" />
          <circle cx="164" cy="78" r="16" fill="url(#calm-sky-glow)" className="calm-halo-breathe" />
          <circle cx="152" cy="52" r="2" fill="#fce8b2" className="wudu-sparkle" />
          <circle cx="174" cy="60" r="1.8" fill="#ffffff" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "story-water" && (
        <g>
          <g className="wudu-path-shimmer" stroke="#eaf7ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.72">
            <path d="M 32 146 Q 58 141 84 146" fill="none" />
            <path d="M 104 156 Q 134 151 164 156" fill="none" />
            <path d="M 52 168 Q 82 163 112 168" fill="none" />
          </g>
          <circle cx="48" cy="44" r="2.1" fill="#fbe4a7" className="wudu-sparkle" />
          <circle cx="152" cy="48" r="2.1" fill="#fbe4a7" className="wudu-sparkle-delay" />
        </g>
      )}

      {overlay === "story-dawn" && (
        <g>
          <circle cx="138" cy="108" r="26" fill="url(#calm-soft-glow)" className="calm-halo-breathe" />
          <circle cx="52" cy="36" r="1.9" fill="#fce9be" className="wudu-sparkle" />
          <circle cx="96" cy="28" r="1.7" fill="#ffffff" className="wudu-sparkle-delay" />
          <circle cx="144" cy="38" r="2" fill="#fce9be" className="wudu-sparkle" />
        </g>
      )}
    </svg>
  );
}

/**
 * Shared calm, sensory-safe animated card renderer across all sections:
 * - Plays looping watercolor MP4 clips seamlessly with fallback to still/overlay-animated watercolor art
 * - Respects Reduce Motion (.calm / prefers-reduced-motion): starts paused until explicitly played
 * - Provides Pause/Play, optional Slow (0.65x) pace toggle, and gentle tap feedback
 */
export function CalmAnimatedArt({
  src,
  alt,
  fallbackEmoji,
  videoSrc,
  motionOverlay = "none",
  blendMode = "normal",
  actionCue,
  cueKind = "none",
  allowSlow = false,
  customImageUrl,
  reducedMotion = false,
  externalPaused = false,
  tapPulseKey = 0,
  compact = false,
}: {
  src: string;
  alt: string;
  fallbackEmoji: string;
  videoSrc?: string | undefined;
  motionOverlay?: CalmMotionOverlay | undefined;
  blendMode?: "multiply" | "normal" | undefined;
  actionCue?: string | undefined;
  cueKind?: CalmArtCueKind | undefined;
  allowSlow?: boolean | undefined;
  customImageUrl?: string | undefined;
  reducedMotion?: boolean | undefined;
  externalPaused?: boolean | undefined;
  tapPulseKey?: number | undefined;
  compact?: boolean | undefined;
}) {
  const osReduced = usePrefersReducedMotion();
  const initialReduced = Boolean(reducedMotion || osReduced);

  const [userPaused, setUserPaused] = useState<boolean>(initialReduced);
  const [slowMode, setSlowMode] = useState(false);
  const [beat, setBeat] = useState(1);
  const [videoFailed, setVideoFailed] = useState(false);
  const [tapAnimating, setTapAnimating] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevStepRef = useRef<string>("");

  const activeSrc = customImageUrl || src;
  const showVideo = Boolean(videoSrc && !customImageUrl && !videoFailed);
  const hasOverlay = Boolean(!showVideo && !customImageUrl && motionOverlay !== "none");
  const effectivePaused = Boolean(externalPaused || userPaused);
  const isPlaying = !effectivePaused;

  useEffect(() => {
    const key = `${src}|${videoSrc ?? ""}|${cueKind}|${motionOverlay}`;
    if (prevStepRef.current !== key) {
      prevStepRef.current = key;
      setBeat(1);
      setVideoFailed(false);
      setUserPaused(initialReduced);
    }
  }, [src, videoSrc, cueKind, motionOverlay, initialReduced]);

  useEffect(() => {
    if (initialReduced) {
      setUserPaused(true);
    }
  }, [initialReduced]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.playbackRate = slowMode ? 0.65 : 1;
    if (effectivePaused) {
      el.pause();
    } else {
      void el.play().catch(() => {});
    }
  }, [effectivePaused, slowMode, videoSrc, showVideo]);

  useEffect(() => {
    if (!isPlaying || cueKind !== "repeat-3") return;
    const id = window.setInterval(() => {
      setBeat((b) => (b >= 3 ? 1 : b + 1));
    }, slowMode ? 2100 : 1500);
    return () => window.clearInterval(id);
  }, [isPlaying, cueKind, slowMode, src]);

  useEffect(() => {
    if (!tapPulseKey || effectivePaused || initialReduced) return;
    setTapAnimating(true);
    const t = window.setTimeout(() => setTapAnimating(false), 650);
    return () => window.clearTimeout(t);
  }, [tapPulseKey, effectivePaused, initialReduced]);

  const isMultiply = blendMode === "multiply";

  return (
    <div
      className={`relative flex size-full items-center justify-center overflow-hidden rounded-2xl ${
        !isPlaying ? "wudu-paused" : ""
      }`}
    >
      <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl">
        {showVideo ? (
          <video
            ref={videoRef}
            src={videoSrc}
            poster={activeSrc}
            autoPlay={!effectivePaused}
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            aria-label={alt}
            className={
              isMultiply
                ? "max-h-full max-w-full rounded-2xl object-contain mix-blend-multiply"
                : "size-full rounded-2xl object-cover"
            }
          />
        ) : (
          <div
            className={`relative flex size-full items-center justify-center ${
              isPlaying && !initialReduced && !hasOverlay ? "calm-ambient-drift" : ""
            }`}
          >
            <WuduIllustration
              src={activeSrc}
              alt={alt}
              fallbackEmoji={fallbackEmoji}
              eager
              className={
                isMultiply
                  ? "max-h-full max-w-full rounded-2xl object-contain mix-blend-multiply"
                  : "size-full rounded-2xl object-cover"
              }
              emojiClassName="text-[7rem] leading-none"
            />
            {isPlaying && hasOverlay && (
              <MotionOverlayLayer overlay={motionOverlay} slowMode={slowMode} />
            )}
          </div>
        )}
      </div>

      {/* Soft non-flashing tap feedback ring */}
      {tapAnimating && (
        <div
          aria-hidden
          className="calm-tap-ring pointer-events-none absolute inset-1 rounded-2xl border-2 border-[var(--wudu-water)]/55"
        />
      )}

      {/* Bottom-left calm action guide pill */}
      {!compact && (actionCue || cueKind !== "none") && (
        <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 rounded-full border border-[var(--wudu-border)] bg-white/95 px-3 py-1 text-xs font-bold text-[var(--wudu-water)] shadow-xs">
          {actionCue && <span>{actionCue}</span>}
          <CueBadge cueKind={cueKind} beat={beat} playing={isPlaying} />
        </div>
      )}

      {/* Top-right interactive motion controls: Slow 0.65x + Pause/Play */}
      {!customImageUrl && !compact && (
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          {allowSlow && (showVideo || hasOverlay) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSlowMode((s) => !s);
              }}
              aria-label={slowMode ? "Normal animation speed" : "Slow animation speed"}
              aria-pressed={slowMode}
              title={slowMode ? "Switch to normal speed (1x)" : "Slow down animation (0.65x)"}
              className={`wudu-focus inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3 text-xs font-extrabold shadow-xs transition-colors cursor-pointer ${
                slowMode
                  ? "border-[var(--wudu-sage)] bg-[var(--wudu-sage-soft)] text-[var(--wudu-sage)]"
                  : "border-[var(--wudu-border)] bg-white/95 text-[var(--wudu-water)] hover:bg-[var(--wudu-water-soft)]"
              }`}
            >
              <Gauge className="size-3.5 shrink-0" aria-hidden />
              <span>{slowMode ? "0.65×" : "Slow"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setUserPaused((p) => !p);
            }}
            aria-label={effectivePaused ? "Play step animation" : "Pause step animation"}
            aria-pressed={!effectivePaused}
            title={effectivePaused ? "Play animation" : "Pause animation"}
            className="wudu-focus inline-flex size-[44px] items-center justify-center rounded-full border border-[var(--wudu-border)] bg-white/95 text-[var(--wudu-water)] shadow-xs transition-colors hover:bg-[var(--wudu-water-soft)] cursor-pointer"
          >
            {effectivePaused ? (
              <Play className="size-4 fill-current" aria-hidden />
            ) : (
              <Pause className="size-4" aria-hidden />
            )}
          </button>
        </div>
      )}

      {/* Compact corner Pause/Play button for Section Hero */}
      {compact && showVideo && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setUserPaused((p) => !p);
          }}
          aria-label={effectivePaused ? "Play preview animation" : "Pause preview animation"}
          aria-pressed={!effectivePaused}
          className="wudu-focus absolute right-1.5 bottom-1.5 inline-flex size-8 items-center justify-center rounded-full border border-[var(--wudu-border)] bg-white/95 text-[var(--wudu-water)] shadow-xs transition-colors hover:bg-[var(--wudu-water-soft)] cursor-pointer"
        >
          {effectivePaused ? (
            <Play className="size-3.5 fill-current" aria-hidden />
          ) : (
            <Pause className="size-3.5" aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}
