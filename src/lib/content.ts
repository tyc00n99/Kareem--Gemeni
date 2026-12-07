import { MORE_LESSONS } from "@/lib/content-more";
import { TASKS } from "@/lib/task-library";
import wuduImg from "@/assets/wudu.jpg";
import prayerImg from "@/assets/prayer.jpg";
import quranImg from "@/assets/quran.jpg";
import duaImg from "@/assets/dua.jpg";
import storiesImg from "@/assets/stories.jpg";
import mannersImg from "@/assets/manners.jpg";
import whyImg from "@/assets/why-pray.jpg";
import gamesImg from "@/assets/games.jpg";
import seerahImg from "@/assets/seerah.jpg";

export type Step = {
  emoji: string;
  text: string;
  say?: string;
  arabic?: string;
  translit?: string;
  /** Stable id for step-level tracking when caregivers reorder steps. */
  key?: string;
  image_url?: string | undefined;
  video_url?: string | undefined;
  /** "choice" = pick the right picture, "tap" = do it then tap done. */
  response?: "choice" | "tap" | undefined;
};

export type Lesson = {
  id: string;
  section: string;
  title: string;
  emoji: string;
  steps: Step[];
};

export type Section = {
  id: string;
  title: string;
  blurb: string;
  image: string;
};

export const SECTIONS: Section[] = [
  { id: "why-pray", title: "Why We Pray", blurb: "Talking to Allah", image: whyImg },
  { id: "wudu", title: "Wudu", blurb: "Getting clean to pray", image: wuduImg },
  { id: "prayer", title: "How to Pray", blurb: "Salah step by step", image: prayerImg },
  { id: "duas", title: "Duas", blurb: "Little prayers for every day", image: duaImg },
  { id: "quran", title: "Quran", blurb: "Letters and short surahs", image: quranImg },
  { id: "stories", title: "Stories", blurb: "Stories of the prophets", image: storiesImg },
  { id: "seerah", title: "Seerah", blurb: "The life of Prophet Muhammad ﷺ", image: seerahImg },
  { id: "manners", title: "Manners", blurb: "Being kind like a Muslim", image: mannersImg },
];

export const GAMES_IMAGE = gamesImg;

