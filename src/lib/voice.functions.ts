import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canImportVoice, VOICE_FILES } from "@/lib/voice-files";

/** App-internal import uses the project's authenticated server functions, not an Edge Function. */
export const importVoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: roles, error: roleError }, { data: admin, error: adminError }] = await Promise.all([
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
      context.supabase.rpc("is_admin"),
    ]);
    if (roleError || adminError || !canImportVoice((roles ?? []).map((r) => r.role), admin === true)) {
      throw new Error("Only parents, teachers or the owner can copy voice clips.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: buckets, error: bucketError } = await supabaseAdmin.storage.listBuckets();
    const bucket = buckets?.find((b) => b.id === "voice");
    if (bucketError || !bucket) {
      throw new Error("Voice storage is not ready yet. Please try again later.");
    }
    let copied = 0;
    let skipped = 0;
    const failed: string[] = [];
    // Bounded batches keep memory and outbound requests small in the server runtime.
    for (let i = 0; i < VOICE_FILES.length; i += 4) {
      await Promise.all(VOICE_FILES.slice(i, i + 4).map(async (file) => {
        try {
          const slash = file.lastIndexOf("/");
          const directory = file.slice(0, slash);
          const name = file.slice(slash + 1);
          const { data: existing, error: listError } = await supabaseAdmin.storage.from("voice").list(directory, { search: name });
          if (listError) throw listError;
          if (existing?.some((entry) => entry.name === name)) { skipped++; return; }
          const response = await fetch(`https://deen-steps.vercel.app/content/audio/${file}`, { signal: AbortSignal.timeout(20000) });
          if (!response.ok || !response.headers.get("content-type")?.includes("audio")) throw new Error("Audio unavailable");
          const body = await response.arrayBuffer();
          if (body.byteLength === 0 || body.byteLength > 10 * 1024 * 1024) throw new Error("Invalid audio size");
          const { error } = await supabaseAdmin.storage.from("voice").upload(file, body, { contentType: "audio/mpeg", upsert: true });
          if (error) throw error;
          copied++;
        } catch { failed.push(file); }
      }));
    }
    return { copied, skipped, failed };
  });