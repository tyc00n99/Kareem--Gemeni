import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, LoaderCircle, Square, Volume2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Lesson } from "@/lib/content";
import { nextStepPrompt, PROMPT_LEVELS, stepHistory, type Prompt, type StepAttempt } from "@/lib/aba";
import { isMastered, summarizeSessions, type Attempt } from "@/lib/mastery";
import { deriveExperience } from "@/lib/experience";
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
import { useAttempts, useAwardToken, useChildSettings, useChildSteps, useLearningProfile } from "@/hooks/use-kid";
import { useMe } from "@/hooks/use-me";
import { SteppingStonePath, type PathCharacter } from "@/components/wudu/SteppingStonePath";
import { WuduAnimatedArt } from "@/components/wudu/WuduAnimatedArt";
import { resolveWuduArt } from "@/components/wudu/wudu-art";
import { CalmAnimatedArt } from "@/components/calm/CalmAnimatedArt";
import { CalmFinishScreen } from "@/components/calm/CalmFinishScreen";
import { resolveSectionArt, resolveSectionFinishArt, sectionDestinationLabel } from "@/components/calm/section-art";
import { toast } from "sonner";
import "@/components/wudu/wudu.css";

/**
 * Calm, one-idea-per-screen lesson player shared across all non-story sections:
 * - Picture card (~50-55% stage height on phone, balanced side-by-side on iPad landscape)
 * - Single short sentence in large rounded type (>=24px, line-height 1.4) + verbatim Arabic/translit
 * - Storybook SteppingStonePath progress
 * - Fixed Back / Hear / Next bottom bar (>=60x60px touch targets, safe-area aware)
 * - Preserves Wudu's looping animations/videos, ABA attempt recording, and immediate Amina voice playback.
 */
