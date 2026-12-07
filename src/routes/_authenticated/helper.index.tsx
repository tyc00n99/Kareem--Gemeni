import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/helper/")({
  head: () => ({ meta: [{ title: "Noor Helper — Kareem Learning Explorer" }, { name: "description", content: "Teaching support for parents and teachers from Noor." }, { property: "og:title", content: "Noor Helper — Kareem Learning Explorer" }, { property: "og:description", content: "Teaching support for parents and teachers from Noor." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: HelperList,
});

export function useThreads() {
  return useQuery({
    queryKey: ["threads"],
    queryFn: async () => (await supabase.from("chat_threads").select("*").order("updated_at", { ascending: false })).data ?? [],
  });
}

export function useNewThread() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  return async () => {
    if (!me) return;
    const { data } = await supabase.from("chat_threads").insert({ user_id: me.id }).select("id").single();
    if (data) navigate({ to: "/helper/$threadId", params: { threadId: data.id } });
  };
}

function HelperList() {
  const { data: threads } = useThreads();
  const newThread = useNewThread();
  return (
    <GrownUpShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">🌙 Noor Helper</h1>
          <p className="text-muted-foreground">Ask for teaching ideas for your child or questions about the app.</p>
        </div>
        <Button className="rounded-full" onClick={newThread}>+ New chat</Button>
      </div>
      <div className="mt-6 grid gap-2">
        {threads?.map((t) => (
          <Link key={t.id} to="/helper/$threadId" params={{ threadId: t.id }} className="rounded-2xl bg-card p-4 shadow-soft">
            <p className="font-semibold">{t.title}</p>
            <p className="text-xs text-muted-foreground">{new Date(t.updated_at).toLocaleString()}</p>
          </Link>
        ))}
        {threads?.length === 0 && <p className="text-muted-foreground">No chats yet. Start one!</p>}
      </div>
    </GrownUpShell>
  );
}
