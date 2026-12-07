# Noor Steps — Islamic learning app for autistic kids

A calm, picture-first app that teaches Islam in small steps. It uses methods drawn from ABA: task analysis (big skills split into tiny steps), visual schedules, first/then boards, prompts that fade over time, errorless learning, and token rewards. Separate accounts for kids, parents and teachers.

Note: the app follows ABA principles, but it can't call itself "certified ABA." A BCBA should review the content before you advertise it that way.

## Look and feel
- Sky & Peach palette: soft sky blue (#e0f2fe, #7dd3fc) with peach/pink accents (#fecaca, #f9a8a8). Low contrast backgrounds, no flashing, no clutter.
- Lora for headings, Nunito Sans for body text. Big text and big tap targets, made for phones and tablets.
- Every lesson step shows a picture, a short line of text, and a "hear it" button that reads it aloud.
- A "calm mode" switch to turn off sounds and animations, plus a "break" button on every screen.

## Accounts
- **Kid**: simple sign-in by picture/PIN on a device set up by a parent or teacher. Sees only their learning path and rewards.
- **Parent**: creates or links child accounts, sees progress, streaks, which steps need help, and can set prompt level and rewards.
- **Teacher**: creates a class, links students (via a join code a parent approves), sees all students' progress, and writes new lessons in a lesson builder (steps, pictures, audio text, quiz questions) assigned to a class or student.

## Learning sections (kid view)
1. **My Day** — a visual schedule of today's lessons, with a first/then board ("First Wudu, then a star").
2. **Why We Pray** — a social story about Allah, gratitude, and the 5 daily prayers.
3. **Wudu** — step-by-step with a picture for each step, plus a practice checklist.
4. **How to Pray** — task analysis of salah positions (standing, ruku, sujood, sitting) with what to say in each.
5. **Duas** — short daily duas (waking, eating, sleeping, entering the home, bathroom, travel) in Arabic, transliteration, and meaning, with audio.
6. **Quran** — Arabic letters, then short surahs (Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas) shown line by line with repeat-after-me.
7. **Stories** — picture-book stories of prophets (Adam, Nuh, Ibrahim, Musa, Yunus, Muhammad ﷺ), told in short pages.
8. **Manners** — saying salam, sharing, kindness, done as social stories.
9. **Games** — match the picture, put the steps in order (wudu/prayer), letter match, and "which dua?" quizzes. Wrong answers get a gentle hint, never a buzzer.
10. **Rewards** — stars from each step fill a token board, which unlocks a sticker the parent picks.

## Prompting and progress (ABA side)
- Each step tracks a prompt level: full help → partial → independent. Help shows less over time as the child gets it right.
- A skill counts as mastered at 80% independent across 3 sessions (parents/teachers can change this).
- Progress charts for each child show mastered, in progress, and needs help.

## Starter content
A starter lesson set will be written for every section above. Audio uses the device's built-in voice. Arabic recitation audio from a real reciter can be added later.

## Technical details
- Lovable Cloud for sign-in, database, and storage (lesson images).
- Tables: profiles, user_roles (kid/parent/teacher, kept in their own table), parent_child links, classes, class_members, lessons, lesson_steps, assignments, step_attempts (prompt level, correct, timestamp), rewards. RLS so parents see only linked kids and teachers only their class.
- Kid sign-in: the parent creates the child account; the child signs in with a picture or PIN on that device, backed by a server function.
- Lesson images are generated in one gentle illustrated style. Read-aloud uses the Web Speech API, including Arabic voice when the device has one.
- Routes: public landing, /auth, and signed-in areas /kid, /parent, /teacher, plus lesson, game, and lesson builder pages.
- Tests for the mastery rule and role access.

## Build order
1. Design, landing page, sign-in, and the three account types with linking.
2. Kid home, visual schedule, and lesson player (picture + text + audio + prompt fading + tokens).
3. Starter content for all sections.
4. Games.
5. Parent dashboard, then the teacher dashboard and lesson builder.
