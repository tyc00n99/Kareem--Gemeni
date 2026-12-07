import { deriveExperience } from "@/lib/experience";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Lesson, Step } from "@/lib/content";
import { morePrompt, nextStepPrompt, PROMPT_LEVELS, stepHistory, supportsFor, type Prompt, type StepAttempt } from "@/lib/aba";
import { prepareSpeech, speak, stopSpeaking } from "@/lib/speech";
import { useAttempts, useAwardToken, useChildSettings, useChildSteps, useLearningProfile } from "@/hooks/use-kid";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/SpeakButton";
import { Celebrate } from "@/components/Celebrate";
import { Progress } from "@/components/ui/progress";
import { Mascot } from "@/components/Mascot";

/**
 * Task-analysis player. Each step is one teaching trial:
 * instruction → (wait time) → response → supportive feedback, with the prompt level picked per step
 * from that step's own history and the caregiver's hierarchy.
 */
export function LessonPlayer({ lesson, childId }: { lesson: Lesson; childId: string }) {
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const { data: profile } = useLearningProfile(childId);
  const { data: stepData } = useChildSteps(childId, lesson);
  const award = useAwardToken(childId);
  const qc = useQueryClient();

  const steps = stepData?.steps ?? lesson.steps.map((s, i) => ({ ...s, key: String(i) }));
  const hierarchy = ((profile?.prompt_hierarchy?.length ? profile.prompt_hierarchy : PROMPT_LEVELS) as Prompt[]).filter((p) =>
    (PROMPT_LEVELS as readonly string[]).includes(p),
  );
  const fadeAfter = profile?.fade_after_sessions ?? 2;
  const locked = profile?.locked_supports ?? [];
  const exp = deriveExperience(settings, profile);
  const quiet = !exp.autoSpeech;
  const reduced = exp.reduced;
  const waitSec = profile?.wait_time_sec ?? 5;
  const errorless = profile?.errorless ?? true;
  const mode = profile?.response_mode ?? "both";

  const lessonAttempts = useMemo(
    () =>
      (attempts ?? [])
        .filter((a) => a.lesson_id === lesson.id)
        .map((a): StepAttempt => ({ ...a, step_key: a.step_key ?? String(a.step_index), correct: a.correct ?? true })),
    [attempts, lesson.id],
  );

  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [i, setI] = useState(0);
  const [done, setDone] = useState<null | { reward: string | null }>(null);
  const step = steps[i];

  const startPrompt = useMemo(
    () => (step ? nextStepPrompt(stepHistory(lessonAttempts, step.key!), hierarchy, fadeAfter) : "model"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step?.key, i, sessionId],
  );

  async function record(prompt: Prompt, correct: boolean, opportunities: number) {
    stopSpeaking();
    await supabase.from("attempts").insert({
      child_id: childId,
      lesson_id: lesson.id,
      session_id: sessionId,
      step_index: i,
      step_key: step!.key!,
      prompt_level: prompt,
      correct,
      opportunities,
    });
    if (i + 1 < steps.length) setI(i + 1);
    else {
      // Reinforce effort and participation: finishing the lesson always earns the star, whatever the accuracy.
      const reached = profile?.token_board === false ? false : await award();
      qc.invalidateQueries({ queryKey: ["attempts", childId] });
      setDone({ reward: reached ? (settings?.reward_name ?? "a reward") : null });
    }
  }

  if (done) {
    return (
      <Celebrate
        reward={done.reward}
        quiet={quiet || profile?.praise === false}
        still={!exp.celebrations}
        moveBreak={exp.movementBreaks}
        onAgain={() => {
          setSessionId(crypto.randomUUID());
          setI(0);
          setDone(null);
        }}
      />
    );
  }
  if (!step) return null;

  const useChoice = mode === "choice" || (mode === "both" && (step.response === "choice" || (!step.response && ["wudu", "prayer"].includes(lesson.section))));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{lesson.emoji}</span>
        <h1 className="text-2xl font-bold md:text-3xl">{lesson.title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <Progress value={((i + 1) / steps.length) * 100} className="h-4" />
        <span className="whitespace-nowrap font-bold text-muted-foreground">{i + 1} / {steps.length}</span>
      </div>
      <TeachingTrial
        key={`${sessionId}-${i}`}
        step={step}
        steps={steps}
        index={i}
        startPrompt={startPrompt}
        hierarchy={hierarchy}
        locked={locked}
        quiet={quiet}
        reduced={reduced}
        waitSec={waitSec}
        errorless={errorless}
        choice={useChoice}
        onResponse={record}
      />
    </div>
  );
}

type TrialProps = {
  step: Step;
  steps: Step[];
  index: number;
  startPrompt: Prompt;
  hierarchy: Prompt[];
  locked: string[];
  quiet: boolean;
  reduced: boolean;
  waitSec: number;
  errorless: boolean;
  choice: boolean;
  onResponse: (prompt: Prompt, correct: boolean, opportunities: number) => void;
};

