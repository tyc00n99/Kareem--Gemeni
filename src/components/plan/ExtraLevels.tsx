import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SECTIONS, type Step } from "@/lib/content";
import { buildGames } from "@/lib/games";
import { BONUS_GAME_LEVELS, MAX_LEVEL } from "@/lib/levels";
import { BONUS_LESSONS_PER_SECTION } from "@/lib/extra-levels";
import { useCustomLevels, useExtraLevels } from "@/hooks/use-kid";

/** Parent/teacher tool: switch on 70 extra levels per program and create their own levels. */
export function ExtraLevels({ childId }: { childId: string }) {
  const qc = useQueryClient();
  const { data: extra } = useExtraLevels(childId);
  const { data: own } = useCustomLevels(childId);
  const games = buildGames().filter((g) => !g.hidden);

  async function toggle(kind: "sections" | "games", id: string, on: boolean) {
    const cur = { sections: extra?.sections ?? [], games: extra?.games ?? [] };
    const list = new Set(cur[kind]);
    if (on) list.add(id); else list.delete(id);
    const next = { ...cur, [kind]: [...list] };
    const { error } = await supabase.from("extra_levels").upsert({ child_id: childId, ...next, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["extra-levels", childId] });
    toast.success(on ? "70 extra levels added" : "Extra levels turned off");
  }

  async function all(on: boolean) {
    const next = on ? { sections: SECTIONS.map((s) => s.id), games: games.map((g) => g.id) } : { sections: [], games: [] };
    const { error } = await supabase.from("extra_levels").upsert({ child_id: childId, ...next, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["extra-levels", childId] });
  }

  async function remove(id: string) {
    const { error } = await supabase.from("custom_levels").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["custom-levels", childId] });
  }

  const programName = (p: string) =>
    p.startsWith("game:") ? `🎮 ${games.find((g) => `game:${g.id}` === p)?.title ?? p}` : SECTIONS.find((s) => s.id === p)?.title ?? p;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">Add 70 more levels</h2>
            <p className="text-sm text-muted-foreground">
              Learning sections get {BONUS_LESSONS_PER_SECTION} challenge levels that mix earlier lessons with picture choices. Games go from level {MAX_LEVEL} up to {MAX_LEVEL + BONUS_GAME_LEVELS}, getting faster and longer.
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" className="rounded-full" onClick={() => all(true)}>Turn on for all</Button>
            <Button size="sm" variant="outline" className="rounded-full" onClick={() => all(false)}>Turn all off</Button>
          </div>
        </div>
        <p className="mt-4 font-bold">Learning sections</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {SECTIONS.map((s) => (
            <label key={s.id} className="flex items-center justify-between rounded-2xl bg-muted p-3">
              <span>{s.title}</span>
              <Switch checked={!!extra?.sections.includes(s.id)} onCheckedChange={(v) => toggle("sections", s.id, v)} />
            </label>
          ))}
        </div>
        <p className="mt-4 font-bold">Games</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {games.map((g) => (
            <label key={g.id} className="flex items-center justify-between rounded-2xl bg-muted p-3">
              <span>{g.emoji} {g.title}</span>
              <Switch checked={!!extra?.games.includes(g.id)} onCheckedChange={(v) => toggle("games", g.id, v)} />
            </label>
          ))}
        </div>
      </section>

      <NewLevel childId={childId} games={games.map((g) => ({ id: g.id, title: `${g.emoji} ${g.title}` }))} />

      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="text-xl font-bold">Levels you made ({own?.length ?? 0})</h2>
        {!own?.length && <p className="mt-2 text-sm text-muted-foreground">None yet. They appear at the end of the chosen program on the child's page.</p>}
        <ul className="mt-2 divide-y">
          {own?.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2">
              <span>{r.emoji} <b>{r.title}</b> <span className="text-sm text-muted-foreground">· {programName(r.program)} · {(r.steps as unknown[]).length} steps</span></span>
              <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>Remove</Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function NewLevel({ childId, games }: { childId: string; games: { id: string; title: string }[] }) {
  const qc = useQueryClient();
  const [program, setProgram] = useState(SECTIONS[0]!.id);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("⭐");
  const [steps, setSteps] = useState<Step[]>([{ emoji: "🙂", text: "" }]);
  const update = (i: number, patch: Partial<Step>) => setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save() {
    const clean = steps.filter((s) => s.text.trim()).map((s, i) => ({ emoji: s.emoji || "⭐", text: s.text.trim(), key: `own-${i}` }));
    if (!title.trim() || !clean.length) { toast.error("Add a title and at least one step"); return; }
    const { error } = await supabase.from("custom_levels").insert({ child_id: childId, program, title: title.trim(), emoji, steps: clean });
    if (error) { toast.error(error.message); return; }
    toast.success("Level added");
    setTitle(""); setSteps([{ emoji: "🙂", text: "" }]);
    qc.invalidateQueries({ queryKey: ["custom-levels", childId] });
  }

  return (
    <section className="space-y-3 rounded-3xl bg-card p-5 shadow-soft">
      <h2 className="text-xl font-bold">Make your own level</h2>
      <div>
        <Label>Add it to</Label>
        <select value={program} onChange={(e) => setProgram(e.target.value)} className="mt-1 h-10 w-full rounded-md border bg-background px-3">
          <optgroup label="Learning sections">{SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup>
          <optgroup label="Games">{games.map((g) => <option key={g.id} value={`game:${g.id}`}>{g.title}</option>)}</optgroup>
        </select>
      </div>
      <div className="grid grid-cols-[80px_1fr] gap-3">
        <div><Label>Emoji</Label><Input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="text-center text-2xl" /></div>
        <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Saying Bismillah before eating" /></div>
      </div>
      {steps.map((s, i) => (
        <div key={i} className="grid grid-cols-[80px_1fr_auto] items-center gap-3">
          <Input value={s.emoji} onChange={(e) => update(i, { emoji: e.target.value })} className="text-center text-2xl" aria-label={`Step ${i + 1} picture`} />
          <Input value={s.text} onChange={(e) => update(i, { text: e.target.value })} placeholder={`Step ${i + 1}, e.g. I wash my hands.`} />
          {steps.length > 1 ? <Button variant="ghost" size="sm" onClick={() => setSteps(steps.filter((_, j) => j !== i))}>✕</Button> : <span />}
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="outline" className="rounded-full" onClick={() => setSteps([...steps, { emoji: "🙂", text: "" }])}>+ Add step</Button>
        <Button className="rounded-full" onClick={save}>Save level</Button>
      </div>
    </section>
  );
}
