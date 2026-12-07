import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useAttempts, useChildSettings, useChildSteps, useLearningProfile } from "@/hooks/use-kid";
import { findLesson, LESSONS, SECTIONS, type Step } from "@/lib/content";
import { TASKS } from "@/lib/task-library";
import { independenceTrend, normalizePrompt, PROMPT_LABELS, PROMPT_LEVELS, stepHistory, stepStatus, SUPPORTS, type Prompt } from "@/lib/aba";
import { lessonStatus, summarizeSessions } from "@/lib/mastery";

const DEFAULTS = {
  communication_method: "mixed",
  learning_preferences: ["visual"],
  sensory_preferences: [] as string[],
  skill_level: "beginner",
  prompt_hierarchy: [...PROMPT_LEVELS] as string[],
  fade_after_sessions: 2,
  locked_supports: [] as string[],
  wait_time_sec: 5,
  errorless: true,
  response_mode: "both",
  reduced_motion: false,
  audio_volume: 1,
  simplified_layout: false,
  token_board: true,
  praise: true,
  animations: true,
  low_brightness: false,
  visual_over_sound: false,
  sound_effects: true,
  goals: [] as { text: string; lesson_id?: string; target?: string }[],
  pathway: ["wudu-steps", "prayer-steps"],
  aac_buttons: [] as { emoji: string; label: string }[],
};
type ProfileShape = typeof DEFAULTS;

function useProfileState(childId: string) {
  const { data, isLoading } = useLearningProfile(childId);
  const qc = useQueryClient();
  const [f, setF] = useState<ProfileShape>(DEFAULTS);
  useEffect(() => {
    if (data) setF({ ...DEFAULTS, ...(data as unknown as ProfileShape), audio_volume: Number(data.audio_volume) });
  }, [data]);
  async function save(fields: (keyof ProfileShape)[]) {
    if (isLoading) return;
    const patch = Object.fromEntries(fields.filter((key) => JSON.stringify(f[key]) !== JSON.stringify(data?.[key] ?? DEFAULTS[key])).map((key) => [key, f[key]]));
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { toast.error("Please sign in again."); return; }
    const { error } = await supabase.from("learning_profiles").upsert({ child_id: childId, ...patch, updated_by: auth.user.id, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["learning-profile", childId] });
  }
  return { f, setF, save, isLoading };
}

