import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createChild } from "@/lib/kids.functions";
import { useMe } from "@/hooks/use-me";
import { normalizeUsername } from "@/lib/kid-auth";

export const Route = createFileRoute("/_authenticated/parent/")({
  head: () => ({ meta: [{ title: "Parent dashboard — Kareem Learning Explorer" }, { name: "description", content: "Manage your children’s lessons, learning plans and progress." }, { property: "og:title", content: "Parent dashboard — Kareem Learning Explorer" }, { property: "og:description", content: "Manage your children’s lessons, learning plans and progress." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ParentPage,
});

const AVATARS = ["🌙", "⭐", "🐱", "🦁", "🐢", "🦋", "🌸", "🚀"];

function useChildren(parentId?: string) {
  return useQuery({
    queryKey: ["children", parentId],
    enabled: !!parentId,
    queryFn: async () => {
      const { data: links } = await supabase.from("parent_children").select("child_id").eq("parent_id", parentId!);
      const ids = (links ?? []).map((l) => l.child_id);
      if (!ids.length) return [];
      const [{ data: profiles }, { data: settings }] = await Promise.all([
        supabase.from("profiles").select("*").in("id", ids),
        supabase.from("child_settings").select("*").in("child_id", ids),
      ]);
      return (profiles ?? []).map((p) => ({ ...p, settings: settings?.find((s) => s.child_id === p.id) }));
    },
  });
}

function ParentPage() {
  const { data: me } = useMe();
  const { data: kids } = useChildren(me?.id);
  const qc = useQueryClient();
  const create = useServerFn(createChild);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [avatar, setAvatar] = useState("🌙");
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await create({ data: { name, username, pin, avatar } });
      toast.success(`${name} can now sign in with "${normalizeUsername(username)}" and their PIN.`);
      setName(""); setUsername(""); setPin("");
      qc.invalidateQueries({ queryKey: ["children"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add child");
    } finally {
      setBusy(false);
    }
  }

  return (
    <GrownUpShell>
      <h1 className="text-3xl font-bold">My children</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {kids?.map((k) => (
          <Link key={k.id} to="/progress/$childId" params={{ childId: k.id }} className="flex items-center gap-4 rounded-3xl bg-card p-5 shadow-soft">
            <span className="text-5xl">{k.avatar}</span>
            <div className="flex-1">
              <p className="text-xl font-bold">{k.display_name}</p>
              <p className="text-sm text-muted-foreground">Sign-in name: {k.kid_username}</p>
              <p className="text-sm">⭐ {k.settings?.tokens ?? 0} / {k.settings?.token_goal ?? 5}</p>
            </div>
            <span className="text-primary">View →</span>
          </Link>
        ))}
        {kids?.length === 0 && <p className="text-muted-foreground">No children yet. Add one below.</p>}
      </div>

      <form onSubmit={add} className="mt-10 max-w-lg space-y-4 rounded-3xl bg-card p-6 shadow-soft">
        <h2 className="text-xl font-bold">Add a child</h2>
        <div>
          <Label>Child's name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label>Sign-in name (letters and numbers)</Label>
          <Input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="e.g. yusuf7" />
        </div>
        <div>
          <Label>4-digit PIN</Label>
          <Input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" required />
        </div>
        <div>
          <Label>Picture</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {AVATARS.map((a) => (
              <button type="button" key={a} onClick={() => setAvatar(a)} className={`size-12 rounded-full border-2 text-2xl ${avatar === a ? "border-primary bg-secondary" : ""}`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <Button type="submit" disabled={busy} className="rounded-full">Add child</Button>
      </form>
    </GrownUpShell>
  );
}
