<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Narration uses authenticated AI speech and the cancellable voice.ts/speech.ts player with a bounded session-only replay cache and next-passage preparation; enabled narration plays automatically after caregiver settings load, and voice-off/navigation cancels playback and delayed Arabic. Why: reduces waiting while respecting saved sensory settings and preventing overlapping sounds.
- Voice imports use an authenticated createServerFn with a fixed file allowlist and parent/teacher/admin verification before loading the privileged client. Why: protects storage writes while keeping internal actions on the TanStack server boundary.
- Lesson, story and talk-board content lives in static TS files under src/lib (content.ts, games.ts, talk-board.ts); only user data and teacher-made lessons go in the database. Why: content ships with the app and needs no admin UI.
- Kid accounts use a synthetic email + PIN-derived password (src/lib/kid-auth.ts), created only by the parent-only server function. Why: kids sign in without email.
- Owner access is a row in public.admins, granted by a server function that checks the ADMIN_CODE secret. Why: keeps admin out of the user_roles enum used for kid/parent/teacher.
- ABA mastery and prompt-fading rules live in src/lib/mastery.ts with tests in src/test/mastery.test.ts.
- ABA instruction rules (5-level prompt hierarchy, per-step fading, step mastery, locked supports) live in src/lib/aba.ts with tests in src/test/aba.test.ts; LessonPlayer/TeachingTrial read them plus the child's learning_profiles row. Why: one tested source for teaching logic.
- Per-child step overrides live in step_customizations; steps carry a stable `key` so step progress survives reordering. Why: caregivers customize task analyses.
- Stories/Seerah lessons play through Story Adventures (src/lib/story-adventures.ts + src/components/story/StoryAdventure.tsx): hand-authored adventures override auto-built ones, interactions record attempts with step_key "story:<skill>:<id>". Why: one reusable, tested engine for interactive stories.
- Arabic Path (src/lib/arabic.ts + src/components/arabic/*, routes /kid/arabic): levels are static; progress = attempts with lesson_id "arabic-<levelId>", a level is mastered by a passed "arabic:check:result" row; caregiver criteria live in learning_profiles.arabic_config. Why: unlocking derives from recorded data, tested in src/test/arabic.test.ts.
- Extra levels: 70 ready-made challenge levels per section are generated in src/lib/extra-levels.ts and games extend to BONUS_MAX_LEVEL in src/lib/levels.ts; per-child switches live in extra_levels, grown-up-made levels in custom_levels (program = section id or "game:<id>"). Why: grown-ups add levels per child without new static content.
