import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SignOutButton } from "@/components/SignOutButton";
import { useMe } from "@/hooks/use-me";
import { useLiveProgress } from "@/hooks/use-live-progress";
import { VoiceImport } from "@/components/VoiceImport";

export function GrownUpShell({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  useLiveProgress(!!me);
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/home" className="font-display text-xl font-bold text-primary">🌙 Kareem Learning Explorer</Link>
          <div className="flex items-center gap-3">
            <Link to="/tips" className="text-sm font-semibold text-primary">ABA Tips</Link>
            <Link to="/helper" className="text-sm font-semibold text-primary">AI Helper</Link>
            {me?.isAdmin && <Link to="/admin" className="text-sm font-semibold text-primary">Admin</Link>}
            <span className="hidden items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success md:inline-flex" title="Progress updates live">● Live</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {me?.profile?.display_name} · {me?.role}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}{(me?.isAdmin || me?.role === "parent" || me?.role === "teacher") && <VoiceImport />}</main>
    </div>
  );
}
