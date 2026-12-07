import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLearningProfile } from "@/hooks/use-kid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CHECK_KEY, levelLessonId, levelStates, readConfig, type ArabicConfig, type AttemptLite } from "@/lib/arabic";

/** Caregiver view: individual mastery criteria + per-level response breakdown. */
export function ArabicCaregiver({ childId, attempts, canEdit }: { childId: string; attempts: AttemptLite[]; canEdit: boolean }) {
  const { data: profile } = useLearningProfile(childId);
  const qc = useQueryClient();
  const saved = readConfig((profile as { arabic_config?: unknown } | null)?.arabic_config);
  const [cfg, setCfg] = useState<ArabicConfig>(saved);
  useEffect(() => setCfg(saved), [JSON.stringify(saved)]); // eslint-disable-line react-hooks/exhaustive-deps
  const states = levelStates(attempts, saved).filter((s) => attempts.some((a) => a.lesson_id === levelLessonId(s.level.id)));

  async function save() {
    const { error } = await supabase.from("learning_profiles").upsert({ child_id: childId, arabic_config: cfg, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    toast.success("Arabic Path settings saved");
    qc.invalidateQueries({ queryKey: ["learning-profile", childId] });
  }

  return (
    <section className="mt-8 rounded-2xl border bg-card p-5">
      <h2 className="text-xl font-bold">Arabic Path</h2>
      <p className="text-sm text-muted-foreground">Set how this child shows mastery before the next level opens. They can take breaks, repeat practice and go back any time.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div><Label>Pass score (%)</Label><Input type="number" min={50} max={100} value={cfg.passPct} disabled={!canEdit} onChange={(e) => setCfg({ ...cfg, passPct: Number(e.target.value) })} /></div>
        <div><Label>Questions in mastery check</Label><Input type="number" min={4} max={20} value={cfg.checkTrials} disabled={!canEdit} onChange={(e) => setCfg({ ...cfg, checkTrials: Number(e.target.value) })} /></div>
        <div><Label>Choices per question (2–4)</Label><Input type="number" min={2} max={4} value={cfg.choices} disabled={!canEdit} onChange={(e) => setCfg({ ...cfg, choices: Number(e.target.value) })} /></div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="flex items-center gap-2 text-sm"><Switch checked={cfg.hintsCount} disabled={!canEdit} onCheckedChange={(v) => setCfg({ ...cfg, hintsCount: v })} /> Count answers after a visual hint as passing</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={cfg.bigLetters} disabled={!canEdit} onCheckedChange={(v) => setCfg({ ...cfg, bigLetters: v })} /> Extra-large letters</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={cfg.unlockAll} disabled={!canEdit} onCheckedChange={(v) => setCfg({ ...cfg, unlockAll: v })} /> Open all levels (no locking)</label>
      </div>
      {canEdit && <Button className="mt-4" onClick={save}>Save Arabic settings</Button>}

      <h3 className="mt-6 font-bold">Levels practiced</h3>
      {states.length === 0 ? <p className="text-sm text-muted-foreground">No Arabic practice yet.</p> : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-left"><tr>
              <th className="p-2">Level</th><th className="p-2">Status</th><th className="p-2">Independent ✓</th><th className="p-2">With visual hint</th><th className="p-2">Other prompts</th><th className="p-2">Incorrect first try</th><th className="p-2">New styles</th><th className="p-2">Review</th><th className="p-2">Best check</th>
            </tr></thead>
            <tbody>
              {states.map((s) => {
                const a = attempts.filter((x) => x.lesson_id === levelLessonId(s.level.id) && x.step_key !== CHECK_KEY && !x.step_key?.includes(":seen"));
                const ind = a.filter((x) => x.correct && x.prompt_level === "independent").length;
                const vis = a.filter((x) => x.correct && x.prompt_level === "visual").length;
                const oth = a.filter((x) => x.prompt_level === "gestural").length;
                const inc = a.filter((x) => !x.correct).length;
                const pct = (arr: AttemptLite[]) => (arr.length ? `${Math.round((arr.filter((x) => x.correct && x.prompt_level === "independent").length / arr.length) * 100)}%` : "—");
                const ctx = a.filter((x) => x.step_key?.startsWith("arabic:context") || x.step_key?.includes(":context"));
                const rev = a.filter((x) => x.step_key?.startsWith("arabic:review"));
                const checks = attempts.filter((x) => x.lesson_id === levelLessonId(s.level.id) && x.step_key === CHECK_KEY) as (AttemptLite & { opportunities?: number })[];
                const best = checks.length ? Math.max(...checks.map((c) => c.opportunities ?? 0)) : null;
                return (
                  <tr key={s.level.id} className="border-t">
                    <td className="p-2 font-semibold">{s.level.title}</td>
                    <td className="p-2">{s.status === "mastered" ? "🏅 Mastered" : "Learning"}{s.review ? " · review due" : ""}</td>
                    <td className="p-2">{ind}</td><td className="p-2">{vis}</td><td className="p-2">{oth}</td><td className="p-2">{inc}</td>
                    <td className="p-2">{pct(ctx)}</td><td className="p-2">{pct(rev)}</td>
                    <td className="p-2">{best === null ? "—" : `${best}%`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">"New styles" = recognizing letters in different fonts, sizes and colors. "Review" = earlier letters remembered later.</p>
        </div>
      )}
    </section>
  );
}