const ALL_LESSONS = [...LESSONS, ...TASKS];
function LessonSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-md border bg-background px-3">
      {[...SECTIONS.map((s) => ({ id: s.id, title: s.title })), { id: "tasks", title: "Ready-made tasks" }].map((s) => (
        <optgroup key={s.id} label={s.title}>
          {ALL_LESSONS.filter((l) => l.section === s.id).map((l) => (
            <option key={l.id} value={l.id}>{l.emoji} {l.title}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

function Chips({ options, value, onChange, disabled }: { options: string[]; value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" disabled={disabled} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

const card = "space-y-4 rounded-3xl bg-card p-6 shadow-soft";

export function ProfileForm({ childId, canEdit }: { childId: string; canEdit: boolean }) {
  const { f, setF, save, isLoading } = useProfileState(childId);
  const d = !canEdit || isLoading;
  const hierarchyOn = (p: string) => f.prompt_hierarchy.includes(p);
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {!canEdit && <p className="md:col-span-2 text-sm text-muted-foreground">Only this child's parent or authorized teacher can change the learning profile.</p>}
      <section className={card}>
        <h2 className="text-xl font-bold">Communication & learning</h2>
        <div><Label>Communication method</Label>
          <select disabled={d} value={f.communication_method} onChange={(e) => setF({ ...f, communication_method: e.target.value })} className="h-10 w-full rounded-md border bg-background px-3">
            <option value="speaking">Speaking</option><option value="minimally-speaking">Minimally speaking</option><option value="aac">AAC / picture buttons</option><option value="sign">Sign / gestures</option><option value="mixed">Mixed</option>
          </select>
        </div>
        <div><Label>Learns best with</Label><Chips disabled={d} options={["visual", "audio", "hands-on", "routine", "music", "movement"]} value={f.learning_preferences} onChange={(v) => setF({ ...f, learning_preferences: v })} /></div>
        <div><Label>Sensory needs</Label><Chips disabled={d} options={["sound-sensitive", "light-sensitive", "needs-movement", "touch-sensitive", "prefers-quiet"]} value={f.sensory_preferences} onChange={(v) => setF({ ...f, sensory_preferences: v })} /><p className="mt-1 text-xs text-muted-foreground">{f.reduced_motion || f.low_brightness || f.sensory_preferences.includes("light-sensitive") ? "Movement: low — animations are stopped and games run slower." : f.sensory_preferences.includes("needs-movement") || f.learning_preferences.includes("movement") ? "Movement: high — bouncier screens, quicker games and a short movement break after each lesson." : "Movement: standard."}</p></div>
        <div><Label>Current skill level</Label>
          <select disabled={d} value={f.skill_level} onChange={(e) => setF({ ...f, skill_level: e.target.value })} className="h-10 w-full rounded-md border bg-background px-3">
            <option value="beginner">Beginner</option><option value="developing">Developing</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </select>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Prompting & fading</h2>
        <div>
          <Label>Prompt levels to use (most help → least)</Label>
          <div className="mt-2 space-y-2">
            {PROMPT_LEVELS.map((p) => (
              <label key={p} className="flex items-start gap-3">
                <Switch disabled={d || p === "independent"} checked={hierarchyOn(p)} onCheckedChange={(on) => setF({ ...f, prompt_hierarchy: PROMPT_LEVELS.filter((x) => (x === p ? on : hierarchyOn(x))) })} />
                <span><strong>{PROMPT_LABELS[p].label}</strong> <span className="text-sm text-muted-foreground">— {PROMPT_LABELS[p].help}</span></span>
              </label>
            ))}
          </div>
        </div>
        <div><Label>Fade one level after this many correct sessions in a row</Label><Input disabled={d} type="number" min={1} max={10} value={f.fade_after_sessions} onChange={(e) => setF({ ...f, fade_after_sessions: Math.max(1, Math.min(10, +e.target.value)) })} /></div>
        <div>
          <Label>Supports my child depends on (never removed automatically)</Label>
          <Chips disabled={d} options={[...SUPPORTS]} value={f.locked_supports} onChange={(v) => setF({ ...f, locked_supports: v })} />
        </div>
        <div><Label>Wait time before extra help: {f.wait_time_sec}s</Label><Slider disabled={d} min={2} max={30} step={1} value={[f.wait_time_sec]} onValueChange={([v]) => setF({ ...f, wait_time_sec: v! })} /></div>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.errorless} onCheckedChange={(v) => setF({ ...f, errorless: v })} />Errorless learning (hide wrong choices at high prompt levels)</label>
        <div><Label>Response type</Label>
          <select disabled={d} value={f.response_mode} onChange={(e) => setF({ ...f, response_mode: e.target.value })} className="h-10 w-full rounded-md border bg-background px-3">
            <option value="both">Picture choices for Wudu/Salah, "I did it" for real-life steps</option><option value="choice">Always picture choices (structured trials)</option><option value="tap">Always "I did it" (naturalistic practice)</option>
          </select>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Accessibility</h2>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.low_brightness} onCheckedChange={(v) => setF({ ...f, low_brightness: v })} />Reduced brightness</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.visual_over_sound} onCheckedChange={(v) => setF({ ...f, visual_over_sound: v })} />Visual learning over sound</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.sound_effects} onCheckedChange={(v) => setF({ ...f, sound_effects: v })} />Sound effects</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.reduced_motion} onCheckedChange={(v) => setF({ ...f, reduced_motion: v })} />Reduced motion</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.simplified_layout} onCheckedChange={(v) => setF({ ...f, simplified_layout: v })} />Simplified layout (fewer choices on home)</label>
        <div><Label>Voice volume: {Math.round(f.audio_volume * 100)}%</Label><Slider disabled={d} min={0} max={1} step={0.1} value={[f.audio_volume]} onValueChange={([v]) => setF({ ...f, audio_volume: v! })} /></div>
        <div>
          <Label>Extra talk buttons (Help, Break, Stop, Yes, No and Finished are always there)</Label>
          <div className="mt-2 space-y-2">
            {f.aac_buttons.map((b, i) => (
              <div key={i} className="flex gap-2">
                <Input disabled={d} className="w-16" value={b.emoji} onChange={(e) => setF({ ...f, aac_buttons: f.aac_buttons.map((x, k) => (k === i ? { ...x, emoji: e.target.value } : x)) })} />
                <Input disabled={d} value={b.label} onChange={(e) => setF({ ...f, aac_buttons: f.aac_buttons.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                <Button disabled={d} variant="ghost" onClick={() => setF({ ...f, aac_buttons: f.aac_buttons.filter((_, k) => k !== i) })}>✕</Button>
              </div>
            ))}
            <Button disabled={d} variant="outline" size="sm" onClick={() => setF({ ...f, aac_buttons: [...f.aac_buttons, { emoji: "💧", label: "Water" }] })}>+ Add button</Button>
          </div>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Reinforcement</h2>
        <p className="text-sm text-muted-foreground">Stars reward effort and taking part, never getting it perfect. Set the reward and number of stars on the progress page.</p>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.token_board} onCheckedChange={(v) => setF({ ...f, token_board: v })} />Show the star (token) board</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.praise} onCheckedChange={(v) => setF({ ...f, praise: v })} />Spoken praise</label>
        <label className="flex items-center gap-3"><Switch disabled={d} checked={f.animations} onCheckedChange={(v) => setF({ ...f, animations: v })} />Celebration animations</label>
      </section>

      {canEdit && <div className="md:col-span-2"><Button disabled={isLoading} className="rounded-full" onClick={() => save((Object.keys(DEFAULTS) as (keyof ProfileShape)[]).filter((key) => key !== "goals" && key !== "pathway"))}>Save learning profile</Button></div>}
    </div>
  );
}

export function GoalsAndPathway({ childId, canEdit }: { childId: string; canEdit: boolean }) {
  const { f, setF, save } = useProfileState(childId);
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const [goal, setGoal] = useState("");
  const [goalLesson, setGoalLesson] = useState("wudu-steps");
  const [addId, setAddId] = useState("wudu-steps");
  const status = (id: string) => lessonStatus(summarizeSessions((attempts ?? []).filter((a) => a.lesson_id === id)), settings?.mastery_pct ?? 80, settings?.mastery_sessions ?? 3);
  const targets = f.pathway.filter((id) => status(id) !== "mastered");
  const move = (i: number, dir: -1 | 1) => {
    const p = [...f.pathway];
    const j = i + dir;
    if (j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j]!, p[i]!];
    setF({ ...f, pathway: p });
  };
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <section className={card}>
        <h2 className="text-xl font-bold">Individualized goals</h2>
        <ul className="space-y-2">
          {f.goals.map((g, i) => (
            <li key={i} className="flex items-start gap-2 rounded-2xl border p-3">
              <div className="flex-1">
                <p className="font-semibold">{g.text}</p>
                {g.lesson_id && <p className="text-xs text-muted-foreground">{findLesson(g.lesson_id)?.title} · {status(g.lesson_id)}</p>}
              </div>
              {canEdit && <Button variant="ghost" size="sm" onClick={() => setF({ ...f, goals: f.goals.filter((_, k) => k !== i) })}>✕</Button>}
            </li>
          ))}
          {!f.goals.length && <p className="text-sm text-muted-foreground">No goals yet. Example: “Completes all wudu steps with visual prompts only.”</p>}
        </ul>
        {canEdit && (
          <div className="space-y-2">
            <Input placeholder="New goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
            <LessonSelect value={goalLesson} onChange={setGoalLesson} />
            <Button size="sm" disabled={!goal} onClick={() => { setF({ ...f, goals: [...f.goals, { text: goal, lesson_id: goalLesson }] }); setGoal(""); }}>+ Add goal</Button>
          </div>
        )}
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Learning pathway</h2>
        <p className="text-sm text-muted-foreground">These come first on the child's “My day” list, in this order.</p>
        <ol className="space-y-2">
          {f.pathway.map((id, i) => {
            const l = findLesson(id);
            return (
              <li key={id} className="flex items-center gap-2 rounded-2xl border p-2">
                <span className="w-6 text-center font-bold">{i + 1}</span>
                <span className="flex-1">{l?.emoji} {l?.title ?? id} <span className="text-xs text-muted-foreground">· {status(id)}</span></span>
                {canEdit && <>
                  <Button variant="ghost" size="sm" onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                  <Button variant="ghost" size="sm" onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
                  <Button variant="ghost" size="sm" onClick={() => setF({ ...f, pathway: f.pathway.filter((x) => x !== id) })}>✕</Button>
                </>}
              </li>
            );
          })}
        </ol>
        {canEdit && (
          <div className="flex gap-2">
            <LessonSelect value={addId} onChange={setAddId} />
            <Button size="sm" onClick={() => !f.pathway.includes(addId) && setF({ ...f, pathway: [...f.pathway, addId] })}>Add</Button>
          </div>
        )}
        <div>
          <h3 className="font-bold">Current instructional targets</h3>
          <p className="text-sm">{targets.length ? targets.map((id) => findLesson(id)?.title).join(", ") : "Everything on the pathway is mastered 🎉"}</p>
        </div>
      </section>
      {canEdit && <div className="md:col-span-2"><Button className="rounded-full" onClick={() => save(["goals", "pathway"])}>Save goals & pathway</Button></div>}
    </div>
  );
}

export function StepEditor({ childId }: { childId: string }) {
  const [lessonId, setLessonId] = useState("wudu-steps");
  const lesson = findLesson(lessonId);
  const { data } = useChildSteps(childId, lesson);
  const qc = useQueryClient();
  const [steps, setSteps] = useState<Step[]>([]);
  useEffect(() => { if (data) setSteps(data.steps); }, [data]);
  const upd = (i: number, patch: Partial<Step>) => setSteps(steps.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= steps.length) return;
    const n = [...steps];
    [n[i], n[j]] = [n[j]!, n[i]!];
    setSteps(n);
  };
  async function save() {
    const { error } = await supabase.from("step_customizations").upsert({ child_id: childId, lesson_id: lessonId, steps: steps as never, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    toast.success("Steps saved for this child");
    qc.invalidateQueries({ queryKey: ["child-steps", childId, lessonId] });
  }
  async function reset() {
    await supabase.from("step_customizations").delete().eq("child_id", childId).eq("lesson_id", lessonId);
    toast.success("Back to the default steps");
    qc.invalidateQueries({ queryKey: ["child-steps", childId, lessonId] });
  }
  return (
    <section className={`mt-4 ${card}`}>
      <h2 className="text-xl font-bold">Task analysis: customize steps</h2>
      <p className="text-sm text-muted-foreground">Break the skill into small steps. Add a picture or a demonstration video link to any step. Each step's progress is tracked on its own, even after reordering.</p>
      <LessonSelect value={lessonId} onChange={setLessonId} />
      {data?.customized && <p className="text-sm font-semibold text-primary">This child has a customized version.</p>}
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={s.key ?? i} className="space-y-2 rounded-2xl border p-3">
            <div className="flex items-center gap-2">
              <span className="w-6 font-bold">{i + 1}</span>
              <Input className="w-16" value={s.emoji} onChange={(e) => upd(i, { emoji: e.target.value })} aria-label="Picture emoji" />
              <Input value={s.text} onChange={(e) => upd(i, { text: e.target.value })} aria-label="Instruction" />
              <Button variant="ghost" size="sm" onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
              <Button variant="ghost" size="sm" onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
              <Button variant="ghost" size="sm" onClick={() => setSteps(steps.filter((_, k) => k !== i))} aria-label="Remove">✕</Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input placeholder="Picture link (optional)" value={s.image_url ?? ""} onChange={(e) => upd(i, { image_url: e.target.value || undefined })} />
              <Input placeholder="Video demo link (optional)" value={s.video_url ?? ""} onChange={(e) => upd(i, { video_url: e.target.value || undefined })} />
              <select value={s.response ?? ""} onChange={(e) => upd(i, { response: (e.target.value || undefined) as Step["response"] })} className="h-10 rounded-md border bg-background px-3 text-sm">
                <option value="">Response: default</option><option value="choice">Pick the right picture</option><option value="tap">Do it, then tap “I did it”</option>
              </select>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setSteps([...steps, { emoji: "⭐", text: "New step", key: crypto.randomUUID() }])}>+ Add step</Button>
        <Button className="rounded-full" onClick={save} disabled={!steps.length}>Save steps</Button>
        {data?.customized && <Button variant="ghost" onClick={reset}>Reset to default</Button>}
      </div>
    </section>
  );
}

const STEP_BADGE: Record<string, string> = {
  new: "bg-muted text-muted-foreground",
  prompted: "bg-accent text-accent-foreground",
  learning: "bg-secondary text-secondary-foreground",
  mastered: "bg-success text-success-foreground",
};

export function SkillTracking({ childId }: { childId: string }) {
  const [lessonId, setLessonId] = useState("wudu-steps");
  const lesson = findLesson(lessonId);
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const { data: stepData } = useChildSteps(childId, lesson);
  const n = settings?.mastery_sessions ?? 3;
  const all = attempts ?? [];
  const mine = all.filter((a) => a.lesson_id === lessonId).map((a) => ({ ...a, step_key: a.step_key ?? String(a.step_index), correct: a.correct ?? true }));

  const lessonIds = [...new Set(all.map((a) => a.lesson_id))];
  const byStatus = lessonIds.map((id) => ({ id, st: lessonStatus(summarizeSessions(all.filter((a) => a.lesson_id === id)), settings?.mastery_pct ?? 80, n) }));
  const trend = useMemo(() => independenceTrend(all).map((t, i) => ({ ...t, label: `#${i + 1}` })), [all]);
  const lessonTrend = independenceTrend(mine).map((t, i) => ({ ...t, label: `#${i + 1}` }));

  const sessions = useMemo(() => {
    const m = new Map<string, { at: string; lesson: string; n: number; ind: number; ok: number; opp: number }>();
    for (const a of all) {
      const s = m.get(a.session_id) ?? { at: a.created_at, lesson: a.lesson_id, n: 0, ind: 0, ok: 0, opp: 0 };
      s.n++;
      if (normalizePrompt(a.prompt_level) === "independent") s.ind++;
      if (a.correct !== false) s.ok++;
      s.opp += a.opportunities ?? 1;
      m.set(a.session_id, s);
    }
    return [...m.values()].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 25);
  }, [all]);

  return (
    <div className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-success p-4 text-success-foreground"><p className="text-3xl font-bold">{byStatus.filter((x) => x.st === "mastered").length}</p><p className="text-sm font-semibold">Skills mastered</p></div>
        <div className="rounded-2xl bg-secondary p-4 text-secondary-foreground"><p className="text-3xl font-bold">{byStatus.filter((x) => x.st === "learning" || x.st === "needs-help").length}</p><p className="text-sm font-semibold">Skills in progress</p></div>
        <div className="rounded-2xl bg-card p-4 shadow-soft"><p className="text-3xl font-bold">{sessions.length ? sessions[0]!.n : 0}</p><p className="text-sm font-semibold text-muted-foreground">Steps in latest session</p></div>
      </div>

      <section className={card}>
        <h2 className="text-xl font-bold">Prompt dependency trend</h2>
        <p className="text-sm text-muted-foreground">% of responses done independently, per session (all skills). Rising = less help needed.</p>
        <TrendChart data={trend} />
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Step-by-step mastery</h2>
        <LessonSelect value={lessonId} onChange={setLessonId} />
        <TrendChart data={lessonTrend} height={160} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="p-2">Step</th><th className="p-2">Status</th><th className="p-2">Last prompt</th><th className="p-2">Sessions</th><th className="p-2">Correct 1st try</th><th className="p-2">Opportunities</th></tr></thead>
            <tbody>
              {(stepData?.steps ?? []).map((s, i) => {
                const h = stepHistory(mine, s.key!);
                const st = stepStatus(h, n);
                const opp = mine.filter((a) => a.step_key === s.key).reduce((t, a) => t + (a.opportunities ?? 1), 0);
                return (
                  <tr key={s.key} className="border-t">
                    <td className="p-2">{i + 1}. {s.emoji} {s.text}</td>
                    <td className="p-2"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${STEP_BADGE[st]}`}>{st}</span></td>
                    <td className="p-2">{h.length ? PROMPT_LABELS[h[h.length - 1]!.prompt as Prompt].label : "—"}</td>
                    <td className="p-2">{h.length}</td>
                    <td className="p-2">{h.length ? `${Math.round((h.filter((x) => x.correct).length / h.length) * 100)}%` : "—"}</td>
                    <td className="p-2">{opp}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">Session history</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="p-2">Date</th><th className="p-2">Skill</th><th className="p-2">Steps</th><th className="p-2">Independent</th><th className="p-2">Accuracy</th><th className="p-2">Opportunities</th></tr></thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.at + s.lesson} className="border-t">
                  <td className="p-2">{new Date(s.at).toLocaleString()}</td>
                  <td className="p-2">{findLesson(s.lesson)?.title ?? "Teacher lesson"}</td>
                  <td className="p-2">{s.n}</td>
                  <td className="p-2">{Math.round((s.ind / s.n) * 100)}%</td>
                  <td className="p-2">{Math.round((s.ok / s.n) * 100)}%</td>
                  <td className="p-2">{s.opp}</td>
                </tr>
              ))}
              {!sessions.length && <tr><td className="p-2 text-muted-foreground" colSpan={6}>No sessions yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <Notes childId={childId} lessonId={lessonId} />
    </div>
  );
}

function TrendChart({ data, height = 220 }: { data: { label: string; pct: number }[]; height?: number }) {
  if (!data.length) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" fontSize={12} />
          <YAxis domain={[0, 100]} fontSize={12} unit="%" />
          <Tooltip />
          <Line type="monotone" dataKey="pct" name="Independent" stroke="var(--primary)" strokeWidth={3} dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Notes({ childId, lessonId }: { childId: string; lessonId: string }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [forLesson, setForLesson] = useState(true);
  const { data } = useQuery({
    queryKey: ["notes", childId],
    queryFn: async () => (await supabase.from("caregiver_notes").select("*").eq("child_id", childId).order("created_at", { ascending: false }).limit(50)).data ?? [],
  });
  async function add() {
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("caregiver_notes").insert({ child_id: childId, note: text, lesson_id: forLesson ? lessonId : null, author_id: u.user!.id });
    if (error) { toast.error(error.message); return; }
    setText("");
    qc.invalidateQueries({ queryKey: ["notes", childId] });
  }
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">Caregiver notes</h2>
      <Textarea placeholder="What helped today? Any triggers, new skills, or changes?" value={text} onChange={(e) => setText(e.target.value)} />
      <label className="flex items-center gap-2 text-sm"><Switch checked={forLesson} onCheckedChange={setForLesson} />Link to “{findLesson(lessonId)?.title}”</label>
      <Button size="sm" disabled={!text.trim()} onClick={add}>Add note</Button>
      <ul className="space-y-2">
        {data?.map((n) => (
          <li key={n.id} className="rounded-2xl border p-3 text-sm">
            <p>{n.note}</p>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}{n.lesson_id ? ` · ${findLesson(n.lesson_id)?.title ?? ""}` : ""}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
