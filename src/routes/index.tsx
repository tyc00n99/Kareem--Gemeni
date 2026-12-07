import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import { SECTIONS } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { WuduTopicCard } from "@/components/wudu/WuduTopicCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kareem Learning Explorer — Learning Islam, one calm step at a time" },
      { name: "description", content: "Visual, step-by-step Islamic lessons for autistic children: prayer, wudu, duas, Quran, stories and games, with parent and teacher tracking." },
      { property: "og:title", content: "Kareem Learning Explorer — Learning Islam, one calm step at a time" },
      { property: "og:description", content: "Visual Islamic lessons for autistic kids, built on ABA principles." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-sky-gradient">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="font-display text-2xl font-bold text-primary">🌙 Kareem Learning Explorer</span>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/auth">Sign in</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20">
        <section className="grid items-center gap-10 py-8 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">Learning Islam, one calm step at a time.</h1>
            <p className="mt-5 text-lg text-muted-foreground">
              Pictures, spoken words and tiny steps help autistic children learn to pray, make wudu, say duas and read the Quran.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="xl" className="rounded-full">
                <Link to="/auth">Get started</Link>
              </Button>
              <Button asChild size="xl" variant="peach" className="rounded-full">
                <Link to="/auth" search={{ tab: "kid" }}>I'm a kid</Link>
              </Button>
            </div>
          </div>
          <img src={hero} alt="Two children sitting on a prayer mat under the moon" width={1280} height={896} className="w-full rounded-3xl shadow-soft" />
        </section>

        <section className="py-10">
          <h2 className="text-3xl font-bold">What children learn</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {SECTIONS.map((s) =>
              s.id === "wudu" ? (
                <WuduTopicCard key={s.id} section={s} />
              ) : (
                <div key={s.id} className="overflow-hidden rounded-3xl bg-card shadow-soft">
                  <img src={s.image} alt="" loading="lazy" width={816} height={816} className="aspect-square w-full object-cover" />
                  <div className="p-4">
                    <p className="font-display text-lg font-bold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.blurb}</p>
                  </div>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="grid gap-4 py-10 md:grid-cols-3">
          {[
            ["👧", "Kids", "A picture schedule, gentle help that fades, and stars that build up to a reward."],
            ["👪", "Parents", "Add your children, set rewards, and see what's mastered and what needs help."],
            ["🧑‍🏫", "Teachers", "Run a class, track every student, and write your own lessons."],
          ].map(([e, t, d]) => (
            <div key={t} className="rounded-3xl bg-card p-6 shadow-soft">
              <div className="text-4xl">{e}</div>
              <h3 className="mt-3 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>

        <p className="rounded-3xl bg-secondary p-6 text-secondary-foreground">
          <strong>How it teaches:</strong> skills are split into small steps (task analysis), shown with visual supports and social stories, and practiced with prompts that fade as the child becomes independent. A skill counts as mastered at 80% independence over 3 sessions. These are ABA principles; please work with your child's BCBA or therapist to fit them to your child.
        </p>
      </main>
    </div>
  );
}
