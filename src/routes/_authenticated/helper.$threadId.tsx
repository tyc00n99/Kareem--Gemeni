import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sendChatMessage } from "@/lib/chat.functions";
import { useNewThread, useThreads } from "./helper.index";

export const Route = createFileRoute("/_authenticated/helper/$threadId")({
  head: () => ({ meta: [{ title: "Chat — Noor Helper" }, { name: "description", content: "Your conversation with Noor about supporting Islamic learning." }, { property: "og:title", content: "Chat — Noor Helper" }, { property: "og:description", content: "Your conversation with Noor about supporting Islamic learning." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "My son gets upset during wudu because of the water. Ideas?",
  "How can I teach Surah Al-Ikhlas to a child who is non-speaking?",
  "How do I set up rewards for my child?",
  "How do teachers add my child to their class?",
];

type Msg = { id: string; role: string; content: string };

function ChatPage() {
  const { threadId } = Route.useParams();
  const qc = useQueryClient();
  const send = useServerFn(sendChatMessage);
  const { data: threads } = useThreads();
  const newThread = useNewThread();
  const { data: saved } = useQuery({
    queryKey: ["messages", threadId],
    queryFn: async () =>
      ((await supabase.from("chat_messages").select("id, role, content").eq("thread_id", threadId).order("created_at")).data ?? []) as Msg[],
  });
  const [pending, setPending] = useState<string | null>(null);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => inputRef.current?.focus(), [threadId, pending]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [saved, pending]);

  async function submit(content: string) {
    if (!content.trim() || pending) return;
    setPending(content);
    setText("");
    try {
      await send({ data: { threadId, content } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      setText(content);
    } finally {
      await qc.invalidateQueries({ queryKey: ["messages", threadId] });
      qc.invalidateQueries({ queryKey: ["threads"] });
      setPending(null);
    }
  }

  const messages = saved ?? [];
  return (
    <GrownUpShell>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="hidden space-y-2 md:block">
          <Button className="w-full rounded-full" onClick={newThread}>+ New chat</Button>
          {threads?.map((t) => (
            <Link
              key={t.id}
              to="/helper/$threadId"
              params={{ threadId: t.id }}
              className={`block truncate rounded-xl px-3 py-2 text-sm ${t.id === threadId ? "bg-secondary font-semibold" : "hover:bg-muted"}`}
            >
              {t.title}
            </Link>
          ))}
        </aside>
        <section className="flex min-h-[70vh] flex-col rounded-3xl bg-card shadow-soft">
          <div className="flex items-center gap-3 border-b p-4">
            <Link to="/helper" className="text-sm text-primary md:hidden">← Chats</Link>
            <span className="text-2xl">🌙</span>
            <p className="font-display text-lg font-bold">Noor Helper</p>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && !pending && (
              <div className="space-y-2">
                <p className="text-muted-foreground">Try asking:</p>
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => submit(s)} className="block w-full rounded-2xl border p-3 text-left text-sm hover:bg-muted">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => <Bubble key={m.id} role={m.role} content={m.content} />)}
            {pending && (
              <>
                <Bubble role="user" content={pending} />
                <p className="animate-pulse text-muted-foreground">Noor Helper is thinking…</p>
              </>
            )}
            <div ref={endRef} />
          </div>
          <form
            className="flex gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit(text);
            }}
          >
            <Textarea
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(text);
                }
              }}
              placeholder="Ask about teaching ideas or the app…"
              className="min-h-12 resize-none"
              rows={2}
            />
            <Button type="submit" disabled={!text.trim() || !!pending} className="h-auto rounded-2xl px-5">Send</Button>
          </form>
        </section>
      </div>
    </GrownUpShell>
  );
}

function Bubble({ role, content }: { role: string; content: string }) {
  if (role === "user") {
    return <div className="ml-auto max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-primary-foreground">{content}</div>;
  }
  return (
    <div className="max-w-[95%] space-y-2 text-foreground [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc [&_strong]:font-bold">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