const BASE_LESSONS: Lesson[] = [
  // WHY WE PRAY
  {
    id: "why-allah",
    section: "why-pray",
    title: "Allah made everything",
    emoji: "🌍",
    steps: [
      { emoji: "☀️", text: "Allah made the sun." },
      { emoji: "🌙", text: "Allah made the moon and the stars." },
      { emoji: "🌳", text: "Allah made the trees and the animals." },
      { emoji: "👧", text: "Allah made me, and Allah loves me." },
      { emoji: "😊", text: "I say thank you to Allah. Alhamdulillah!", arabic: "الْحَمْدُ لِلَّهِ", translit: "Alhamdulillah" },
    ],
  },
  {
    id: "why-five",
    section: "why-pray",
    title: "Five prayers a day",
    emoji: "🕌",
    steps: [
      { emoji: "🙏", text: "Praying is how we talk to Allah." },
      { emoji: "🌅", text: "Fajr is the prayer when the sun is waking up." },
      { emoji: "☀️", text: "Dhuhr is the prayer in the middle of the day." },
      { emoji: "🌤️", text: "Asr is the prayer in the afternoon." },
      { emoji: "🌇", text: "Maghrib is the prayer when the sun goes down." },
      { emoji: "🌙", text: "Isha is the prayer at night." },
      { emoji: "💛", text: "When I pray, I feel calm. Allah is happy with me." },
    ],
  },

  // WUDU
  {
    id: "wudu-steps",
    section: "wudu",
    title: "How to make wudu",
    emoji: "💧",
    steps: [
      { emoji: "💭", text: "I want to make wudu. I say Bismillah.", arabic: "بِسْمِ اللَّهِ", translit: "Bismillah" },
      { emoji: "🙌", text: "I wash my hands. One, two, three." },
      { emoji: "👄", text: "I rinse my mouth. One, two, three." },
      { emoji: "👃", text: "I rinse my nose gently. One, two, three." },
      { emoji: "😊", text: "I wash my face. One, two, three." },
      { emoji: "💪", text: "I wash my right arm to the elbow, then my left arm. Three times each." },
      { emoji: "🧑", text: "I wipe my wet hands over my head. One time." },
      { emoji: "👂", text: "I wipe my ears. One time." },
      { emoji: "🦶", text: "I wash my right foot, then my left foot. Three times each." },
      { emoji: "⭐", text: "All done! Now I am ready to pray." },
    ],
  },

  // PRAYER
  {
    id: "prayer-steps",
    section: "prayer",
    title: "How to pray",
    emoji: "🧎",
    steps: [
      { emoji: "🧍", text: "I stand on my prayer mat and face the Qibla." },
      { emoji: "🙌", text: "I raise my hands and say Allahu Akbar.", arabic: "اللَّهُ أَكْبَرُ", translit: "Allahu Akbar" },
      { emoji: "🤲", text: "I fold my hands and read Surah Al-Fatiha.", arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translit: "Alhamdu lillahi Rabbil-'alamin" },
      { emoji: "🙇", text: "I bow down. This is ruku. I say Subhana Rabbiyal-Azim.", arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ", translit: "Subhana Rabbiyal-'Azim" },
      { emoji: "🧍", text: "I stand up and say Sami Allahu liman hamidah.", arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ", translit: "Sami'Allahu liman hamidah" },
      { emoji: "🧎", text: "I put my head down on the mat. This is sujood. I say Subhana Rabbiyal-A'la.", arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى", translit: "Subhana Rabbiyal-A'la" },
      { emoji: "🪑", text: "I sit up for a moment." },
      { emoji: "🧎", text: "I do sujood one more time." },
      { emoji: "☝️", text: "At the end I sit and say the tashahhud." },
      { emoji: "👉", text: "I turn my head right and say Assalamu alaykum wa rahmatullah.", arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ", translit: "Assalamu 'alaykum wa rahmatullah" },
      { emoji: "👈", text: "I turn my head left and say it again." },
      { emoji: "⭐", text: "I finished my prayer! Alhamdulillah." },
    ],
  },

  // DUAS
  {
    id: "dua-waking",
    section: "duas",
    title: "When I wake up",
    emoji: "🌅",
    steps: [
      { emoji: "🛏️", text: "I open my eyes in the morning." },
      { emoji: "🤲", text: "I say the waking up dua.", arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", translit: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur" },
      { emoji: "💛", text: "It means: Thank you Allah for waking me up." },
    ],
  },
  {
    id: "dua-eating",
    section: "duas",
    title: "Before and after eating",
    emoji: "🍽️",
    steps: [
      { emoji: "🍎", text: "Before I eat, I say Bismillah.", arabic: "بِسْمِ اللَّهِ", translit: "Bismillah" },
      { emoji: "🤚", text: "I eat with my right hand." },
      { emoji: "😋", text: "After I eat, I say Alhamdulillah.", arabic: "الْحَمْدُ لِلَّهِ", translit: "Alhamdulillah" },
    ],
  },
  {
    id: "dua-sleeping",
    section: "duas",
    title: "Before I sleep",
    emoji: "🌙",
    steps: [
      { emoji: "🛌", text: "I lie down on my right side." },
      { emoji: "🤲", text: "I say the sleeping dua.", arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", translit: "Bismika Allahumma amutu wa ahya" },
      { emoji: "😴", text: "It means: In Your name, Allah, I sleep and wake up." },
    ],
  },
  {
    id: "dua-home",
    section: "duas",
    title: "Coming home",
    emoji: "🏠",
    steps: [
      { emoji: "🚪", text: "I walk into my home." },
      { emoji: "🤲", text: "I say the home dua.", arabic: "بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى رَبِّنَا تَوَكَّلْنَا", translit: "Bismillahi walajna, wa bismillahi kharajna, wa 'ala Rabbina tawakkalna" },
      { emoji: "👋", text: "I say Assalamu alaykum to my family.", arabic: "السَّلَامُ عَلَيْكُمْ", translit: "Assalamu 'alaykum" },
    ],
  },
  {
    id: "dua-bathroom",
    section: "duas",
    title: "Going to the bathroom",
    emoji: "🚽",
    steps: [
      { emoji: "🦶", text: "I step in with my left foot." },
      { emoji: "🤲", text: "I say the bathroom dua.", arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ", translit: "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith" },
      { emoji: "🧼", text: "I wash my hands when I am done." },
      { emoji: "🦶", text: "I step out with my right foot and say Ghufranak.", arabic: "غُفْرَانَكَ", translit: "Ghufranak" },
    ],
  },
  {
    id: "dua-travel",
    section: "duas",
    title: "Riding in the car",
    emoji: "🚗",
    steps: [
      { emoji: "🚗", text: "I get in the car and buckle my seatbelt." },
      { emoji: "🤲", text: "I say the travel dua.", arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ", translit: "Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin" },
      { emoji: "💛", text: "It means: Thank you Allah for giving us this car." },
    ],
  },

  // QURAN
  {
    id: "quran-letters",
    section: "quran",
    title: "Arabic letters",
    emoji: "🔤",
    steps: [
      { emoji: "📖", text: "The Quran is written in Arabic. We read from right to left." },
      { emoji: "1️⃣", text: "This is Alif.", arabic: "ا", translit: "Alif" },
      { emoji: "2️⃣", text: "This is Ba.", arabic: "ب", translit: "Ba" },
      { emoji: "3️⃣", text: "This is Ta.", arabic: "ت", translit: "Ta" },
      { emoji: "4️⃣", text: "This is Tha.", arabic: "ث", translit: "Tha" },
      { emoji: "5️⃣", text: "This is Jeem.", arabic: "ج", translit: "Jeem" },
      { emoji: "6️⃣", text: "This is Haa.", arabic: "ح", translit: "Haa" },
      { emoji: "7️⃣", text: "This is Khaa.", arabic: "خ", translit: "Khaa" },
    ],
  },
  {
    id: "surah-ikhlas",
    section: "quran",
    title: "Surah Al-Ikhlas",
    emoji: "☝️",
    steps: [
      { emoji: "🤲", text: "Say: He is Allah, the One.", arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ", translit: "Qul huwa Allahu ahad" },
      { emoji: "💛", text: "Allah needs no one.", arabic: "اللَّهُ الصَّمَدُ", translit: "Allahus-samad" },
      { emoji: "🌟", text: "He has no children and no parents.", arabic: "لَمْ يَلِدْ وَلَمْ يُولَدْ", translit: "Lam yalid wa lam yulad" },
      { emoji: "☝️", text: "Nothing is like Allah.", arabic: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translit: "Wa lam yakul-lahu kufuwan ahad" },
    ],
  },
  {
    id: "surah-falaq",
    section: "quran",
    title: "Surah Al-Falaq",
    emoji: "🌄",
    steps: [
      { emoji: "🌄", text: "Say: I ask the Lord of the morning to keep me safe.", arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translit: "Qul a'udhu bi Rabbil-falaq" },
      { emoji: "🛡️", text: "From bad things He made.", arabic: "مِن شَرِّ مَا خَلَقَ", translit: "Min sharri ma khalaq" },
      { emoji: "🌑", text: "From the dark night.", arabic: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", translit: "Wa min sharri ghasiqin idha waqab" },
      { emoji: "🪢", text: "From those who blow on knots.", arabic: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", translit: "Wa min sharrin-naffathati fil-'uqad" },
      { emoji: "😠", text: "From people who are jealous.", arabic: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translit: "Wa min sharri hasidin idha hasad" },
    ],
  },
  {
    id: "surah-nas",
    section: "quran",
    title: "Surah An-Nas",
    emoji: "👨‍👩‍👧",
    steps: [
      { emoji: "🛡️", text: "Say: I ask the Lord of people to keep me safe.", arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", translit: "Qul a'udhu bi Rabbin-nas" },
      { emoji: "👑", text: "The King of people.", arabic: "مَلِكِ النَّاسِ", translit: "Malikin-nas" },
      { emoji: "☝️", text: "The God of people.", arabic: "إِلَٰهِ النَّاسِ", translit: "Ilahin-nas" },
      { emoji: "🙈", text: "From the bad whispers.", arabic: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translit: "Min sharril-waswasil-khannas" },
      { emoji: "💭", text: "That whisper in people's hearts.", arabic: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", translit: "Alladhi yuwaswisu fi sudurin-nas" },
      { emoji: "👥", text: "From jinn and people.", arabic: "مِنَ الْجِنَّةِ وَالنَّاسِ", translit: "Minal-jinnati wan-nas" },
    ],
  },
  {
    id: "surah-fatiha",
    section: "quran",
    title: "Surah Al-Fatiha",
    emoji: "📖",
    steps: [
      { emoji: "🤲", text: "In the name of Allah, the Kind, the Caring.", arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translit: "Bismillahir-Rahmanir-Rahim" },
      { emoji: "🌍", text: "All thanks to Allah, Lord of everything.", arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translit: "Alhamdu lillahi Rabbil-'alamin" },
      { emoji: "💛", text: "The Kind, the Caring.", arabic: "الرَّحْمَٰنِ الرَّحِيمِ", translit: "Ar-Rahmanir-Rahim" },
      { emoji: "👑", text: "King of the Last Day.", arabic: "مَالِكِ يَوْمِ الدِّينِ", translit: "Maliki yawmid-din" },
      { emoji: "🙏", text: "Only You we worship, only You we ask for help.", arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", translit: "Iyyaka na'budu wa iyyaka nasta'in" },
      { emoji: "🛤️", text: "Show us the straight path.", arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", translit: "Ihdinas-siratal-mustaqim" },
      { emoji: "🌟", text: "The path of people You blessed.", arabic: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", translit: "Siratal-ladhina an'amta 'alayhim, ghayril-maghdubi 'alayhim wa lad-dallin" },
    ],
  },

  // STORIES
  {
    id: "story-adam",
    section: "stories",
    title: "Prophet Adam",
    emoji: "🌱",
    steps: [
      { emoji: "🌍", text: "Allah made the first person. His name was Adam, peace be upon him." },
      { emoji: "🌳", text: "Adam lived in a beautiful garden called Jannah." },
      { emoji: "🍎", text: "Allah said: Do not eat from one tree. Adam forgot and ate from it." },
      { emoji: "🤲", text: "Adam felt sorry and said sorry to Allah." },
      { emoji: "💛", text: "Allah forgave him. When we make a mistake, we can say sorry too." },
    ],
  },
  {
    id: "story-nuh",
    section: "stories",
    title: "Prophet Nuh and the ark",
    emoji: "🚢",
    steps: [
      { emoji: "🧔", text: "Prophet Nuh, peace be upon him, told people to love Allah." },
      { emoji: "🔨", text: "Allah told Nuh to build a very big boat called an ark." },
      { emoji: "🐘", text: "Animals came onto the ark, two by two." },
      { emoji: "🌧️", text: "Lots of rain came and water covered the land." },
      { emoji: "🌈", text: "The ark kept everyone safe. Allah takes care of those who trust Him." },
    ],
  },
  {
    id: "story-ibrahim",
    section: "stories",
    title: "Prophet Ibrahim and the Kaaba",
    emoji: "🕋",
    steps: [
      { emoji: "⭐", text: "Prophet Ibrahim, peace be upon him, looked at the stars, moon and sun." },
      { emoji: "💭", text: "He knew only Allah made them all." },
      { emoji: "🧱", text: "Ibrahim and his son Ismail built the Kaaba with stones." },
      { emoji: "🕋", text: "Today Muslims face the Kaaba when we pray." },
    ],
  },
  {
    id: "story-musa",
    section: "stories",
    title: "Prophet Musa and the sea",
    emoji: "🌊",
    steps: [
      { emoji: "👑", text: "A mean king called Firawn was hurting people." },
      { emoji: "🚶", text: "Prophet Musa, peace be upon him, led the people away." },
      { emoji: "🌊", text: "They came to the sea. They were scared." },
      { emoji: "🪄", text: "Allah told Musa to hit the sea with his stick. The sea opened!" },
      { emoji: "😊", text: "Everyone walked across safely. Allah always helps." },
    ],
  },
  {
    id: "story-yunus",
    section: "stories",
    title: "Prophet Yunus and the whale",
    emoji: "🐋",
    steps: [
      { emoji: "⛵", text: "Prophet Yunus, peace be upon him, went on a boat." },
      { emoji: "🐋", text: "He fell in the sea and a big whale swallowed him." },
      { emoji: "🌑", text: "It was dark inside the whale." },
      { emoji: "🤲", text: "Yunus made dua to Allah.", arabic: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", translit: "La ilaha illa anta, subhanaka inni kuntu minaz-zalimin" },
      { emoji: "🏖️", text: "Allah heard him. The whale put him safely on the beach." },
    ],
  },
  {
    id: "story-muhammad",
    section: "stories",
    title: "Prophet Muhammad ﷺ",
    emoji: "🌟",
    steps: [
      { emoji: "🏜️", text: "Prophet Muhammad, peace be upon him, was born in Makkah." },
      { emoji: "🤝", text: "He always told the truth. People called him Al-Amin, the honest one." },
      { emoji: "😊", text: "He smiled a lot and was kind to children and animals." },
      { emoji: "📖", text: "Allah sent him the Quran to teach us." },
      { emoji: "💛", text: "I can be kind and honest like him." },
    ],
  },

  // SEERAH
  {
    id: "seerah-birth",
    section: "seerah",
    title: "A special baby in Makkah",
    emoji: "👶",
    steps: [
      { emoji: "🏜️", text: "Long ago, a baby was born in the city of Makkah." },
      { emoji: "🌟", text: "His name was Muhammad, peace be upon him." },
      { emoji: "💔", text: "His father Abdullah died before he was born." },
      { emoji: "🐑", text: "He lived in the desert with a kind lady named Halimah. He helped look after sheep." },
      { emoji: "👴", text: "His grandfather, and then his uncle Abu Talib, took care of him." },
    ],
  },
  {
    id: "seerah-amin",
    section: "seerah",
    title: "The honest one",
    emoji: "🤝",
    steps: [
      { emoji: "🗣️", text: "Muhammad, peace be upon him, never told lies." },
      { emoji: "💎", text: "People gave him their special things to keep safe." },
      { emoji: "🏷️", text: "They called him Al-Amin. It means the trustworthy one." },
      { emoji: "🐪", text: "He worked as a trader for a kind lady named Khadijah." },
      { emoji: "💍", text: "Later they got married. She was the first person to believe in him." },
    ],
  },
  {
    id: "seerah-hira",
    section: "seerah",
    title: "The cave of Hira",
    emoji: "⛰️",
    steps: [
      { emoji: "⛰️", text: "He liked to sit quietly in a cave on a mountain. It was called Hira." },
      { emoji: "✨", text: "One night the angel Jibreel came to him." },
      { emoji: "📖", text: "Jibreel said: Read! Iqra!", arabic: "اقْرَأْ", translit: "Iqra" },
      { emoji: "😟", text: "He was scared and went home to Khadijah." },
      { emoji: "🤗", text: "Khadijah hugged him and said: Allah will take care of you." },
      { emoji: "🌙", text: "This was the first part of the Quran. He was now a prophet." },
    ],
  },
  {
    id: "seerah-hijrah",
    section: "seerah",
    title: "The journey to Madinah",
    emoji: "🐪",
    steps: [
      { emoji: "😠", text: "Some people in Makkah were mean to the Muslims." },
      { emoji: "🐪", text: "Allah told the Prophet to move to the city of Madinah." },
      { emoji: "🕳️", text: "He hid in a cave called Thawr with his friend Abu Bakr." },
      { emoji: "🕸️", text: "A spider made a web and a bird made a nest at the door. The bad people walked away!" },
      { emoji: "🎉", text: "The people of Madinah were so happy. They sang to welcome him." },
    ],
  },
  {
    id: "seerah-masjid",
    section: "seerah",
    title: "Building the masjid",
    emoji: "🕌",
    steps: [
      { emoji: "🐪", text: "In Madinah, his camel sat down at one spot." },
      { emoji: "🧱", text: "Everyone worked together to build a masjid there." },
      { emoji: "💪", text: "The Prophet carried bricks too. He helped like everyone else." },
      { emoji: "🤝", text: "The people of Madinah shared their homes and food with the Muslims from Makkah." },
      { emoji: "💛", text: "Sharing and helping each other makes Allah happy." },
    ],
  },
  {
    id: "seerah-makkah",
    section: "seerah",
    title: "Going home to Makkah",
    emoji: "🕋",
    steps: [
      { emoji: "🚶", text: "Years later, the Prophet and the Muslims went back to Makkah." },
      { emoji: "😮", text: "The people who were mean to him were scared." },
      { emoji: "🕊️", text: "He said: Go, you are free. He forgave them." },
      { emoji: "🕋", text: "The Kaaba was cleaned so people could worship only Allah." },
      { emoji: "💛", text: "I can forgive people too, like the Prophet did." },
    ],
  },
  {
    id: "seerah-kindness",
    section: "seerah",
    title: "His kindness",
    emoji: "😊",
    steps: [
      { emoji: "😊", text: "The Prophet smiled at people a lot. Smiling is a charity." },
      { emoji: "🧒", text: "He played with children and said salam to them." },
      { emoji: "🐈", text: "He was gentle with animals, like cats and camels." },
      { emoji: "🧹", text: "He helped at home and fixed his own clothes." },
      { emoji: "🌟", text: "I can be kind like the Prophet, peace be upon him." },
    ],
  },

  // MANNERS
  {
    id: "manners-salam",
    section: "manners",
    title: "Saying salam",
    emoji: "👋",
    steps: [
      { emoji: "👀", text: "I see my friend." },
      { emoji: "👋", text: "I say Assalamu alaykum.", arabic: "السَّلَامُ عَلَيْكُمْ", translit: "Assalamu 'alaykum" },
      { emoji: "😊", text: "My friend says Wa alaykum assalam.", arabic: "وَعَلَيْكُمُ السَّلَامُ", translit: "Wa 'alaykum assalam" },
      { emoji: "💛", text: "Salam means peace. I wish my friend peace." },
    ],
  },
  {
    id: "manners-sharing",
    section: "manners",
    title: "Sharing",
    emoji: "🤝",
    steps: [
      { emoji: "🧸", text: "I am playing with my toy." },
      { emoji: "🙋", text: "My friend wants a turn." },
      { emoji: "⏳", text: "I can say: You can have it after me." },
      { emoji: "🤝", text: "I give my friend a turn. Sharing makes Allah happy." },
    ],
  },
  {
    id: "manners-thanks",
    section: "manners",
    title: "Saying thank you",
    emoji: "🎁",
    steps: [
      { emoji: "🎁", text: "Someone helps me or gives me something." },
      { emoji: "🗣️", text: "I say JazakAllahu khayran. It means: May Allah reward you with good.", arabic: "جَزَاكَ اللَّهُ خَيْرًا", translit: "JazakAllahu khayran" },
      { emoji: "😊", text: "Saying thank you is kind." },
    ],
  },
  {
    id: "manners-parents",
    section: "manners",
    title: "Being kind to parents",
    emoji: "👨‍👩‍👧",
    steps: [
      { emoji: "👂", text: "I listen when my mom or dad talks to me." },
      { emoji: "🧺", text: "I help them at home." },
      { emoji: "🗣️", text: "I use a gentle voice." },
      { emoji: "💛", text: "Allah loves when I am kind to my parents." },
    ],
  },
];

export const LESSONS: Lesson[] = [...BASE_LESSONS, ...MORE_LESSONS];

export function lessonsFor(section: string) {
  return LESSONS.filter((l) => l.section === section);
}
export function findLesson(id: string) {
  return LESSONS.find((l) => l.id === id) ?? TASKS.find((t) => t.id === id);
}
export function findSection(id: string) {
  return SECTIONS.find((s) => s.id === id);
}
