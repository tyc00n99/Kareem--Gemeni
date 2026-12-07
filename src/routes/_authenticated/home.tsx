import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home — Kareem Learning Explorer" }, { name: "description", content: "Your Kareem Learning Explorer account and learning workspace." }, { property: "og:title", content: "Home — Kareem Learning Explorer" }, { property: "og:description", content: "Your Kareem Learning Explorer account and learning workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: HomeRedirect,
});

function HomeRedirect() {
  const { data: me, isLoading } = useMe();
  const qc = useQueryClient();
  if (isLoading || !me) return <p className="p-10 text-center text-muted-foreground">Loading…</p>;
  if (me.role === "kid") return <Navigate to="/kid" />;
  if (me.role === "parent") return <Navigate to="/parent" />;
  if (me.role === "teacher") return <Navigate to="/teacher" />;

  async function pick(role: "parent" | "teacher") {
    await supabase.rpc("claim_role", { _role: role });
    qc.invalidateQueries({ queryKey: ["me"] });
  }
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-sky-gradient p-6">
      <h1 className="text-3xl font-bold">Who are you?</h1>
      <div className="flex gap-4">
        <Button size="xl" onClick={() => pick("parent")}>👪 Parent</Button>
        <Button size="xl" variant="peach" onClick={() => pick("teacher")}>🧑‍🏫 Teacher</Button>
      </div>
    </div>
  );
}
