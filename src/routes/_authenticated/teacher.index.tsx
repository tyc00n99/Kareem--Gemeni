import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isMastered, summarizeSessions, type Attempt } from "@/lib/mastery";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/teacher/")({
  head: () => ({ meta: [{ title: "Teacher dashboard — Kareem Learning Explorer" }, { name: "description", content: "Manage your class and follow each child’s learning progress." }, { property: "og:title", content: "Teacher dashboard — Kareem Learning Explorer" }, { property: "og:description", content: "Manage your class and follow each child’s learning progress." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: TeacherPage,
});

function TeacherPage() {
  const { data: me } = useMe();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const { data } = useQuery({
    queryKey: ["teacher", me?.id],
    enabled: !!me,
    queryFn: async () => {
      const { data: classes } = await supabase.from("classes").select("*").eq("teacher_id", me!.id).order("created_at");
      const ids = (classes ?? []).map((c) => c.id);
      const { data: members } = ids.length ? await supabase.from("class_students").select("*").in("class_id", ids) : { data: [] };
      const kidIds = [...new Set((members ?? []).map((m) => m.child_id))];
      const { data: profiles } = kidIds.length ? await supabase.from("profiles").select("*").in("id", kidIds) : { data: [] };
      const { data: lessons } = await supabase.from("custom_lessons").select("*").eq("teacher_id", me!.id).order("created_at", { ascending: false });
      const [{ data: attempts }, { data: settings }, { data: assigns }] = kidIds.length
        ? await Promise.all([
            supabase.from("attempts").select("child_id, lesson_id, session_id, prompt_level, created_at").in("child_id", kidIds).order("created_at"),
            supabase.from("child_settings").select("child_id, tokens, token_goal, mastery_pct, mastery_sessions").in("child_id", kidIds),
            supabase.from("task_assignments").select("child_id, task_id").in("child_id", kidIds).is("removed_at", null),
          ])
        : [{ data: [] }, { data: [] }, { data: [] }];
      const stats = Object.fromEntries(kidIds.map((id) => {
        const mine = (attempts ?? []).filter((a) => a.child_id === id);
        const st = settings?.find((x) => x.child_id === id);
        const lessonIds = [...new Set(mine.map((a) => a.lesson_id))];
        const mastered = lessonIds.filter((l) => isMastered(summarizeSessions(mine.filter((a) => a.lesson_id === l) as Attempt[]), st?.mastery_pct ?? 80, st?.mastery_sessions ?? 3)).length;
        const myTasks = (assigns ?? []).filter((a) => a.child_id === id).map((a) => a.task_id);
        const tasksDone = myTasks.filter((t) => mine.some((a) => a.lesson_id === t)).length;
        return [id, { practiced: lessonIds.length, mastered, stars: st?.tokens ?? 0, goal: st?.token_goal ?? 5, tasksDone, tasks: myTasks.length, last: mine[mine.length - 1]?.created_at }];
      }));
      return { classes: classes ?? [], members: members ?? [], profiles: profiles ?? [], lessons: lessons ?? [], stats };
    },
  });

  async function addClass() {
    const { error } = await supabase.from("classes").insert({ name, teacher_id: me!.id });
    if (error) { toast.error(error.message); return; }
    setName("");
    qc.invalidateQueries({ queryKey: ["teacher"] });
  }
  async function removeLesson(id: string) {
    await supabase.from("custom_lessons").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["teacher"] });
  }

  return (
    <GrownUpShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">My classes</h1>
        <Button asChild className="rounded-full"><Link to="/teacher/lessons/new">+ New lesson</Link></Button>
      </div>

      <div className="mt-6 space-y-4">
        {data?.classes.map((c) => {
          const students = data.members.filter((m) => m.class_id === c.id).map((m) => data.profiles.find((p) => p.id === m.child_id)).filter(Boolean);
          return (
            <div key={c.id} className="rounded-3xl bg-card p-6 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">{c.name}</h2>
                <span className="rounded-full bg-secondary px-4 py-1 font-mono font-bold">Code: {c.join_code}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Give this code to parents. They add their child from the child's progress page.</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {students.map((s) => (
                  <Link key={s!.id} to="/progress/$childId" params={{ childId: s!.id }} className="flex items-center gap-3 rounded-2xl border p-3">
                    <span className="text-3xl">{s!.avatar}</span>
                    <div className="flex-1">
                      <p className="font-semibold">{s!.display_name}</p>
                      {data?.stats[s!.id] && (
                        <p className="text-xs text-muted-foreground">
                          📘 {data.stats[s!.id]!.practiced} practiced · 🏅 {data.stats[s!.id]!.mastered} mastered · ✅ {data.stats[s!.id]!.tasksDone}/{data.stats[s!.id]!.tasks} tasks · ⭐ {data.stats[s!.id]!.stars}/{data.stats[s!.id]!.goal}
                          {data.stats[s!.id]!.last && <> · last active {new Date(data.stats[s!.id]!.last!).toLocaleString()}</>}
                        </p>
                      )}
                    </div>
                    <span className="text-primary">Progress →</span>
                  </Link>
                ))}
                {students.length === 0 && <p className="text-sm text-muted-foreground">No students yet.</p>}
              </div>
            </div>
          );
        })}
        <div className="flex max-w-md gap-2">
          <Input placeholder="New class name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={addClass} disabled={!name} className="rounded-full">Create class</Button>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold">My lessons</h2>
      <div className="mt-4 grid gap-2">
        {data?.lessons.map((l) => (
          <div key={l.id} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-soft">
            <span className="text-3xl">{l.emoji}</span>
            <div className="flex-1">
              <p className="font-bold">{l.title}</p>
              <p className="text-sm text-muted-foreground">
                {(l.steps as unknown[]).length} steps · {data.classes.find((c) => c.id === l.class_id)?.name ?? "No class"}
              </p>
            </div>
            <Button variant="ghost" onClick={() => removeLesson(l.id)}>Delete</Button>
          </div>
        ))}
        {data?.lessons.length === 0 && <p className="text-muted-foreground">No lessons yet.</p>}
      </div>
    </GrownUpShell>
  );
}
