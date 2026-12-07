import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMe } from "@/hooks/use-me";
import type { Step } from "@/lib/content";

export const Route = createFileRoute("/_authenticated/teacher/lessons/new")({
  head: () => ({ meta: [{ title: "New lesson — Kareem Learning Explorer" }, { name: "description", content: "Create a personalized visual Islamic lesson for your learners." }, { property: "og:title", content: "New lesson — Kareem Learning Explorer" }, { property: "og:description", content: "Create a personalized visual Islamic lesson for your learners." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: NewLesson,
});

function NewLesson() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const { data: classes } = useQuery({
    queryKey: ["classes", me?.id],
    enabled: !!me,
    queryFn: async () => (await supabase.from("classes").select("id, name").eq("teacher_id", me!.id)).data ?? [],
  });
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("⭐");
  const [classId, setClassId] = useState("");
  const [steps, setSteps] = useState<Step[]>([{ emoji: "🙂", text: "" }]);

  const update = (i: number, patch: Partial<Step>) => setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save() {
    const clean = steps.filter((s) => s.text.trim()).map((s) => ({ ...s, arabic: s.arabic || undefined, translit: s.translit || undefined }));
    if (!title || !clean.length || !classId) { toast.error("Add a title, a class and at least one step"); return; }
    const { error } = await supabase.from("custom_lessons").insert({ teacher_id: me!.id, class_id: classId, title, emoji, steps: clean });
    if (error) { toast.error(error.message); return; }
    toast.success("Lesson saved");
    navigate({ to: "/teacher" });
  }

  return (
    <GrownUpShell>
      <h1 className="text-3xl font-bold">New lesson</h1>
      <p className="text-muted-foreground">Break the skill into small steps. Each step gets a picture, a short sentence and is read aloud.</p>
      <div className="mt-6 max-w-2xl space-y-4">
        <div className="grid grid-cols-[80px_1fr] gap-3">
          <div><Label>Emoji</Label><Input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="text-center text-2xl" /></div>
          <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        </div>
        <div>
          <Label>Class</Label>
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="mt-1 h-10 w-full rounded-md border bg-background px-3">
            <option value="">Choose a class…</option>
            {classes?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {steps.map((s, i) => (
          <div key={i} className="space-y-2 rounded-2xl bg-card p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="font-bold">Step {i + 1}</p>
              {steps.length > 1 && <Button variant="ghost" size="sm" onClick={() => setSteps(steps.filter((_, j) => j !== i))}>Remove</Button>}
            </div>
            <div className="grid grid-cols-[80px_1fr] gap-3">
              <Input value={s.emoji} onChange={(e) => update(i, { emoji: e.target.value })} className="text-center text-2xl" />
              <Input value={s.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="Short sentence, e.g. I wash my hands." />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input dir="rtl" value={s.arabic ?? ""} onChange={(e) => update(i, { arabic: e.target.value })} placeholder="Arabic (optional)" />
              <Input value={s.translit ?? ""} onChange={(e) => update(i, { translit: e.target.value })} placeholder="Transliteration (optional)" />
            </div>
          </div>
        ))}
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => setSteps([...steps, { emoji: "🙂", text: "" }])}>+ Add step</Button>
          <Button className="rounded-full" onClick={save}>Save lesson</Button>
        </div>
      </div>
    </GrownUpShell>
  );
}
