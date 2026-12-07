import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GrownUpShell } from "@/components/GrownUpShell";
import { ABA_TIPS } from "@/lib/aba-tips";
import { TASKS } from "@/lib/task-library";

export const Route = createFileRoute("/_authenticated/tips")({
  head: () => ({ meta: [{ title: "ABA tips & tricks — Kareem Learning Explorer" }, { name: "description", content: "Reinforcement, prompting and teaching tips for parents and teachers." }, { property: "og:title", content: "ABA tips & tricks — Kareem Learning Explorer" }, { property: "og:description", content: "Explore accessible Islamic learning with Kareem Learning Explorer." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: TipsPage,
});

function TipsPage() {
  const [group, setGroup] = useState(ABA_TIPS[0]!.id);
  const g = ABA_TIPS.find((x) => x.id === group)!;
  return (
    <GrownUpShell>
      <h1 className="text-3xl font-bold">ABA tips & tricks</h1>
      <p className="mt-1 text-muted-foreground">Simple ways to use ABA-informed strategies at home and in class. Always follow your child's BCBA plan first.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {ABA_TIPS.map((x) => (
          <button key={x.id} onClick={() => setGroup(x.id)} className={`rounded-full px-4 py-2 font-semibold shadow-soft ${x.id === group ? "bg-primary text-primary-foreground" : "bg-card"}`}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {g.tips.map((t) => (
          <article key={t.title} className="rounded-3xl border-b-4 border-primary/30 bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{t.emoji}</span>
              <h2 className="text-xl font-bold">{t.title}</h2>
            </div>
            <p className="mt-3">{t.what}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {t.how.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-10 text-sm text-muted-foreground">
        Ready-made tasks ({TASKS.length}) can be added to any child from their progress page.
      </p>
    </GrownUpShell>
  );
}
