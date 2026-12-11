import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Hand, Volume2, VolumeX } from "lucide-react";
import { useMe } from "@/hooks/use-me";
import { useChildSettings, useLearningProfile } from "@/hooks/use-kid";
import { useKidLiveSync } from "@/hooks/use-live-progress";
import { supabase } from "@/integrations/supabase/client";
import { deriveExperience } from "@/lib/experience";
import { setAutoSpeech, setVoiceVolume, stopSpeaking } from "@/lib/speech";
import "@/components/wudu/wudu.css";

export type CalmBackTarget = "/kid" | { sectionId: string };

/**
 * Calm, sensory-friendly shell shared across all learning sections.
 * Mirrors KidShell's sensory/voice lifecycle without rendering the bottom AacBar
 * so lesson screens have an unobstructed fixed Back / Hear / Next navigation bar.
 */
export function CalmShell({
  children,
  backTo = "/kid",
  backLabel = "Home",
  withBottomBar = false,
}: {
  children: ReactNode;
  backTo?: CalmBackTarget;
  backLabel?: string;
  withBottomBar?: boolean;
}) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { data: me } = useMe();
  const { data: settings, isFetched: settingsReady } = useChildSettings(me?.id);
  const { data: profile, isFetched: profileReady } = useLearningProfile(me?.id);
  const qc = useQueryClient();
  const [onBreak, setOnBreak] = useState(false);

  const calm = settings?.calm_mode ?? false;
  useKidLiveSync(me?.id);
  const exp = deriveExperience(settings, profile);

  useLayoutEffect(() => {
    setVoiceVolume(exp.voiceVolume);
    setAutoSpeech(exp.autoSpeech);
    if (!exp.autoSpeech) stopSpeaking();
  }, [exp.voiceVolume, exp.autoSpeech]);

  useEffect(() => () => stopSpeaking(), [pathname]);

  async function toggleCalm() {
    if (!me) return;
    await supabase.from("child_settings").update({ calm_mode: !calm }).eq("child_id", me.id);
    qc.invalidateQueries({ queryKey: ["settings", me.id] });
  }

  return (
    <div
      className={`wudu-theme min-h-dvh ${withBottomBar ? "pb-32" : "pb-12"} ${exp.reduced ? "calm" : ""} ${exp.dim ? "dim" : ""}`}
    >
      <header className="wudu-safe-top mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
        {typeof backTo === "object" ? (
          <Link
            to="/kid/section/$sectionId"
            params={{ sectionId: backTo.sectionId }}
            aria-label={`Back to ${backLabel}`}
            className="wudu-focus inline-flex min-h-[60px] min-w-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-base font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-water-soft)]"
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
            <span className="truncate max-w-[160px] sm:max-w-none">{backLabel}</span>
          </Link>
        ) : (
          <Link
            to="/kid"
            aria-label="Back to Home"
            className="wudu-focus inline-flex min-h-[60px] min-w-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-base font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-water-soft)]"
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
            <span>Home</span>
          </Link>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleCalm}
            aria-label={calm ? "Turn voice back on" : "Quiet calm mode"}
            aria-pressed={calm}
            className="wudu-focus inline-flex min-h-[60px] min-w-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-base font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-water-soft)]"
          >
            {calm ? <VolumeX className="size-5 shrink-0" aria-hidden /> : <Volume2 className="size-5 shrink-0" aria-hidden />}
            <span className="hidden sm:inline">Calm</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setOnBreak(true);
            }}
            aria-label="Take a calm break"
            className="wudu-focus inline-flex min-h-[60px] min-w-[60px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-sand-soft)] px-4 text-base font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-border)]"
          >
            <Hand className="size-5 shrink-0" aria-hidden />
            <span>Break</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4">
        {settingsReady && profileReady ? (
          children
        ) : (
          <p role="status" className="py-16 text-center text-lg font-semibold text-[var(--wudu-muted)]">
            Loading…
          </p>
        )}
      </main>

      {onBreak && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Calm breathing break"
          className="bg-sky-gradient fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 p-6 text-center"
        >
          <div className="size-36 rounded-full bg-[var(--wudu-water-soft)] ring-8 ring-[var(--wudu-water)]/15" aria-hidden />
          <div className="space-y-2">
            <p className="text-3xl font-extrabold text-[var(--wudu-ink)]">Breathe in… breathe out…</p>
            <p className="text-lg font-medium text-[var(--wudu-muted)]">Take as long as you need.</p>
          </div>
          <button
            type="button"
            onClick={() => setOnBreak(false)}
            className="wudu-focus min-h-[64px] rounded-2xl bg-[var(--wudu-water)] px-8 text-xl font-bold text-white transition-colors hover:bg-[var(--wudu-water-hover)]"
          >
            I'm ready
          </button>
        </div>
      )}
    </div>
  );
}
