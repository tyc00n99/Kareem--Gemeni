import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const VIDEO_DIR = path.join(ROOT, "public", "videos", "wudu");
const IMAGE_DIR = path.join(ROOT, "public", "images", "wudu");
const PADDED_DIR = "/tmp/wudu-padded";
const GEMINI_BIN =
  process.env.GEMINI_API_BIN || "/Users/ilyassultan/.local/bin/gemini-api";
const CONCURRENCY = 3;

function loadDotEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const BASE_INSTRUCTION =
  "Use this image as both the starting frame and the final frame. Keep the exact same soft watercolor storybook character design, clothing, facial features, proportions, and clean bright background. Keep the entire child's head, cap or hijab, arms, hands, and feet completely inside the frame with generous white margin on all sides; never zoom in or crop. Smooth, gentle, calm 2D watercolor animation with clear hand, arm, and water movement. No text, no letters, no watermarks, silent.";

const WUDU_VIDEOS = [
  {
    slug: "01-niyyah-bismillah",
    image: fs.existsSync(path.join(IMAGE_DIR, "01-niyyah-bismillah.jpg"))
      ? "01-niyyah-bismillah.jpg"
      : "12-wudu-finish.webp",
    motion:
      "The child blinks softly, breathes calmly, gently raises their hands slightly together in readiness for Bismillah, and a tiny sparkling light-blue water drop shimmers gently at the faucet tip, returning smoothly to the starting pose.",
  },
  {
    slug: "02-wash-hands",
    image: "02-wash-hands.webp",
    motion:
      "Clean light-blue water flows smoothly from the faucet while Kareem gently rubs his hands together back and forth, washing fingers, palms, and wrists with soft water splashes before returning smoothly to the starting pose.",
  },
  {
    slug: "03-rinse-mouth",
    image: "03-rinse-mouth.webp",
    motion:
      "Noor gently cups clean water in her right hand, brings it smoothly up toward her mouth to rinse, and lowers her hand softly as gentle water continues to flow from the tap, returning smoothly to the starting pose.",
  },
  {
    slug: "04-rinse-nose",
    image: "04-rinse-nose.webp",
    motion:
      "Kareem gently cups a little water in his hand, lifts it softly toward his nose to sniff and rinse cleanly, and lowers his hand smoothly with subtle flowing water in the sink, returning smoothly to the starting pose.",
  },
  {
    slug: "05-wash-face",
    image: "05-wash-face.jpg",
    motion:
      "Noor gently cups water in both hands and washes smoothly over her face from forehead to chin, with soft water droplets glistening as she lowers her hands back to the starting pose.",
  },
  {
    slug: "06-wash-right-arm",
    image: "06-wash-right-arm.webp",
    motion:
      "Water pours softly over Kareem's right hand and forearm while his left hand smoothly glides along his right arm up to the elbow to wash it cleanly, returning smoothly to the starting pose.",
  },
  {
    slug: "07-wash-left-arm",
    image: "07-wash-left-arm.webp",
    motion:
      "Water pours softly over Noor's left hand and forearm while her right hand smoothly glides along her left arm up to the elbow to wash it cleanly, returning smoothly to the starting pose.",
  },
  {
    slug: "08-wipe-head",
    image: "08-wipe-head.webp",
    motion:
      "Kareem gently places his wet hands near the front of his head and glides them softly back over his hair in a calm wiping motion before returning smoothly to the starting pose.",
  },
  {
    slug: "09-wipe-ears",
    image: "09-wipe-ears.webp",
    motion:
      "Kareem gently lifts his wet fingertips to wipe smoothly along and behind both ears in a soft circular motion, blinking calmly and smiling before returning smoothly to the starting pose.",
  },
  {
    slug: "10-wash-right-foot",
    image: "10-wash-right-foot.webp",
    motion:
      "Clear water flows softly over Kareem's right foot and ankle while his hands gently wash the top, toes, and ankle cleanly, returning smoothly to the starting pose.",
  },
  {
    slug: "11-wash-left-foot",
    image: "11-wash-left-foot.webp",
    motion:
      "Clear water flows softly over the child's left foot and ankle while their hands gently wash the top, toes, and ankle cleanly, returning smoothly to the starting pose.",
  },
  {
    slug: "12-wudu-finish",
    image: "12-wudu-finish.webp",
    motion:
      "Kareem and Noor stand peacefully side by side, blinking softly and smiling warmly with gentle calm breathing and tiny peaceful water sparkles floating around them, returning smoothly to the starting pose.",
  },
];

