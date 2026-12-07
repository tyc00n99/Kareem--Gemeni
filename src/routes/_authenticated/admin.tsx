import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminOverview, redeemAdminCode } from "@/lib/admin.functions";
import { useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Kareem Learning Explorer" }, { name: "description", content: "Owner overview of learners, classes and learning activity." }, { property: "og:title", content: "Admin — Kareem Learning Explorer" }, { property: "og:description", content: "Owner overview of learners, classes and learning activity." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { data: me } = useMe();
  const qc = useQueryClient();
  const redeem = useServerFn(redeemAdminCode);
  const overview = useServerFn(adminOverview);
  const [code, setCode] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    enabled: !!me?.isAdmin,
    queryFn: () => overview(),
  });

  if (!me) return null;
  if (!me.isAdmin) {
    return (
      <GrownUpShell>
        <div className="mx-auto max-w-sm space-y-4 rounded-3xl bg-card p-6 shadow-soft">
          <h1 className="text-2xl font-bold">Owner access</h1>
          <Input type="password" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Admin code" />
          <Button
            className="w-full rounded-full"
            onClick={async () => {
              try {
                await redeem({ data: { code } });
                toast.success("Admin access unlocked");
                qc.invalidateQueries({ queryKey: ["me"] });
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Wrong code");
              }
            }}
          >
            Unlock
          </Button>
        </div>
      </GrownUpShell>
    );
  }

  const counts = (role: string) => data?.users.filter((u) => u.role === role).length ?? 0;
  return (
    <GrownUpShell>
      <h1 className="text-3xl font-bold">Kareem Learning Explorer — Owner dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Parents", counts("parent")],
          ["Teachers", counts("teacher")],
          ["Kids", counts("kid")],
          ["Classes", data?.classCount ?? 0],
          ["Steps practiced", data?.attemptCount ?? 0],
          ["Steps in last 24h", data?.todayCount ?? 0],
          ["Tasks assigned", data?.taskCount ?? 0],
        ].map(([l, v]) => (
          <div key={l} className="rounded-2xl bg-card p-4 shadow-soft">
            <p className="text-3xl font-bold">{v}</p>
            <p className="text-sm text-muted-foreground">{l}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">Try every view</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild variant="outline" className="rounded-full"><Link to="/parent">👪 Parent view</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link to="/teacher">🧑‍🏫 Teacher view</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link to="/kid">👧 Kid view</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link to="/helper">🌙 AI helper</Link></Button>
      </div>

      <h2 className="mt-8 text-xl font-bold">Payments</h2>
      <p className="mt-2 rounded-2xl bg-secondary p-4 text-secondary-foreground">
        Payments are connected but the $25/month plan hasn't been created yet, so nobody can subscribe. Sales and payouts to your bank are managed in Lovable's Payments tab.
      </p>

      <h2 className="mt-8 text-xl font-bold">Users</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">Email / sign-in</th><th className="p-3">Joined</th><th className="p-3">Last seen</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-3" colSpan={6}>Loading…</td></tr>}
            {data?.users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3">{u.avatar} {u.name}</td>
                <td className="p-3 capitalize">{u.role}</td>
                <td className="p-3">{u.email ?? u.username}</td>
                <td className="p-3">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="p-3">{u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString() : "—"}</td>
                <td className="p-3">{u.role === "kid" && <Link to="/progress/$childId" params={{ childId: u.id }} className="text-primary">Progress</Link>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GrownUpShell>
  );
}
