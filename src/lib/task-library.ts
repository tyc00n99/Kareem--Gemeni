import type { Lesson } from "@/lib/content";

export type Task = Lesson & { category: string; skill: string };

/** Ready-made tasks grown-ups can add to a child's page. "emoji Title | step | step". */
const SPECS: [string, string, string][] = [
  ["Daily living", "Brushing teeth (task analysis)", "🪥 Brushing my teeth | 🚰 I wet my toothbrush. | 🧴 I put a little toothpaste on. | 🦷 I brush the top teeth. | 🦷 I brush the bottom teeth. | 💦 I spit and rinse. | 🗣️ Alhamdulillah, clean teeth!"],
  ["Daily living", "Hand washing", "🧼 Washing my hands | 🚰 I turn on the water. | 🧼 I put on soap. | 🙌 I rub for 20 seconds. | 💧 I rinse. | 🧻 I dry my hands."],
  ["Daily living", "Getting dressed", "👕 Getting dressed | 🗣️ I say Bismillah. | 🩲 Underwear first. | 👖 Then pants. | 👕 Then my shirt. | 🧦 Then socks."],
  ["Daily living", "Putting on shoes", "👟 Putting on shoes | 🪑 I sit down. | 👟 Right shoe first. | 👟 Then left shoe. | ✅ I close the straps."],
  ["Daily living", "Toileting routine", "🚽 Bathroom routine | 🚪 I go in with my left foot. | 🚽 I use the toilet. | 💧 I clean myself with water. | 🧼 I wash my hands. | 🚪 I come out with my right foot."],
  ["Daily living", "Bedtime routine", "🛏️ Bedtime | 🪥 I brush my teeth. | 🚰 I make wudu. | 📖 I say Ayat al-Kursi with my grown-up. | 🛏️ I lie on my right side. | 😴 Bismika Allahumma amutu wa ahya."],
  ["Daily living", "Morning routine", "🌅 Morning | 🗣️ Alhamdulillah, I woke up. | 🚽 I use the bathroom. | 🚰 I make wudu. | 🧎 I pray Fajr. | 🍳 I eat breakfast."],
  ["Daily living", "Tidy up toys", "🧸 Clean-up time | 🧸 I pick up one toy. | 🧺 I put it in the box. | 🔁 I do it again. | ✨ All clean! Good job."],
  ["Daily living", "Setting the table", "🍽️ Setting the table | 🍽️ I put a plate for each person. | 🥄 I put a spoon next to each plate. | 🥤 I put a cup. | 😊 Dinner is ready."],
  ["Communication", "Asking for a break", "✋ Asking for a break | 😣 I feel too much. | ✋ I show the break card or say break. | 🛋️ I go to my calm spot. | ⏰ I come back when I am ready."],
  ["Communication", "Asking for help", "🙋 Asking for help | 🤔 Something is hard. | 🙋 I raise my hand or say help please. | 🤝 A grown-up helps me. | 🗣️ JazakAllahu khayran."],
  ["Communication", "Saying no nicely", "🙅 Saying no nicely | 🍪 Someone offers something I don't want. | 🗣️ No, thank you. | 😊 That is a kind way to say no."],
  ["Communication", "Requesting an item", "🧃 Asking for something | 👀 I see what I want. | 👉 I point or tap the picture. | 🗣️ I want juice, please. | 😊 I get it!"],
  ["Social", "Greeting with salam", "👋 Salam greeting | 👀 I look toward my friend. | 🗣️ Assalamu alaykum. | 👂 I wait for Wa alaykum assalam. | 😊 I smile."],
  ["Social", "Taking turns in a game", "🎲 Taking turns | 🎲 It is my friend's turn. | ⏳ I wait and watch. | 🙋 Now it is my turn. | 👏 I say good job to my friend."],
  ["Social", "Sharing snack", "🍪 Sharing a snack | 🍪 I have cookies. | 🤲 I give one to my brother or sister. | 💛 Sharing makes Allah happy."],
  ["Emotions", "Calm down: deep breathing", "😮‍💨 Calm breathing | 🌸 I smell the flower (breathe in). | 🕯️ I blow the candle (breathe out). | 🔁 I do it 3 times. | 😌 I feel calmer."],
  ["Emotions", "When plans change", "🔄 When plans change | 📅 Something changed. | 😟 It is okay to feel upset. | 🗣️ I say Qadar Allah. | 😌 I take a breath and try the new plan."],
  ["Emotions", "Naming my feelings", "😊 How do I feel? | 😊 Happy | 😢 Sad | 😡 Angry | 😟 Worried | 👉 I point to how I feel."],
  ["Islamic practice", "Wudu practice (full chain)", "💧 Full wudu practice | 🗣️ Bismillah. | 🙌 Hands 3 times. | 👄 Mouth and 👃 nose 3 times. | 😊 Face 3 times. | 💪 Arms to elbows. | 🧑 Wipe head and ears. | 🦶 Feet to ankles."],
  ["Islamic practice", "Two rakah prayer practice", "🧎 Two rakah practice | 🙌 Allahu Akbar. | 📖 Al-Fatiha. | 🙇 Ruku. | 🧎 Sujood two times. | 🔁 Second rakah. | 🪑 Tashahhud. | 👉 Salam."],
  ["Islamic practice", "Memorize Al-Ikhlas line by line", "📖 Learning Al-Ikhlas | 🗣️ Qul huwa Allahu ahad. | 🗣️ Allahus samad. | 🗣️ Lam yalid wa lam yulad. | 🗣️ Wa lam yakun lahu kufuwan ahad."],
  ["Islamic practice", "Giving sadaqah", "🪙 Giving sadaqah | 🪙 I take a coin. | 📦 I put it in the sadaqah box. | 💛 I am helping people. | ⭐ Allah rewards me."],
  ["Islamic practice", "Morning dhikr", "📿 Morning dhikr | 📿 SubhanAllah. | 📿 Alhamdulillah. | 📿 La ilaha illallah. | 📿 Allahu Akbar."],
];

export const TASKS: Task[] = SPECS.map(([category, skill, spec], i) => {
  const [head, ...steps] = spec.split("|").map((s) => s.trim());
  const sp = (s: string) => {
    const k = s.indexOf(" ");
    return { emoji: s.slice(0, k), text: s.slice(k + 1) };
  };
  const h = sp(head!);
  return { id: `task-${i + 1}`, section: "tasks", title: h.text, emoji: h.emoji, steps: steps.map(sp), category, skill };
});