function preparePadded16x9(imagePath, slug) {
  fs.mkdirSync(PADDED_DIR, { recursive: true });
  const paddedPath = path.join(PADDED_DIR, `${slug}.jpg`);
  execFileSync(
    "/usr/bin/sips",
    ["-s", "format", "jpeg", "-Z", "720", imagePath, "--out", paddedPath],
    { stdio: "pipe" }
  );
  execFileSync(
    "/usr/bin/sips",
    ["--padToHeightWidth", "720", "1280", "--padColor", "FFFFFF", paddedPath],
    { stdio: "pipe" }
  );
  return paddedPath;
}

function runGeminiVideo(item) {
  const imagePath = path.join(IMAGE_DIR, item.image);
  const paddedPath = preparePadded16x9(imagePath, item.slug);
  const outPath = path.join(VIDEO_DIR, `${item.slug}.mp4`);
  const prompt = `${item.motion} ${BASE_INSTRUCTION}`;
  const body = JSON.stringify({
    response_format: {
      type: "video",
      delivery: "uri",
      resolution: "720p",
      duration: "4s",
      aspect_ratio: "16:9",
    },
  });

  const args = [
    "video",
    prompt,
    "-m",
    "gemini-omni-1.2-flash",
    "-i",
    paddedPath,
    "-i",
    paddedPath,
    "--body",
    body,
    "--out",
    outPath,
  ];

  return new Promise((resolve, reject) => {
    const child = spawn(GEMINI_BIN, args, {
      cwd: ROOT,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0 && fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
        resolve({ slug: item.slug, size: fs.statSync(outPath).size });
      } else {
        reject(
          new Error(
            `[${item.slug}] failed (code ${code}): ${stderr.trim() || stdout.trim()}`
          )
        );
      }
    });
  });
}

async function main() {
  loadDotEnv();
  if (!process.env.GEMINI_API_KEY) {
    console.error("Missing GEMINI_API_KEY in environment or .env");
    process.exit(1);
  }
  fs.mkdirSync(VIDEO_DIR, { recursive: true });

  const args = process.argv.slice(2);
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const onlySlug = onlyArg ? onlyArg.slice("--only=".length) : null;
  const force = args.includes("--force");

  const queue = WUDU_VIDEOS.filter((item) => !onlySlug || item.slug === onlySlug);
  if (queue.length === 0) {
    console.error(`No matching step found for --only=${onlySlug}`);
    process.exit(1);
  }

  let index = 0;
  let completed = 0;
  let failed = 0;

  async function worker() {
    while (index < queue.length) {
      const current = queue[index++];
      const outPath = path.join(VIDEO_DIR, `${current.slug}.mp4`);
      if (!force && fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
        console.log(`SKIP ${current.slug} (already exists)`);
        completed++;
        continue;
      }
      console.log(`START ${current.slug} (from ${current.image})`);
      try {
        const res = await runGeminiVideo(current);
        console.log(`DONE  ${res.slug} (${Math.round(res.size / 1024)} KB)`);
        completed++;
      } catch (err) {
        console.error(`ERR   ${err.message}`);
        failed++;
      }
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () =>
    worker()
  );
  await Promise.all(workers);

  console.log(`Finished: ${completed} ok, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main();
