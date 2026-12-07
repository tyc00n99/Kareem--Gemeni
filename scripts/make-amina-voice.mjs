#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  AUDIO_DIR,
  MANIFEST_PATH,
  collectAllSpokenStrings,
  loadDotEnv,
} from "./amina-shared.mjs";

const VOICE_ID = "dNVDCliI1OEdOCP2qahe";
const MODEL_ID = "eleven_v3";
const OUTPUT_FORMAT = "mp3_44100_128";
const CONCURRENCY = 5;
const DELAY_MS = 80;
const MAX_RETRIES = 5;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthesizeClip(apiKey, text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=${OUTPUT_FORMAT}`;
  const body = JSON.stringify({
    text: `[warmly] ${text}`,
    model_id: MODEL_ID,
  });

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body,
      });
    } catch (netErr) {
      if (attempt < MAX_RETRIES) {
        const wait = 1500 * Math.pow(2, attempt);
        console.warn(`  [retry ${attempt + 1}/${MAX_RETRIES}] Network error, waiting ${wait}ms...`);
        await sleep(wait);
        continue;
      }
      throw netErr;
    }

    if (res.ok) {
      return Buffer.from(await res.arrayBuffer());
    }

    if ((res.status === 429 || res.status >= 500) && attempt < MAX_RETRIES) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const wait =
        Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 1500 * Math.pow(2, attempt);
      console.warn(`  [retry ${attempt + 1}/${MAX_RETRIES}] HTTP ${res.status}, waiting ${wait}ms...`);
      await sleep(wait);
      continue;
    }

    const detail = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${detail.slice(0, 240)}`);
  }
}

async function main() {
  loadDotEnv();
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.error("Error: ELEVENLABS_API_KEY is not set in .env or environment.");
    process.exit(1);
  }

  const limitArg = process.argv.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const allItems = await collectAllSpokenStrings();
  const items = Number.isFinite(limit) ? allItems.slice(0, limit) : allItems;

  let manifest = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    } catch {
      manifest = {};
    }
  }

  const writeManifests = () => {
    const json = JSON.stringify(manifest, null, 2);
    fs.writeFileSync(MANIFEST_PATH, json);
    fs.writeFileSync(path.join(path.dirname(MANIFEST_PATH), "../../../src/lib/amina-manifest.json"), json);
  };
  let made = 0;
  let skipped = 0;
  let failed = 0;
  let stopEarly = false;
  const failures = [];

  const toGenerate = [];
  for (const item of items) {
    const fileName = `${item.hash}.mp3`;
    const filePath = path.join(AUDIO_DIR, fileName);
    const publicPath = `/audio/amina/${fileName}`;
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 100) {
      manifest[item.hash] = publicPath;
      skipped++;
    } else {
      toGenerate.push({ item, filePath, publicPath });
    }
  }

  console.log(
    `Amina voice generator: ${items.length} total, ${skipped} already exist, ${toGenerate.length} to generate.`
  );

  let cursor = 0;
  async function worker() {
    while (!stopEarly) {
      const idx = cursor++;
      if (idx >= toGenerate.length) break;
      const { item, filePath, publicPath } = toGenerate[idx];
      try {
        const audioBuf = await synthesizeClip(apiKey, item.text);
        fs.writeFileSync(filePath, audioBuf);
        manifest[item.hash] = publicPath;
        made++;
        if (made % 25 === 0) {
          writeManifests();
          console.log(
            `  Progress: ${skipped + made + failed}/${items.length} (made: ${made}, skipped: ${skipped}, failed: ${failed})`
          );
        }
        await sleep(DELAY_MS);
      } catch (err) {
        failed++;
        failures.push({ hash: item.hash, text: item.text, error: err.message });
        console.error(`  [FAIL] (${item.hash}) "${item.text.slice(0, 60)}": ${err.message}`);
        if (/401|402|quota_exceeded|insufficient/i.test(err.message)) {
          console.error("Stopping early due to auth/quota error.");
          stopEarly = true;
          break;
        }
        await sleep(500);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(1, toGenerate.length)) }, () => worker()));

  writeManifests();
  console.log(`\nDone! Made: ${made}, Skipped: ${skipped}, Failed: ${failed} (Total: ${items.length})`);
  if (failures.length > 0) {
    console.log("First 10 failures:", failures.slice(0, 10));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
