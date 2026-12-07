import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { kidEmail, kidPassword } from "@/lib/kid-auth";

type Tab = "grown-up" | "kid";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => (s["tab"] === "kid" ? { tab: "kid" } : {}),
  head: () => ({
    meta: [
      { title: "Sign in — Kareem Learning Explorer" },
      { name: "description", content: "Sign in to Kareem Learning Explorer as a parent, teacher or kid." },
      { property: "og:title", content: "Sign in — Kareem Learning Explorer" },
      { property: "og:description", content: "Sign in to Kareem Learning Explorer." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const [tab, setTab] = useState<Tab>(search.tab ?? "grown-up");
  return (
    <div className="flex min-h-screen flex-col items-center bg-sky-gradient px-4 py-10">
      <Link to="/" className="font-display text-3xl font-bold text-primary">🌙 Kareem Learning Explorer</Link>
      <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-2 rounded-full bg-card p-1 shadow-soft">
        {(["grown-up", "kid"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full py-3 font-bold ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {t === "kid" ? "👧 I'm a kid" : "👪 Grown-up"}
          </button>
        ))}
      </div>
      <div className="mt-6 w-full max-w-md rounded-3xl bg-card p-6 shadow-soft">
        {tab === "kid" ? <KidLogin /> : <GrownUpAuth />}
      </div>
    </div>
  );
}

function KidLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const press = (d: string) => setPin((p) => (p.length < 4 ? p + d : p));

  async function go() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: kidEmail(username), password: kidPassword(pin) });
    setBusy(false);
    if (error) {
      toast.error("Let's try again. Ask a grown-up for help.");
      setPin("");
      return;
    }
    navigate({ to: "/home" });
  }

  return (
    <div className="space-y-5">
      <div>
        <Label htmlFor="u" className="text-lg">My name</Label>
        <Input id="u" value={username} onChange={(e) => setUsername(e.target.value)} className="mt-2 h-14 text-xl" autoCapitalize="none" />
      </div>
      <div>
        <p className="text-lg font-semibold">My secret number</p>
        <div className="mt-2 flex justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-3xl">
              {pin[i] ? "⭐" : ""}
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <Button key={d} variant="kid" size="xl" onClick={() => press(d)}>{d}</Button>
          ))}
          <Button variant="ghost" size="xl" onClick={() => setPin("")}>✖️</Button>
          <Button variant="kid" size="xl" onClick={() => press("0")}>0</Button>
          <Button variant="ghost" size="xl" onClick={() => setPin((p) => p.slice(0, -1))}>⬅️</Button>
        </div>
      </div>
      <Button size="xl" className="w-full" disabled={busy || pin.length < 4 || !username} onClick={go}>
        Let's go! 🚀
      </Button>
    </div>
  );
}

function GrownUpAuth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [role, setRole] = useState<"parent" | "teacher">("parent");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      navigate({ to: "/home" });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + "/home", data: { role, display_name: name } },
      });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success("Check your email to confirm your account.");
      setMode("in");
    }
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/home" });
    if (r.error) toast.error("Google sign-in failed");
    else if (!r.redirected) navigate({ to: "/home" });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold">{mode === "in" ? "Welcome back" : "Create an account"}</h1>
      {mode === "up" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            {(["parent", "teacher"] as const).map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-2xl border-2 p-3 font-bold ${role === r ? "border-primary bg-secondary" : ""}`}
              >
                {r === "parent" ? "👪 Parent" : "🧑‍🏫 Teacher"}
              </button>
            ))}
          </div>
          <div>
            <Label htmlFor="n">Your name</Label>
            <Input id="n" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        </>
      )}
      <div>
        <Label htmlFor="e">Email</Label>
        <Input id="e" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="p">Password</Label>
        <Input id="p" type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <Button type="submit" className="h-12 w-full rounded-full" disabled={busy}>
        {mode === "in" ? "Sign in" : "Create account"}
      </Button>
      <Button type="button" variant="outline" className="h-12 w-full rounded-full" onClick={google}>
        Continue with Google
      </Button>
      <button type="button" className="w-full text-sm text-primary underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
      </button>
    </form>
  );
}
