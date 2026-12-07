import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useAssignmentHistory, useAttempts, useChildSettings } from "@/hooks/use-kid";
import { TASKS } from "@/lib/task-library";
import { isMastered, summarizeSessions } from "@/lib/mastery";
import { taskStatus, type TaskStatus } from "@/lib/assignments";

const LABEL: Record<TaskStatus, string> = {
  assigned: "Already assigned",
  completed: "Completed",
  removed: "Removed earlier",
  available: "Available",
};

export function AssignTasks({ childId, meId }: { childId: string; meId: string }) {
  const { data: history } = useAssignmentHistory(childId);
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const qc = useQueryClient();
  const cats = [...new Set(TASKS.map((t) => t.category))];
  const [cat, setCat] = useState(cats[0]!);
  const [busy, setBusy] = useState<string | null>(null);
  const rows = history ?? [];
  const active = rows.filter((r) => !r.removed_at);
  const mastered = (id: string) =>
    isMastered(summarizeSessions((attempts ?? []).filter((a) => a.lesson_id === id)), settings?.mastery_pct ?? 80, settings?.mastery_sessions ?? 3);

  const refresh = () => qc.invalidateQueries({ queryKey: ["assignments", childId] });

  async function add(taskId: string, purpose: string | null = null) {
    if (busy) return;
    // Re-check the saved list right before adding, so two quick taps or two grown-ups can't make copies.
    const { data: fresh } = await supabase.from("task_assignments").select("id, purpose").eq("child_id", childId).eq("task_id", taskId).is("removed_at", null);
    if ((fresh ?? []).some((r) => (r.purpose ?? "").toLowerCase() === (purpose ?? "").toLowerCase())) {
      toast.info("Already assigned");
      refresh();
      return;
    }
    setBusy(taskId);
    const { error } = await supabase.from("task_assignments").insert({ child_id: childId, task_id: taskId, assigned_by: meId, purpose });
    setBusy(null);
    if (error) { toast[error.code === "23505" ? "info" : "error"](error.code === "23505" ? "Already assigned" : error.message); refresh(); return; }
    toast.success("Added to their page");
    refresh();
  }

  async function remove(id: string) {
    setBusy(id);
    // Archive instead of delete: the child's practice history stays.
    const { error } = await supabase.from("task_assignments").update({ removed_at: new Date().toISOString(), removed_by: meId, updated_at: new Date().toISOString() }).eq("id", id);
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Removed from their page. Their progress is kept.");
    refresh();
  }

  async function addAgain(taskId: string) {
    const purpose = window.prompt("Why assign this again? (for example: “at school”, “weekend practice”)")?.trim();
    if (!purpose) return;
    await add(taskId, purpose);
  }

  return (
    <section className="mt-8 rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-xl font-bold">Tasks on their page</h2>
      <p className="text-sm text-muted-foreground">
        {active.length} assigned now. Assigned tasks show on the child's home under “My tasks”. Removing a task keeps their progress.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-sm font-semibold ${c === cat ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{c}</button>
        ))}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {TASKS.filter((t) => t.category === cat).map((t) => {
          const mine = active.filter((r) => r.task_id === t.id);
          const status = taskStatus(t.id, rows, mastered(t.id));
          return (
            <div key={t.id} className="rounded-2xl border p-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{t.emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.skill} · {t.steps.length} steps · <span className="font-semibold">{LABEL[status]}</span></p>
                </div>
                {mine.length === 0 && (
                  <Button size="sm" className="rounded-full" disabled={busy === t.id} onClick={() => add(t.id)}>+ Add</Button>
                )}
              </div>
              {mine.map((r) => (
                <div key={r.id} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-muted/60 px-3 py-2 text-sm">
                  <span className="flex-1 font-semibold">✓ Already assigned{r.purpose ? ` — ${r.purpose}` : ""}</span>
                  <Button asChild size="sm" variant="outline" className="rounded-full"><Link to="/plan/$childId" params={{ childId }}>Edit steps</Link></Button>
                  <Button size="sm" variant="ghost" className="rounded-full" disabled={busy === r.id} onClick={() => remove(r.id)}>Remove</Button>
                </div>
              ))}
              {mine.length > 0 && (
                <button className="mt-2 text-xs font-semibold text-muted-foreground underline" onClick={() => addAgain(t.id)}>Assign again for a different reason…</button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
