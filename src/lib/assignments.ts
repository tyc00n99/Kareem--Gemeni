export type TaskStatus = "assigned" | "completed" | "removed" | "available";
type Row = { task_id: string; removed_at?: string | null };

/** Status of one ready-made task for one child, from their saved assignment records. */
export function taskStatus(taskId: string, rows: Row[], mastered: boolean): TaskStatus {
  const mine = rows.filter((r) => r.task_id === taskId);
  if (mine.some((r) => !r.removed_at)) return mastered ? "completed" : "assigned";
  if (mine.length) return "removed";
  return "available";
}

/** Tasks worth suggesting: never ones already assigned. */
export function suggestable<T extends { id: string }>(tasks: T[], rows: Row[]): T[] {
  const active = new Set(rows.filter((r) => !r.removed_at).map((r) => r.task_id));
  return tasks.filter((t) => !active.has(t.id));
}
