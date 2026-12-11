import { useEffect, useRef, useState } from "react";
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

function hasFlowingWater(kind: WuduActionKind): boolean {
  return (
    kind === "hands" ||
    kind === "mouth" ||
    kind === "nose" ||
    kind === "face" ||
    kind === "right-arm" ||
    kind === "left-arm" ||
    kind === "right-foot" ||
    kind === "left-foot"
  );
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
 * Displays the soft watercolor storybook illustration (or looping image-to-video MP4 when supplied)
 * with subtle water shimmer on flowing-water steps, a calm 1-2-3 pacing pill, and Pause/Play control.
 */
export function WuduAnimatedArt({
  src,
  alt,
  fallbackEmoji,
  action,
  customImageUrl,
  videoSrc,
}: {
  src: string;
  alt: string;
  fallbackEmoji: string;
  action: WuduActionKind;
  customImageUrl?: string | undefined;
  videoSrc?: string | undefined;
}) {
  const repeats = repeatTarget(action);
  const [paused, setPaused] = useState(false);
  const [beat, setBeat] = useState(1);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isPlaying = !paused;
  const activeSrc = customImageUrl || src;
  const showVideo = Boolean(videoSrc && !customImageUrl && !videoFailed);
  const showWaterOverlay = isPlaying && !customImageUrl && !showVideo && hasFlowingWater(action);

  useEffect(() => {
    setBeat(1);
    setVideoFailed(false);
  }, [src, action, videoSrc]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (paused) {
      el.pause();
    } else {
      void el.play().catch(() => {});
    }
  }, [paused, videoSrc]);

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
      <div
        className={
          showVideo
            ? "relative flex size-full items-center justify-center"
            : "relative flex aspect-square h-full max-h-full max-w-full items-center justify-center"
        }
      >
        {showVideo ? (
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay={!paused}
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            aria-label={alt}
            className="max-h-full max-w-full rounded-2xl object-contain mix-blend-multiply"
          />
        ) : (
          <WuduIllustration
            src={activeSrc}
            alt={alt}
            fallbackEmoji={fallbackEmoji}
            eager
            className="size-full rounded-2xl object-contain mix-blend-multiply"
            emojiClassName="text-[7rem] leading-none"
          />
        )}

        {/* Subtle flowing-water shimmer & droplets aligned to faucet/sink zone */}
        {showWaterOverlay && (
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden
          >
            {action === "right-foot" ? (
              <g>
                <line x1="60" y1="108" x2="60" y2="152" stroke="#b9e6ff" strokeWidth="2.4" strokeLinecap="round" className="wudu-stream-flow" opacity="0.7" />
                <circle cx="57" cy="126" r="2.2" fill="#7ecdf8" className="wudu-drop" />
                <circle cx="64" cy="134" r="2" fill="#a8e1ff" className="wudu-drop-delay-1" />
                <ellipse cx="62" cy="166" rx="13" ry="3.5" fill="none" stroke="#6cc2f5" strokeWidth="1.8" className="wudu-ripple" />
              </g>
            ) : (
              <g>
                <line x1="138" y1="108" x2="138" y2="154" stroke="#b9e6ff" strokeWidth="2.4" strokeLinecap="round" className="wudu-stream-flow" opacity="0.7" />
                <circle cx="135" cy="122" r="2.2" fill="#7ecdf8" className="wudu-drop" />
                <circle cx="142" cy="130" r="2" fill="#a8e1ff" className="wudu-drop-delay-1" />
                <ellipse cx="138" cy="168" rx="13" ry="3.5" fill="none" stroke="#6cc2f5" strokeWidth="1.8" className="wudu-ripple" />
              </g>
            )}
          </svg>
        )}
      </div>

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

      {/* Top-right subtle Pause/Play control */}
      {!customImageUrl && (hasFlowingWater(action) || showVideo || repeats > 1) && (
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