/** Reusable teaching trial: works for structured (choice) and naturalistic (do it, then tap) responses. */
export function TeachingTrial({ step, steps, index, startPrompt, hierarchy, locked, quiet, reduced, waitSec, errorless, choice, onResponse }: TrialProps) {
  const [prompt, setPrompt] = useState<Prompt>(startPrompt);
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const firstTryCorrect = useRef(true);
  const sup = supportsFor(prompt, locked);

  // Answer choices: this step + up to 2 other steps from the same task analysis.
  const options = useMemo(() => {
    const others = steps.map((s, k) => ({ s, k })).filter(({ s, k }) => k !== index && s.emoji !== step.emoji);
    const picks = others.sort(() => Math.random() - 0.5).slice(0, 2);
    return [{ s: step, k: index }, ...picks].sort(() => Math.random() - 0.5);
  }, [steps, step, index]);

  // Instruction presentation
  useEffect(() => {
    if (!quiet && sup.speak) speak(step.say ?? step.text, "en", step.arabic);
    return () => stopSpeaking();
  }, [quiet, sup.speak, step.say, step.text, step.arabic]);

  useEffect(() => {
    const next = steps[index + 1];
    if (quiet || !next) return;
    void prepareSpeech(next.say ?? next.text, "en", next.arabic);
  }, [index, quiet, steps[index + 1]?.say, steps[index + 1]?.text, steps[index + 1]?.arabic]);

  // Adjustable wait time (time delay): if no response, give the next level of help.
  useEffect(() => {
    if (prompt === hierarchy[0]) return;
    const t = setTimeout(() => setPrompt((p) => morePrompt(p, hierarchy)), Math.max(2, waitSec) * 1000);
    return () => clearTimeout(t);
  }, [prompt, waitSec, hierarchy]);

  function help() {
    setPrompt((p) => morePrompt(p, hierarchy));
  }

  function respond(correct: boolean, k?: number) {
    const n = tries + 1;
    setTries(n);
    if (correct) {
      if (!quiet) speak(firstTryCorrect.current ? "Yes! You did it!" : "Good trying! You got it!");
      setFeedback(firstTryCorrect.current ? "Yes! 🌟" : "You got it! 💚");
      setTimeout(() => onResponse(prompt, firstTryCorrect.current, n), 700);
    } else {
      firstTryCorrect.current = false;
      if (k !== undefined) setWrong((w) => [...w, k]);
      setFeedback("Let's try together 💚");
      if (!quiet) speak("Let's try together.");
      setPrompt((p) => morePrompt(p, hierarchy));
    }
  }

  const picture = step.image_url ? (
    <img src={step.image_url} alt={step.text} className="mx-auto max-h-56 rounded-2xl object-contain" />
  ) : (
    <div className={`text-[7rem] leading-none ${sup.demo && !reduced ? "animate-bounce [animation-duration:2s]" : ""}`} aria-hidden>{step.emoji}</div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-card p-6 text-center shadow-soft md:p-8">
        {sup.demo && (
          <div className="w-full rounded-2xl bg-secondary p-3">
            <p className="text-sm font-bold uppercase text-secondary-foreground">👀 Watch me</p>
            {step.video_url ? (
              <video src={step.video_url} controls autoPlay={!reduced} muted={quiet} playsInline className="mx-auto mt-2 max-h-64 rounded-xl" />
            ) : (
              <p className="mt-1 text-lg">Watch and listen: {step.text}</p>
            )}
          </div>
        )}
        {picture}
        {step.arabic && (
          <div className="space-y-1">
            <p dir="rtl" lang="ar" className="font-arabic text-4xl leading-relaxed md:text-5xl">{step.arabic}</p>
            {step.translit && <p className="text-lg italic text-muted-foreground">{step.translit}</p>}
          </div>
        )}
        {sup.text && <p className="text-2xl font-semibold md:text-3xl">{step.text}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <SpeakButton text={step.say ?? step.text} arabic={step.arabic} />
          {step.arabic && <SpeakButton text={step.arabic} lang="ar" label="🔊 Arabic" />}
          {prompt !== hierarchy[0] && (
            <Button variant="peach" className="rounded-full" onClick={help}>💡 Help me</Button>
          )}
        </div>
      </div>

      <div role="status"><Mascot size={64} say={feedback ?? (choice ? "Which picture shows this step?" : "Do this step, then tap I did it!")} mood={feedback?.startsWith("Yes") ? "cheer" : "happy"} /></div>

      {choice ? (
        <div>
                    <div className="grid grid-cols-3 gap-3">
            {options.map(({ s, k }) => {
              const isAnswer = k === index;
              const dim = wrong.includes(k) || (errorless && !isAnswer && (prompt === "model" || prompt === "verbal"));
              return (
                <button
                  key={k}
                  disabled={dim}
                  onClick={() => respond(isAnswer, k)}
                  aria-label={s.text}
                  className={`flex aspect-square flex-col items-center justify-center rounded-3xl border-4 bg-card text-6xl shadow-soft ${
                    sup.point && isAnswer ? "border-success ring-4 ring-success/30" : "border-transparent"
                  } ${dim ? "opacity-30" : ""}`}
                >
                  {s.image_url ? <img src={s.image_url} alt="" className="max-h-24 object-contain" /> : s.emoji}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <Button size="xl" variant="success" className={`w-full ${sup.point ? "ring-4 ring-success/40" : ""}`} onClick={() => respond(true)}>
          ✅ I did it!
        </Button>
      )}
    </div>
  );
}
