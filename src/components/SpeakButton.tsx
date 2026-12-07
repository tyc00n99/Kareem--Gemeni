import { useSyncExternalStore } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { getServerVoiceState, getVoiceState, speakNow, speakStep, stopSpeaking, subscribeVoice } from "@/lib/speech";
import { getClipVolume } from "@/lib/voice";
import { Button } from "@/components/ui/button";

export function SpeakButton({ text, arabic, lang = "en", label = "🔊 Hear it" }: { text: string; arabic?: string | undefined; lang?: "en" | "ar"; label?: string }) {
  const state = useSyncExternalStore(subscribeVoice, getVoiceState, getServerVoiceState);
  function handleClick() {
    if (state !== "idle") {
      stopSpeaking();
      return;
    }
    if (getClipVolume() === 0) {
      toast.info("Voice is muted. Tap Calm in the top right (or Sound settings) to turn voice on.");
      return;
    }
    if (arabic && lang === "en") speakStep(text, arabic);
    else speakNow(text, lang);
  }
  return (
    <Button variant="kid" className="h-12 rounded-full px-5 text-base" aria-label={state === "idle" ? label : "Stop voice"} onClick={handleClick}>
      {state === "loading" && <LoaderCircle className="size-4 animate-spin" />}
      {state === "loading" ? "Getting voice… Stop" : state === "playing" ? "⏹ Stop voice" : label}
    </Button>
  );
}
