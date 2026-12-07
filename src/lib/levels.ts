/** Game levels: every finished game moves the child up one level. Difficulty grows with level. */
export const MAX_LEVEL = 50;
/** Extra levels a parent/teacher can switch on for a game (levels 51–120). */
export const BONUS_GAME_LEVELS = 70;
export const BONUS_MAX_LEVEL = MAX_LEVEL + BONUS_GAME_LEVELS;

export function nextLevel(level: number, max = MAX_LEVEL) {
  return Math.min(max, Math.max(1, level) + 1);
}

export function difficulty(level: number) {
  const l = Math.max(1, Math.min(BONUS_MAX_LEVEL, level));
  /** 0 for normal levels, grows 0→1 across the 70 bonus levels. */
  const bonus = Math.max(0, l - MAX_LEVEL) / BONUS_GAME_LEVELS;
  return {
    /** answer choices shown in choice / color games */
    options: Math.min(6, 2 + l),
    /** largest number in counting */
    countMax: Math.min(20, 3 + l * 2) + Math.round(bonus * 10),
    /** memory pairs */
    pairs: Math.min(10, 2 + l) + Math.round(bonus * 4),
    /** runner stars to collect */
    runnerGoal: Math.min(40, 8 + l * 2) + Math.round(bonus * 20),
    /** runner speed multiplier */
    runnerSpeed: Math.min(2.2, 0.8 + l * 0.12) + bonus * 0.6,
    /** steps in put-in-order games */
    orderSteps: 2 + l,
    /** rounds per game */
    rounds: Math.min(10, 4 + l) + Math.round(bonus * 6),
  };
}

const key = (child: string, game: string) => `noor-level:${child}:${game}`;

export function readLevel(child: string | undefined, game: string, max = MAX_LEVEL) {
  if (!child || typeof window === "undefined") return 1;
  const n = Number(window.localStorage.getItem(key(child, game)));
  return Number.isFinite(n) && n >= 1 ? Math.min(max, n) : 1;
}

export function saveLevel(child: string, game: string, level: number) {
  window.localStorage.setItem(key(child, game), String(level));
}
