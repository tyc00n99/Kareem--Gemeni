import { useEffect, useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Home, RotateCcw, Square, Volume2 } from "lucide-react";
import { getServerVoiceState, getVoiceState, speak, speakNow, stopSpeaking, subscribeVoice } from "@/lib/speech";
import { getClipVolume } from "@/lib/voice";
import { WuduAnimatedArt } from "@/components/wudu/WuduAnimatedArt";
import { CalmAnimatedArt } from "@/components/calm/CalmAnimatedArt";
import { SteppingStonePath, type PathCharacter, type SteppingStoneStep } from "@/components/wudu/SteppingStonePath";
import { toast } from "sonner";
import "@/components/wudu/wudu.css";

/**
 * Calm, low-stimulation finish screen shared across all sections:
 * zero stars, zero confetti, zero timers, zero scores.
 */
export function CalmFinishScreen({
  sectionId,
  lessonTitle,
  art,
  useWuduAnimatedArt = false,
  destinationLabel = "All done",
  quiet,
  skipInitialSpeak = false,
  steps,
  character = "kareem",
  reducedMotion = false,
  dim = false,
  nextLesson,
  onAgain,
}: {
  sectionId: string;
  lessonTitle: string;
  art: {
    src: string;
    alt: string;
    fallbackEmoji: string;
    videoSrc?: string | undefined;
    blendMode?: "multiply" | "normal" | undefined;
    actionCue?: string | undefined;
  };
  useWuduAnimatedArt?: boolean | undefined;
  destinationLabel?: string | undefined;
  quiet?: boolean | undefined;
  skipInitialSpeak?: boolean | undefined;
  steps?: SteppingStoneStep[] | undefined;
  character?: PathCharacter | undefined;
  reducedMotion?: boolean | undefined;
  dim?: boolean | undefined;
  nextLesson?: { id: string; title: string } | undefined;
  onAgain: () => void;
}) {
  const voiceState = useSyncExternalStore(subscribeVoice, getVoiceState, getServerVoiceState);
  const spokenCompletion = "MashaAllah! Great job!";

  useEffect(() => {
    if (!quiet && !skipInitialSpeak) speak(spokenCompletion);
    return () => stopSpeaking();
  }, [quiet, skipInitialSpeak]);

  function handleHear() {
    if (voiceState !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right to turn voice on.");
      return;
    }
    speakNow(spokenCompletion, "en");
  }

  return (
    <div className="space-y-4 pt-1">
      {steps && steps.length > 0 && (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-lg font-bold text-[var(--wudu-muted)] md:text-xl">{lessonTitle}</p>
          <SteppingStonePath
            steps={steps}
            current={steps.length - 1}
            completed
            character={character}
            reducedMotion={reducedMotion}
            dim={dim}
            destinationLabel={destinationLabel}
          />
        </div>
      )}

      <section className="wudu-step-enter wudu-card flex flex-col items-center gap-4 p-4 text-center md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-8 md:p-6 md:text-left">
        <div className="wudu-art-frame flex h-[36dvh] max-h-[340px] min-h-[210px] w-full items-center justify-center overflow-hidden p-2 md:h-[48dvh] md:max-h-[420px] md:p-3">
          {useWuduAnimatedArt ? (
            <WuduAnimatedArt
              src="/images/wudu/12-wudu-finish.webp"
              alt="Kareem and Noor standing peacefully side by side after completing wudu"
              fallbackEmoji={art.fallbackEmoji}
              action="finish"
              videoSrc="/videos/wudu/12-wudu-finish.mp4"
            />
          ) : (
            <CalmAnimatedArt
              src={art.src}
              alt={art.alt}
              fallbackEmoji={art.fallbackEmoji}
              videoSrc={art.videoSrc}
              blendMode={art.blendMode}
              actionCue={art.actionCue}
              reducedMotion={reducedMotion}
            />
          )}
        </div>

        <div className="flex flex-col items-center gap-3 md:items-start md:gap-4">
          <p className="text-base font-bold text-[var(--wudu-sage)]">{lessonTitle}</p>
          <h1 className="text-2xl font-extrabold leading-[1.25] text-[var(--wudu-ink)] sm:text-3xl md:text-4xl">
            MashaAllah! Great job!
          </h1>
          {nextLesson && (
            <p className="text-base font-bold text-[var(--wudu-water)]">
              Next level is open!
            </p>
          )}
          <div className="mt-1 flex flex-wrap justify-center gap-3 md:mt-2 md:justify-start">
            {nextLesson && (
              <Link
                to="/kid/lesson/$lessonId"
                params={{ lessonId: nextLesson.id }}
                onClick={() => stopSpeaking()}
                aria-label={`Open next level: ${nextLesson.title}`}
                className="wudu-focus inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-water)] px-6 text-lg font-extrabold text-white transition-colors hover:bg-[var(--wudu-water-hover)]"
              >
                <span>Next: {nextLesson.title}</span>
                <ArrowRight className="size-5 shrink-0" aria-hidden />
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onAgain();
              }}
              aria-label="Practice this lesson again"
              className="wudu-focus inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-6 text-lg font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-sand-soft)]"
            >
              <RotateCcw className="size-5 shrink-0" aria-hidden />
              <span>Again</span>
            </button>
            <Link
              to="/kid"
              onClick={() => stopSpeaking()}
              aria-label="Go to Kid Home"
              className="wudu-focus inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-sage)] px-6 text-lg font-bold text-white transition-colors hover:opacity-95"
            >
              <Home className="size-5 shrink-0" aria-hidden />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </section>

      <nav
        aria-label="Finish screen navigation"
        className="wudu-bottom-bar wudu-safe-bottom fixed inset-x-0 bottom-0 z-30 px-4 pt-3"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Link
            to="/kid/section/$sectionId"
            params={{ sectionId }}
            onClick={() => stopSpeaking()}
            aria-label="Back to lessons"
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-lg font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-sand-soft)]"
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
            <span>Back</span>
          </Link>

          <button
            type="button"
            onClick={handleHear}
            aria-label={voiceState === "idle" ? "Hear completion message" : "Stop voice"}
            className={`wudu-focus inline-flex min-h-[60px] max-w-[240px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-water)]/30 bg-[var(--wudu-water-soft)] px-5 text-lg font-extrabold text-[var(--wudu-water)] transition-colors ${
              voiceState === "playing" ? "wudu-hear-glow" : ""
            }`}
          >
            {voiceState === "playing" ? (
              <Square className="size-5 shrink-0 fill-current" aria-hidden />
            ) : (
              <Volume2 className="size-6 shrink-0" aria-hidden />
            )}
            <span>{voiceState === "idle" ? "Hear" : "Stop"}</span>
          </button>

          <Link
            to="/kid/section/$sectionId"
            params={{ sectionId }}
            onClick={() => stopSpeaking()}
            aria-label="Done, return to lessons"
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-water)] px-5 text-lg font-extrabold text-white transition-colors hover:bg-[var(--wudu-water-hover)]"
          >
            <span>Done</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
