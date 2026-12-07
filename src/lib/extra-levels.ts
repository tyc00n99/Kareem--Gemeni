/** Extra levels grown-ups can add: 70 ready-made challenge levels per section, plus their own levels. */
import { LESSONS, type Lesson, type Step } from "@/lib/content";

export const BONUS_LESSONS_PER_SECTION = 70;

const baseFor = (section: string) => LESSONS.filter((l) => l.section === section);

/** Challenge level n (0-based) mixes two earlier lessons and asks the child to pick the right picture. */
function buildBonus(section: string, n: number): Lesson | undefined {
  const base = baseFor(section);
  if (!base.length) return undefined;
  const a = base[n % base.length]!;
  const b = base[(n * 7 + 3) % base.length]!;
  const parts = a.id === b.id ? [a] : [a, b];
  const steps: Step[] = parts.flatMap((p, pi) =>
    p.steps.map((s, i) => ({ ...s, response: "choice" as const, key: `bonus${n + 1}-${pi}-${i}` })),
  );
  return {
    id: `bonus-${section}-${n + 1}`,
    section,
    title: `Challenge ${n + 1}: ${parts.map((p) => p.title).join(" + ")}`,
    emoji: n % 10 === 9 ? "🏆" : "⭐",
    steps,
  };
}

export function bonusLessonsFor(section: string): Lesson[] {
  return Array.from({ length: BONUS_LESSONS_PER_SECTION }, (_, n) => buildBonus(section, n)).filter(
    (l): l is Lesson => !!l,
  );
}

export function findBonusLesson(id: string): Lesson | undefined {
  const m = /^bonus-(.+)-(\d+)$/.exec(id);
  if (!m) return undefined;
  const n = Number(m[2]);
  if (n < 1 || n > BONUS_LESSONS_PER_SECTION) return undefined;
  return buildBonus(m[1]!, n - 1);
}

export type CustomLevelRow = { id: string; program: string; title: string; emoji: string; steps: unknown };

/** A grown-up-made level, played like any lesson. Story sections still use Story Adventures. */
export function customLevelToLesson(r: CustomLevelRow): Lesson {
  return {
    id: `cl-${r.id}`,
    section: r.program,
    title: r.title,
    emoji: r.emoji,
    steps: ((r.steps as Step[]) ?? []).map((s, i) => ({ ...s, key: s.key ?? `cl-${i}` })),
  };
}