export function CalmLessonPlayer({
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
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const { data: profile } = useLearningProfile(childId);
  const { data: stepData } = useChildSteps(childId, lesson);
  const award = useAwardToken(childId);
  const qc = useQueryClient();

  const isWudu = lesson.section === "wudu";
  const steps = stepData?.steps ?? lesson.steps.map((s, idx) => ({ ...s, key: String(idx) }));
  const hierarchy = ((profile?.prompt_hierarchy?.length ? profile.prompt_hierarchy : PROMPT_LEVELS) as Prompt[]).filter((p) =>
    (PROMPT_LEVELS as readonly string[]).includes(p),
  );
  const fadeAfter = profile?.fade_after_sessions ?? 2;
  const exp = deriveExperience(settings, profile);
  const quiet = !exp.autoSpeech;
  const reduced = exp.reduced;
  const character: PathCharacter = /noor/i.test(
    `${me?.profile?.display_name ?? ""} ${me?.profile?.kid_username ?? ""}`,
  )
    ? "noor"
    : "kareem";

  const pathSteps = useMemo(
    () =>
      steps.map((s, idx) => ({
        key: s.key,
        text: s.text,
        emoji: s.emoji,
        action: isWudu ? resolveWuduArt(lesson.id, s, idx).action : undefined,
      })),
    [steps, lesson.id, isWudu],
  );

  const lessonAttempts = useMemo(
    () =>
      (attempts ?? [])
        .filter((a) => a.lesson_id === lesson.id)
        .map((a): StepAttempt => ({ ...a, step_key: a.step_key ?? String(a.step_index), correct: a.correct ?? true })),
    [attempts, lesson.id],
  );

  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [skipFinishSpeak, setSkipFinishSpeak] = useState(false);
  const [unlockedNext, setUnlockedNext] = useState(false);
  const [tapPulseKey, setTapPulseKey] = useState(0);
  const [saving] = useState(false);
  const spokenKeyRef = useRef<string | null>(null);
  const pendingInsertsRef = useRef<PromiseLike<unknown>[]>([]);
  const sessionAttemptsRef = useRef<Attempt[]>([]);

  const step = steps[i];
  const voiceState = useSyncExternalStore(subscribeVoice, getVoiceState, getServerVoiceState);

  const startPrompt = useMemo(
    () => (step ? nextStepPrompt(stepHistory(lessonAttempts, step.key!), hierarchy, fadeAfter) : "model"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step?.key, i, sessionId],
  );

  function speakStepImmediate(targetStep: (typeof steps)[number] | undefined, stepKey: string) {
    if (!targetStep || quiet || getClipVolume() === 0) return;
    spokenKeyRef.current = stepKey;
    if (targetStep.arabic) speakStep(targetStep.say ?? targetStep.text, targetStep.arabic);
    else speakNow(targetStep.say ?? targetStep.text, "en");
  }

  useEffect(() => {
    if (done || !step || quiet) return;
    const stepKey = `${sessionId}-${i}`;
    if (spokenKeyRef.current === stepKey) return;
    spokenKeyRef.current = stepKey;
    speak(step.say ?? step.text, "en", step.arabic);
    return () => stopSpeaking();
  }, [done, quiet, step?.say, step?.text, step?.arabic, i, sessionId]);

  useEffect(() => {
    const next = steps[i + 1];
    if (done || quiet || !next) return;
    void prepareSpeech(next.say ?? next.text, "en", next.arabic);
  }, [done, i, quiet, steps]);

  function handleHearStep() {
    if (!step) return;
    setTapPulseKey((k) => k + 1);
    if (voiceState !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right to turn voice on.");
      return;
    }
    if (step.arabic) speakStep(step.say ?? step.text, step.arabic);
    else speakNow(step.say ?? step.text, "en");
  }

  function handleHearArabic() {
    if (!step?.arabic) return;
    if (voiceState !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right to turn voice on.");
      return;
    }
    speakNow(step.arabic, "ar");
  }

  function handleBack() {
    stopSpeaking();
    if (i > 0) {
      const prevIdx = i - 1;
      setI(prevIdx);
      speakStepImmediate(steps[prevIdx], `${sessionId}-${prevIdx}`);
      return;
    }
    navigate({ to: "/kid/section/$sectionId", params: { sectionId: lesson.section } });
  }

  function handleNext() {
    if (!step || saving) return;
    stopSpeaking();

    const attemptPayload = {
      child_id: childId,
      lesson_id: lesson.id,
      session_id: sessionId,
      step_index: i,
      step_key: step.key!,
      prompt_level: startPrompt,
      correct: true,
      opportunities: 1,
    };

    if (i + 1 < steps.length) {
      const nextIdx = i + 1;
      setI(nextIdx);
      speakStepImmediate(steps[nextIdx], `${sessionId}-${nextIdx}`);
      sessionAttemptsRef.current.push({
        lesson_id: lesson.id,
        session_id: sessionId,
        prompt_level: startPrompt,
        correct: true,
        created_at: new Date().toISOString(),
        step_index: i,
        step_key: step.key!,
      });
      pendingInsertsRef.current.push(supabase.from("attempts").insert(attemptPayload).then(() => {}));
      return;
    }

    sessionAttemptsRef.current.push({
      lesson_id: lesson.id,
      session_id: sessionId,
      prompt_level: startPrompt,
      correct: true,
      created_at: new Date().toISOString(),
      step_index: i,
      step_key: step.key!,
    });
    const combined = [
      ...(attempts ?? []).filter((a) => a.lesson_id === lesson.id),
      ...sessionAttemptsRef.current,
    ];
    const masteredNow = isMastered(
      summarizeSessions(combined),
      settings?.mastery_pct ?? 80,
      settings?.mastery_sessions ?? 3,
    );

    const canSpeakFinish = !quiet && profile?.praise !== false && getClipVolume() > 0;
    if (canSpeakFinish) {
      speakNow("MashaAllah! Great job!", "en");
      setSkipFinishSpeak(true);
    } else {
      setSkipFinishSpeak(false);
    }
    setUnlockedNext(masteredNow);
    setDone(true);

    void (async () => {
      pendingInsertsRef.current.push(supabase.from("attempts").insert(attemptPayload).then(() => {}));
      await Promise.all(pendingInsertsRef.current);
      if (profile?.token_board !== false) {
        await award();
      }
      qc.invalidateQueries({ queryKey: ["attempts", childId] });
    })();
  }

  const destinationLabel = sectionDestinationLabel(lesson.section);

  if (done) {
    const finishArt = resolveSectionFinishArt(lesson);
    return (
      <CalmFinishScreen
        sectionId={lesson.section}
        lessonTitle={lesson.title}
        art={{
          src: finishArt.src,
          alt: finishArt.alt,
          fallbackEmoji: lesson.emoji,
          videoSrc: finishArt.videoSrc,
          blendMode: finishArt.blendMode,
          actionCue: finishArt.actionCue,
        }}
        useWuduAnimatedArt={isWudu}
        destinationLabel={destinationLabel}
        quiet={quiet || profile?.praise === false}
        skipInitialSpeak={skipFinishSpeak}
        steps={pathSteps}
        character={character}
        reducedMotion={reduced}
        dim={exp.dim}
        nextLesson={unlockedNext ? nextLesson : undefined}
        onAgain={() => {
          const nextSession = crypto.randomUUID();
          spokenKeyRef.current = null;
          pendingInsertsRef.current = [];
          sessionAttemptsRef.current = [];
          setUnlockedNext(false);
          setSkipFinishSpeak(false);
          setSessionId(nextSession);
          setI(0);
          setDone(false);
          speakStepImmediate(steps[0], `${nextSession}-0`);
        }}
      />
    );
  }

  if (!step) return null;

  const wuduArt = isWudu ? resolveWuduArt(lesson.id, step, i) : null;
  const calmArt = !isWudu ? resolveSectionArt(lesson, step, i) : null;

  return (
    <div className="space-y-3 pt-1 md:space-y-4">
      {/* Subtle lesson title + storybook Stepping-Stone Path progress */}
      <div className="flex flex-col items-center gap-1.5 text-center md:gap-2">
        <h1 className="text-lg font-bold text-[var(--wudu-muted)] md:text-xl">{lesson.title}</h1>
        <SteppingStonePath
          steps={pathSteps}
          current={i}
          character={character}
          reducedMotion={reduced}
          dim={exp.dim}
          destinationLabel={destinationLabel}
        />
      </div>

      {/* Main one-idea-per-screen stage */}
      <article
        key={`${sessionId}-${i}`}
        className="wudu-step-enter md:grid md:min-h-[46dvh] md:grid-cols-[1.2fr_1fr] md:items-center md:gap-8"
      >
        <div
          role="button"
          tabIndex={0}
          onClick={handleHearStep}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleHearStep();
            }
          }}
          aria-label={`Hear step: ${step.text}`}
          className="wudu-card wudu-focus calm-interactive-card block w-full cursor-pointer overflow-hidden p-3 text-left transition-colors hover:border-[var(--wudu-water)]/50 sm:p-4"
        >
          <div className="wudu-art-frame flex h-[29dvh] max-h-[285px] min-h-[175px] w-full items-center justify-center overflow-hidden p-2 md:h-[44dvh] md:max-h-[400px]">
            {step.video_url ? (
              <video
                src={step.video_url}
                controls
                autoPlay={!reduced}
                muted={quiet}
                playsInline
                className="max-h-full max-w-full rounded-2xl object-contain"
              />
            ) : wuduArt ? (
              <WuduAnimatedArt
                src={wuduArt.src}
                alt={wuduArt.alt}
                fallbackEmoji={step.emoji}
                action={wuduArt.action}
                customImageUrl={step.image_url}
                videoSrc={wuduArt.videoSrc}
              />
            ) : (
              <CalmAnimatedArt
                src={calmArt!.src}
                alt={calmArt!.alt}
                fallbackEmoji={step.emoji}
                videoSrc={calmArt!.videoSrc}
                motionOverlay={calmArt!.motionOverlay}
                blendMode={calmArt!.blendMode}
                actionCue={calmArt!.actionCue}
                cueKind={calmArt!.cueKind}
                allowSlow={calmArt!.allowSlow}
                reducedMotion={reduced}
                tapPulseKey={tapPulseKey}
              />
            )}
          </div>
        </div>

        {/* Single short sentence + optional verbatim Arabic */}
        <div className="mt-3 flex flex-col items-center justify-center gap-2.5 px-2 text-center md:mt-0 md:items-start md:gap-4 md:px-4 md:text-left">
          <p className="text-[1.5rem] font-extrabold leading-[1.4] tracking-tight text-[var(--wudu-ink)] sm:text-[1.75rem]">
            {step.text}
          </p>

          {step.arabic && (
            <button
              type="button"
              onClick={handleHearArabic}
              aria-label={`Hear Arabic: ${step.translit ?? step.arabic}`}
              className={`wudu-focus calm-interactive-card inline-flex flex-col items-center rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 py-2 text-center transition-colors hover:bg-[var(--wudu-water-soft)] md:items-start md:px-5 md:py-3 md:text-left ${
                voiceState === "playing" && !reduced ? "calm-arabic-glow" : ""
              }`}
            >
              <span dir="rtl" lang="ar" className="font-arabic text-2xl leading-relaxed text-[var(--wudu-ink)] sm:text-3xl md:text-4xl">
                {step.arabic}
              </span>
              {step.translit && (
                <span className="mt-0.5 text-sm font-semibold italic text-[var(--wudu-muted)] md:mt-1 md:text-base">
                  {step.translit}
                </span>
              )}
            </button>
          )}
        </div>
      </article>

      {/* Fixed Bottom Navigation Bar — Back / Hear / Next */}
      <nav
        aria-label="Lesson step navigation"
        className="wudu-bottom-bar wudu-safe-bottom fixed inset-x-0 bottom-0 z-30 px-4 pt-3"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            aria-label={i > 0 ? "Previous step" : "Back to lessons"}
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl border border-[var(--wudu-border)] bg-[var(--wudu-surface)] px-4 text-lg font-bold text-[var(--wudu-ink)] transition-colors hover:bg-[var(--wudu-sand-soft)]"
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleHearStep}
            aria-label={voiceState === "idle" ? "Hear this step" : "Stop voice"}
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
            disabled={saving}
            onClick={handleNext}
            aria-label={i + 1 < steps.length ? "Next step" : "Finish lesson"}
            className="wudu-focus inline-flex min-h-[60px] min-w-[88px] items-center justify-center gap-2 rounded-2xl bg-[var(--wudu-water)] px-5 text-lg font-extrabold text-white transition-colors hover:bg-[var(--wudu-water-hover)] disabled:opacity-60"
          >
            <span>Next</span>
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </button>
        </div>
      </nav>
    </div>
  );
}
