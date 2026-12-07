/**
 * One place that turns a child's saved settings + learning profile (set by a parent or teacher)
 * into what the child actually experiences. Every kid screen reads this instead of its own copy.
 */
export type ExperienceInput = {
  calm_mode?: boolean | null;
  reduced_motion?: boolean | null;
  audio_volume?: number | string | null;
  animations?: boolean | null;
  praise?: boolean | null;
  simplified_layout?: boolean | null;
  low_brightness?: boolean | null;
  visual_over_sound?: boolean | null;
  sound_effects?: boolean | null;
  sensory_preferences?: string[] | null;
  learning_preferences?: string[] | null;
  token_board?: boolean | null;
};

export type Experience = {
  /** Volume for speech the child asks for (tapping a speak / talk button). */
  voiceVolume: number;
  /** Narration and instructions that start on their own. */
  autoSpeech: boolean;
  /** Praise, cheers and other non-essential sounds. */
  quiet: boolean;
  /** No movement, flashing or transitions. */
  reduced: boolean;
  /** Softer, dimmer screen with muted colours (text stays readable). */
  dim: boolean;
  /** Show written/picture instructions first; never depend on sound. */
  visualFirst: boolean;
  simple: boolean;
  celebrations: boolean;
  praise: boolean;
  tokenBoard: boolean;
  /** How much movement the screens use: low (calm), standard, or high (for movement seekers). */
  motion: "low" | "standard" | "high";
  /** Short body-movement breaks after lessons (for children who need movement). */
  movementBreaks: boolean;
};

export function deriveExperience(settings: ExperienceInput | null | undefined, profile: ExperienceInput | null | undefined): Experience {
  const s = settings ?? {};
  const p = profile ?? {};
  const sensory = p.sensory_preferences ?? [];
  const calm = !!s.calm_mode;
  const vol = Math.max(0, Math.min(1, Number(p.audio_volume ?? 1)));
  const soundSensitive = sensory.includes("sound-sensitive") || sensory.includes("prefers-quiet");
  const visualFirst = !!p.visual_over_sound;
  const voiceVolume = calm || p.sound_effects === false ? 0 : soundSensitive ? Math.min(vol, 0.5) : vol;
  const quiet = calm || vol === 0 || visualFirst || soundSensitive || p.sound_effects === false;
  const reduced = calm || !!p.reduced_motion || !!p.low_brightness || sensory.includes("light-sensitive");
  const seeksMovement = sensory.includes("needs-movement") || (p.learning_preferences ?? []).includes("movement");
  const motion = reduced ? "low" : seeksMovement ? "high" : "standard";
  return {
    voiceVolume,
    autoSpeech: voiceVolume > 0 && !visualFirst,
    quiet,
    reduced,
    dim: !!p.low_brightness || sensory.includes("light-sensitive"),
    visualFirst,
    simple: !!p.simplified_layout,
    celebrations: !reduced && p.animations !== false,
    praise: p.praise !== false && !quiet,
    tokenBoard: p.token_board !== false,
    motion,
    movementBreaks: seeksMovement && !calm,
  };
}
