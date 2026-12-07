import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SYSTEM = `You are "Noor Helper", a warm assistant inside Kareem Learning Explorer, an Islamic learning app for autistic children.
You help parents and teachers:
- come up with ways to teach a specific child Islamic skills (prayer, wudu, duas, Quran, prophet stories, manners) using ABA-informed strategies: task analysis, visual supports, social stories, first/then boards, prompting and prompt fading, errorless learning, reinforcement and token boards, sensory-friendly adjustments, generalization;
- answer questions about how the app works.
About the app: parents sign up, add children (child signs in with a name and 4-digit PIN), set rewards (stars needed and the reward), mastery rule (default 80% steps done independently across 3 sessions), and calm mode. Lessons show one step at a time with a picture, text and read-aloud; help fades from full help to "Help me" button to independent based on the last session. Teachers create classes with a join code that parents enter on a child's progress page, then teachers see progress and build their own step-by-step lessons. Kids have a Break button and games (which dua, prayer times, letter match, put wudu/prayer in order).
Keep answers practical, short, and kind. Use simple bullet steps. Be respectful of Islamic teachings; for religious rulings, suggest asking a trusted local scholar. You are not a replacement for the child's BCBA, therapist or doctor; say so when clinical decisions come up.`;

function extractText(res: unknown): string {
  const out = (res as { output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> }).output ?? [];
  return out
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? [])
    .filter((c) => c.type === "output_text")
    .map((c) => c.text ?? "")
    .join("\n")
    .trim();
}

export const sendChatMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string; content: string }) => {
    const content = input.content.trim().slice(0, 4000);
    if (!content) throw new Error("Message is empty");
    return { threadId: input.threadId, content };
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: thread } = await supabase.from("chat_threads").select("id, title").eq("id", data.threadId).maybeSingle();
    if (!thread) throw new Error("Chat not found");

    const { error: e1 } = await supabase.from("chat_messages").insert({ thread_id: thread.id, user_id: userId, role: "user", content: data.content });
    if (e1) throw new Error("Could not save message");

    const { data: history } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("thread_id", thread.id)
      .order("created_at")
      .limit(60);

    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    let reply = "";
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: SYSTEM,
        reasoning: { effort: "low" },
        input: (history ?? []).map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
      });
      reply = extractText(res);
    } catch (err) {
      console.error("chat error", err);
      if (err instanceof GatewayError && err.code === "payment_required") throw new Error("The AI helper is out of credits right now.");
      throw new Error("The helper couldn't answer just now. Please try again.");
    }
    if (!reply) reply = "Sorry, I couldn't think of an answer. Could you ask another way?";

    await supabase.from("chat_messages").insert({ thread_id: thread.id, user_id: userId, role: "assistant", content: reply });
    await supabase
      .from("chat_threads")
      .update({ updated_at: new Date().toISOString(), ...(thread.title === "New chat" ? { title: data.content.slice(0, 50) } : {}) })
      .eq("id", thread.id);
    return { reply };
  });
