import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, LoaderCircle } from "lucide-react";
import { importVoice } from "@/lib/voice.functions";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/SpeakButton";

export function VoiceImport() {
  const copy = useServerFn(importVoice);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  return (
    <section className="mt-8 space-y-3 border-t pt-5">
      <h2 className="text-xl font-bold">Narration</h2>
      <Button variant="outline" disabled={busy} onClick={async () => {
        setBusy(true); setResult("");
        try {
          const data = await copy();
          setResult(`${data.copied} copied · ${data.skipped} already saved${data.failed.length ? ` · ${data.failed.length} failed: ${data.failed.join(", ")}` : " · All clips ready"}`);
        } catch (error) { setResult(error instanceof Error ? error.message : "Could not copy voice clips. Try again."); }
        finally { setBusy(false); }
      }}>
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Copy className="size-4" />}
        {busy ? "Copying original recordings…" : "Restore original recordings"}
      </Button>
      <SpeakButton text="Allah is One." label="🔊 Hear the AI voice" />
      {result && <p role="status" className="break-words text-sm text-muted-foreground">{result}</p>}
    </section>
  );
}