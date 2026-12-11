import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMe } from "@/hooks/use-me";
import { useAttempts, useChildSettings, useCustomLessons } from "@/hooks/use-kid";
import { LESSONS, SECTIONS } from "@/lib/content";
import { TASKS } from "@/lib/task-library";
import { AssignTasks } from "@/components/AssignTasks";
import { ArabicCaregiver } from "@/components/arabic/ArabicCaregiver";
import { SKILL_LABELS, skillOf, type Skill } from "@/lib/story-adventures";
import { lessonStatus, summarizeSessions, type LessonStatus } from "@/lib/mastery";

export const Route = createFileRoute("/_authenticated/progress/$childId")({
  head: () => ({ meta: [{ title: "Progress — Kareem Learning Explorer" }, { name: "description", content: "Review learning attempts, mastered steps and progress." }, { property: "og:title", content: "Progress — Kareem Learning Explorer" }, { property: "og:description", content: "Review learning attempts, mastered steps and progress." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ProgressPage,
});

const STATUS: Record<LessonStatus, { label: string; cls: string }> = {
  new: { label: "Not started", cls: "bg-muted text-muted-foreground" },
  learning: { label: "Learning", cls: "bg-secondary text-secondary-foreground" },
  "needs-help": { label: "Needs help", cls: "bg-accent text-accent-foreground" },
  mastered: { label: "Mastered", cls: "bg-success text-success-foreground" },
};

function ProgressPage() {
  const { childId } = Route.useParams();
  const { data: me } = useMe();
  const { data: profile } = useQuery({
    queryKey: ["profile", childId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", childId).maybeSingle()).data,
  });
  const { data: attempts } = useAttempts(childId);
  const { data: settings } = useChildSettings(childId);
  const { data: custom } = useCustomLessons();
  const isParent = me?.role === "parent";
  const pct = settings?.mastery_pct ?? 80;
  const n = settings?.mastery_sessions ?? 3;

  const rows = [...(custom ?? []), ...TASKS, ...LESSONS].map((l) => {
    const sessions = summarizeSessions((attempts ?? []).filter((a) => a.lesson_id === l.id));
    return { lesson: l, sessions, status: lessonStatus(sessions, pct, n) };
  });
  const counts = rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {} as Record<string, number>);

  return (
    <GrownUpShell>
      <Link to="/home" className="text-sm text-primary">← Back</Link>
      <div className="mt-3 flex items-center gap-4">
        <span className="text-6xl">{profile?.avatar}</span>
        <div>
          <p className="text-sm font-semibold text-primary">Kareem Learning Explorer · Progress</p>
          <h1 className="text-3xl font-bold">{profile?.display_name}</h1>
          <p className="text-muted-foreground">⭐ {settings?.tokens ?? 0} of {settings?.token_goal ?? 5} stars toward “{settings?.reward_name}”</p>
        </div>
        <Link to="/plan/$childId" params={{ childId }} className="ml-auto rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground shadow-soft">Learning plan & ABA data →</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(Object.keys(STATUS) as LessonStatus[]).map((s) => (
          <div key={s} className={`rounded-2xl p-4 ${STATUS[s].cls}`}>
            <p className="text-3xl font-bold">{counts[s] ?? 0}</p>
            <p className="text-sm font-semibold">{STATUS[s].label}</p>
          </div>
        ))}
      </div>

      <StorySkills attempts={attempts ?? []} />
      <ArabicCaregiver childId={childId} attempts={attempts ?? []} canEdit={me?.role === "parent" || me?.role === "teacher"} />

      {me && (me.role === "parent" || me.role === "teacher") && <AssignTasks childId={childId} meId={me.id} />}

      <h2 className="mt-8 text-xl font-bold">Lessons</h2>
      <p className="text-sm text-muted-foreground">Mastered = {pct}% of steps done without help, {n} sessions in a row. Levels after the first in each section open once the previous level is mastered.</p>
      <div className="mt-3 overflow-hidden rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr><th className="p-3">Lesson</th><th className="p-3">Sessions</th><th className="p-3">Last session</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {rows.map(({ lesson, sessions, status }) => {
              const last = sessions[sessions.length - 1];
              return (
                <tr key={lesson.id} className="border-t">
                  <td className="p-3">
                    {lesson.emoji} {lesson.title}
                    <span className="block text-xs text-muted-foreground">{SECTIONS.find((s) => s.id === lesson.section)?.title ?? (lesson.section === "tasks" ? "Task" : "Teacher lesson")}</span>
                  </td>
                  <td className="p-3">{sessions.length}</td>
                  <td className="p-3">{last ? `${Math.round(last.score * 100)}% on their own` : "—"}</td>
                  <td className="p-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS[status].cls}`}>{STATUS[status].label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isParent && settings && <SettingsForm childId={childId} settings={settings} />}
      {isParent && <JoinClass childId={childId} />}
    </GrownUpShell>
  );
}

type Settings = NonNullable<ReturnType<typeof useChildSettings>["data"]>;

function SettingsForm({ childId, settings }: { childId: string; settings: Settings }) {
  const qc = useQueryClient();
  const [f, setF] = useState(settings);
  useEffect(() => setF(settings), [settings]);
  async function save() {
    const { error } = await supabase
      .from("child_settings")
      .update({
        reward_name: f.reward_name,
        token_goal: Math.max(1, Math.min(20, f.token_goal)),
        mastery_pct: Math.max(50, Math.min(100, f.mastery_pct)),
        mastery_sessions: Math.max(1, Math.min(10, f.mastery_sessions)),
        calm_mode: f.calm_mode,
      })
      .eq("child_id", childId);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["settings", childId] });
  }
  return (
    <div className="mt-10 max-w-lg space-y-4 rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-xl font-bold">Rewards and learning settings</h2>
      <div><Label>Reward</Label><Input value={f.reward_name} onChange={(e) => setF({ ...f, reward_name: e.target.value })} /></div>
      <div><Label>Stars needed for reward</Label><Input type="number" value={f.token_goal} onChange={(e) => setF({ ...f, token_goal: +e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Mastery %</Label><Input type="number" value={f.mastery_pct} onChange={(e) => setF({ ...f, mastery_pct: +e.target.value })} /></div>
        <div><Label>Sessions in a row</Label><Input type="number" value={f.mastery_sessions} onChange={(e) => setF({ ...f, mastery_sessions: +e.target.value })} /></div>
      </div>
      <div className="flex items-center gap-3"><Switch checked={f.calm_mode} onCheckedChange={(v) => setF({ ...f, calm_mode: v })} /><Label>Calm mode (no sounds or motion)</Label></div>
      <Button onClick={save} className="rounded-full">Save</Button>
    </div>
  );
}

function JoinClass({ childId }: { childId: string }) {
  const [code, setCode] = useState("");
  async function join() {
    const { data, error } = await supabase.rpc("join_class", { _code: code, _child: childId });
    if (error) { toast.error(error.message); return; }
    toast.success(`Joined ${data}`);
    setCode("");
  }
  return (
    <div className="mt-6 max-w-lg space-y-3 rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-xl font-bold">Join a teacher's class</h2>
      <p className="text-sm text-muted-foreground">Enter the class code from the teacher. They'll be able to see this child's progress and give them lessons.</p>
      <div className="flex gap-2">
        <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABC123" />
        <Button onClick={join} disabled={code.length < 4} className="rounded-full">Join</Button>
      </div>
    </div>
  );
}

/** Skills practiced inside Story Adventures, gathered quietly while the child plays. */
function StorySkills({ attempts }: { attempts: { step_key?: string | null; correct?: boolean | null; prompt_level: string }[] }) {
  const stats = new Map<Skill, { total: number; independent: number; helped: number }>();
  for (const a of attempts) {
    const sk = skillOf(a.step_key);
    if (!sk) continue;
    const s = stats.get(sk) ?? { total: 0, independent: 0, helped: 0 };
    s.total++;
    if (a.prompt_level === "independent" && a.correct) s.independent++;
    else s.helped++;
    stats.set(sk, s);
  }
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">Story Adventure skills</h2>
      <p className="text-sm text-muted-foreground">Practiced while playing stories. "On their own" = first try, no hint. Skipped moments are not counted.</p>
      {stats.size === 0 ? (
        <p className="mt-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">No story games played yet.</p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...stats.entries()].map(([sk, s]) => (
            <div key={sk} className="rounded-2xl border bg-card p-4">
              <p className="font-bold">{SKILL_LABELS[sk]}</p>
              <p className="text-sm text-muted-foreground">{s.total} tries · {s.independent} on their own · {s.helped} with a hint or retry</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-success" style={{ width: `${Math.round((s.independent / s.total) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
