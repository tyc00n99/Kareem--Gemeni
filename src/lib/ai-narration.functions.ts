import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { narrationInput } from "@/lib/ai-narration";

export const generateNarration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => narrationInput.parse(input))
  .handler(async ({ data }) => {
    const { generateSpeech, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const result = await generateSpeech({
        model: "google/gemini-3.1-flash-tts-preview",
        contents: [{
          role: "user",
          parts: [{ text: `Read only the script below in ${data.lang === "ar" ? "Arabic, pronouncing every written vowel carefully" : "English"}. Use an exceptionally soft, warm feminine voice with a gentle rounded tone, like a caring teacher speaking quietly to one child nearby. Speak at a slow, unhurried pace with small natural pauses. Keep the vocal energy low and even, soften consonants and sentence beginnings, and finish sentences gently rather than brightly. Sound tender, reassuring and natural, never excited, booming, sing-song or theatrical. Do not whisper: every word must remain clearly audible and articulated, especially Arabic vowels. No music, sound effects or added words.\n\nScript:\n${data.text}` }],
        }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Sulafat" } } },
        },
      });
      const audio = await result.blob();
      if (!audio.size || !result.contentType.startsWith("audio/")) throw new Error("Invalid narration audio");
      return { audio: Buffer.from(await audio.arrayBuffer()).toString("base64"), contentType: result.contentType };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("Narration unavailable", { code: error.code, ids: error.ids });
      }
      throw new Error("The voice is unavailable right now. Please try Hear it again shortly.");
    }
  });