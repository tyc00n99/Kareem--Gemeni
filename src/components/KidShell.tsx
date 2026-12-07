import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useMe } from "@/hooks/use-me";
import { useChildSettings, useLearningProfile } from "@/hooks/use-kid";
import { AacBar } from "@/components/AacBar";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { setAutoSpeech, setVoiceVolume, stopSpeaking } from "@/lib/speech";
import { deriveExperience } from "@/lib/experience";
import { useKidLiveSync } from "@/hooks/use-live-progress";
import { useEffect, useLayoutEffect } from "react";

export function KidShell({ children, back }: { children: ReactNode; back?: boolean }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { data: me } = useMe();
  const { data: settings, isFetched: settingsReady } = useChildSettings(me?.id);
  const qc = useQueryClient();
  const [onBreak, setOnBreak] = useState(false);
  const { data: profile, isFetched: profileReady } = useLearningProfile(me?.id);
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
    <div className={`min-h-screen bg-sky-gradient pb-28 ${exp.reduced ? "calm" : ""} ${exp.motion === "high" ? "lively" : ""} ${exp.dim ? "dim" : ""}`}>
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-4">
        {back ? (
          <Button asChild variant="kid" className="h-12 rounded-full px-5 text-lg">
            <Link to="/kid">🏠 Home</Link>
          </Button>
        ) : (
          <span className="font-display text-xl font-bold text-primary">
            {me?.profile?.avatar} {me?.profile?.display_name}
            <span className="block text-xs font-semibold text-muted-foreground">Kareem Learning Explorer</span>
          </span>
        )}
        <div className="flex gap-2">
          <Button asChild variant="kid" className="h-12 rounded-full px-4 text-base">
            <Link to="/kid/talk">💬 Talk</Link>
          </Button>
          <Button variant="kid" className="h-12 rounded-full px-4" onClick={toggleCalm} aria-label="Calm mode">
            {calm ? "🔇 Calm" : "🔈 Calm"}
          </Button>
          <Button variant="peach" className="h-12 rounded-full px-4 text-base" onClick={() => { stopSpeaking(); setOnBreak(true); }}>
            ✋ Break
          </Button>
        </div>
      </header>
      {exp.visualFirst && (
        <p className="mx-auto mb-2 max-w-4xl px-4 text-sm font-semibold text-muted-foreground">👀 Picture mode: read and look — tap 🔊 if you want to hear it.</p>
      )}
      <main className="mx-auto max-w-4xl px-4 pb-16">{settingsReady && profileReady ? children : <p role="status" className="py-10 text-center text-muted-foreground">Loading…</p>}</main>
      <AacBar extra={(profile?.aac_buttons as { emoji: string; label: string }[] | undefined) ?? []} onBreak={() => { stopSpeaking(); setOnBreak(true); }} />
      {onBreak && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-secondary p-6 text-center">
          <div className="size-40 rounded-full bg-sky animate-pulse [animation-duration:4s]" />
          <p className="font-display text-3xl font-bold">Breathe in… breathe out…</p>
          <p className="text-lg text-muted-foreground">Take as long as you need.</p>
          <Button size="xl" onClick={() => setOnBreak(false)}>I'm ready 👍</Button>
        </div>
      )}
    </div>
  );
}
