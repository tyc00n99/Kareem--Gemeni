#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  AUDIO_DIR,
  MANIFEST_PATH,
  collectAllSpokenStrings,
} from "./amina-shared.mjs";

async function main() {
  const items = await collectAllSpokenStrings();
  let manifest = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  }

  const missing = [];
  for (const item of items) {
    const publicPath = manifest[item.hash];
    const filePath = path.join(AUDIO_DIR, `${item.hash}.mp3`);
    if (!publicPath || !fs.existsSync(filePath) || fs.statSync(filePath).size <= 100) {
      missing.push(item);
    }
  }

  if (missing.length > 0) {
    console.error(`Missing ${missing.length} of ${items.length} Amina voice clips:`);
    for (const m of missing.slice(0, 40)) {
      console.error(`  - [${m.hash}] (${m.source}) "${m.text}"`);
    }
    if (missing.length > 40) {
      console.error(`  ... and ${missing.length - 40} more.`);
    }
    process.exit(1);
  }

  console.log(`OK: 0 missing! All ${items.length} Amina voice clips exist and are mapped in manifest.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
