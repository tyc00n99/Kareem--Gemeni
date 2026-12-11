#!/usr/bin/env python3
"""Generate matching watercolor storybook keyframes and seamless 4s 720p looping videos
for all non-Wudu sections of Kareem Learning Explorer.

Uses /usr/bin/python3, /usr/bin/sips, and /Users/ilyassultan/.local/bin/gemini-api
with GEMINI_API_KEY loaded from .env (or environment).
"""

import argparse
import concurrent.futures
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEMINI_BIN = os.environ.get("GEMINI_API_BIN", "/Users/ilyassultan/.local/bin/gemini-api")
SIPS_BIN = "/usr/bin/sips"

WHITE_STYLE_SUFFIX = (
    "Soft pastel watercolor storybook children's book illustration matching the exact same "
    "character style, modest clothing, gentle round face, warm minimal expression, and textured paper feel "
    "as the reference images. Full character cleanly inside the frame with generous pure white (#FFFFFF) "
    "margin on all four sides, no cropping, no text, no letters, no words, no numbers, no watermark."
)

VIDEO_BASE_WHITE_PAD = (
    "Use this image as both the starting frame and the final frame. Keep the exact same soft watercolor "
    "storybook character design, clothing, facial features, proportions, and clean pure white background. "
    "Keep the entire child completely inside the frame with generous white margin on all sides; never zoom in "
    "or crop. Smooth, gentle, calm 2D watercolor animation with clear posture and hand movement. No text, no "
    "letters, no watermarks, silent."
)

VIDEO_BASE_SCENIC = (
    "Use this image as both the starting frame and the final frame. Fill the entire 16:9 frame edge-to-edge "
    "with the same soft pastel watercolor storybook illustration, no borders, no white bars, no people added. "
    "Very calm, gentle, slow ambient storybook motion that returns smoothly to the starting frame. No text, "
    "no letters, no watermarks, silent."
)

KEYFRAMES = [
    {
        "slug": "prayer/01-takbir",
        "out": "public/images/prayer/01-takbir.jpg",
        "refs": ["src/assets/prayer.jpg", "src/assets/dua.jpg"],
        "prompt": (
            "Full body of Kareem (young Muslim boy in soft sky-blue modest tunic and light-blue white-zigzag kufi cap) "
            "standing calmly barefoot on a soft light-blue pastel prayer mat facing slightly three-quarter view toward "
            "the viewer, gently raising both open palms up beside his ears and shoulders for Takbir with a peaceful smile. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "prayer/02-qiyam",
        "out": "public/images/prayer/02-qiyam.jpg",
        "refs": ["public/images/prayer/05-tashahhud.webp", "src/assets/prayer.jpg"],
        "prompt": (
            "Full body of Noor (young Muslim girl in soft peach pastel hijab and long modest peach dress) "
            "standing calmly barefoot on a soft light-blue prayer mat facing slightly three-quarter view, "
            "right hand folded gently over her left hand resting peacefully on her chest for Qiyam, calm gentle "
            "expression looking softly downward toward the prayer mat. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "prayer/03-ruku",
        "out": "public/images/prayer/03-ruku.jpg",
        "refs": ["src/assets/prayer.jpg"],
        "prompt": (
            "Full side three-quarter view of Kareem (sky-blue tunic, light-blue white-zigzag kufi cap) standing "
            "barefoot on a soft light-blue prayer mat bowing gently forward from the waist in Ruku with a straight "
            "flat horizontal back and both hands resting calmly on his knees, knees straight, calm expression. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "prayer/04-sujood",
        "out": "public/images/prayer/04-sujood.jpg",
        "refs": ["src/assets/prayer.jpg"],
        "prompt": (
            "Full side three-quarter view of Kareem (sky-blue modest tunic, light-blue white-zigzag kufi cap) in calm "
            "Sujood prostration on a soft light-blue prayer mat, knees and toes tucked neatly on the mat, forehead "
            "and nose resting gently on the mat between his two flat palms beside his head, elbows lifted slightly off the mat. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "prayer/05-rise-ruku",
        "out": "public/images/prayer/05-rise-ruku.jpg",
        "refs": ["src/assets/prayer.jpg"],
        "prompt": (
            "Full body of Kareem (sky-blue modest tunic, light-blue white-zigzag kufi cap) standing upright and tall "
            "barefoot on a soft light-blue prayer mat after rising from bowing, arms relaxed naturally at his sides, "
            "facing three-quarter view with a peaceful gentle smile. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "duas/02-waking-up",
        "out": "public/images/duas/02-waking-up.jpg",
        "refs": ["src/assets/dua.jpg"],
        "prompt": (
            "Kareem (brown hair, light-blue cotton pajama top and cozy sky-blue kufi) sitting up calmly in a neat "
            "pastel blue-and-cream bed bathed in soft warm morning sunlight, smiling softly and gently raising both "
            "cupped palms in front of him for his waking-up dua. Clean soft pure white outer vignette margin. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "duas/03-eating",
        "out": "public/images/duas/03-eating.jpg",
        "refs": ["src/assets/manners.jpg", "src/assets/dua.jpg"],
        "prompt": (
            "Kareem (light-blue tunic and kufi cap) sitting calmly at a small low warm wooden table with a ceramic "
            "bowl of fruit and sweet dates, smiling peacefully as he picks up one date politely with his right hand "
            "after saying Bismillah. Clean pure white outer background. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "duas/04-sleeping",
        "out": "public/images/duas/04-sleeping.jpg",
        "refs": ["src/assets/manners.jpg", "public/images/prayer/05-tashahhud.webp"],
        "prompt": (
            "Noor in modest pastel peach long-sleeve pajamas and soft peach sleep headscarf lying calmly on her right "
            "side under a cozy pastel sky-blue quilted blanket, right hand tucked gently under her cheek, peaceful "
            "tiny smile with eyes softly closed, and a small gentle pastel crescent moon glowing softly nearby. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "duas/05-home-salam",
        "out": "public/images/duas/05-home-salam.jpg",
        "refs": ["src/assets/dua.jpg"],
        "prompt": (
            "Kareem (sky-blue tunic and kufi cap) stepping peacefully through a cozy pastel arched doorway into a warm "
            "home hallway, smiling warmly and gently raising his right hand in a calm welcoming Salam wave. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "duas/06-travel-car",
        "out": "public/images/duas/06-travel-car.jpg",
        "refs": ["src/assets/dua.jpg"],
        "prompt": (
            "Kareem (sky-blue tunic and kufi cap) sitting safely inside a cozy pastel car interior wearing a soft snug "
            "seatbelt across his chest, soft blue sky clouds visible through the side window, gently cupping both hands "
            "in front of him for the travel dua with a calm smile. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "quran/02-reading-quran",
        "out": "public/images/quran/02-reading-quran.jpg",
        "refs": ["src/assets/quran.jpg", "public/images/prayer/05-tashahhud.webp"],
        "prompt": (
            "Noor (soft peach hijab and modest dress) seated peacefully cross-legged on a soft light-blue cushion in "
            "front of an open Quran resting on a carved warm wooden rehal stand; the pages show only clean delicate "
            "pastel geometric gold-and-blue illumination borders and soft cream paper with NO readable letters or text; "
            "Noor gently points her right fingertip near the right page to read from right to left with calm focus. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "quran/03-arabic-letters",
        "out": "public/images/quran/03-arabic-letters.jpg",
        "refs": ["src/assets/quran.jpg", "src/assets/dua.jpg"],
        "prompt": (
            "Kareem (sky-blue tunic and kufi cap) seated calmly on a soft cushion beside an open book on a warm wooden "
            "rehal stand decorated with pastel sky-blue geometric borders and blank cream pages with zero text or "
            "letters; he looks warmly at the page while lifting his right hand slightly to practice. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "manners/01-salam",
        "out": "public/images/manners/01-salam.jpg",
        "refs": ["src/assets/manners.jpg"],
        "prompt": (
            "Full upper-body portrait of Kareem (sky-blue tunic and kufi) and Noor (soft peach hijab and modest dress) "
            "standing peacefully facing each other with warm gentle smiles, each raising their right hand in a calm "
            "friendly Salam greeting wave, generous white margins around both children. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "manners/03-thanks",
        "out": "public/images/manners/03-thanks.jpg",
        "refs": ["src/assets/manners.jpg"],
        "prompt": (
            "Noor (peach hijab and modest dress) gently handing a small pastel sky-blue gift box tied with a soft "
            "cream ribbon to Kareem (sky-blue tunic and kufi), who accepts it politely with both hands and a warm "
            "grateful smile. Generous pure white margins. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "manners/04-parents",
        "out": "public/images/manners/04-parents.jpg",
        "refs": ["src/assets/dua.jpg"],
        "prompt": (
            "Kareem (sky-blue tunic and kufi cap) cheerfully helping at home by neatly placing a soft pastel cushion "
            "onto a tidy cozy sofa cushion stack in a calm bright pastel corner with clean white outer vignette margin. "
            + WHITE_STYLE_SUFFIX
        ),
    },
    {
        "slug": "manners/05-kind-animals",
        "out": "public/images/manners/05-kind-animals.jpg",
        "refs": ["public/images/prayer/05-tashahhud.webp", "src/assets/manners.jpg"],
        "prompt": (
            "Noor (peach hijab and modest dress) kneeling gently beside a tiny peaceful cream-and-peach watercolor "
            "kitten, softly offering a small pastel blue bowl of clean water with a kind gentle smile. "
            + WHITE_STYLE_SUFFIX
        ),
    },
]

VIDEOS = [
    # Prayer (10)
    {
        "slug": "prayer/01-stand-qibla",
        "src": "src/assets/prayer.jpg",
        "out": "public/videos/prayer/01-stand-qibla.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Kareem stands calmly on his prayer mat facing the arched window, breathing gently and blinking softly "
            "while warm sunlight shimmers and soft pastel clouds drift very slowly outside, returning smoothly to "
            "the starting frame."
        ),
    },
    {
        "slug": "prayer/02-takbir",
        "src": "public/images/prayer/01-takbir.jpg",
        "out": "public/videos/prayer/02-takbir.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem stands calmly on his prayer mat, smoothly lowers his open hands slightly and raises both hands "
            "gracefully up beside his ears for Takbir (Allahu Akbar), pauses gently, and returns smoothly to the "
            "starting pose."
        ),
    },
    {
        "slug": "prayer/03-qiyam",
        "src": "public/images/prayer/02-qiyam.jpg",
        "out": "public/videos/prayer/03-qiyam.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor stands calmly on her prayer mat, gently folds her right hand softly over her left hand on her chest "
            "with calm breathing and soft blinking while quietly reciting, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "prayer/04-ruku",
        "src": "public/images/prayer/03-ruku.jpg",
        "out": "public/videos/prayer/04-ruku.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem smoothly lowers his upper body from a gentle half-bow into a calm flat-back ruku with both hands "
            "resting calmly on his knees, holds peacefully for a beat, and lifts gently back toward the starting pose."
        ),
    },
    {
        "slug": "prayer/05-rise-ruku",
        "src": "public/images/prayer/05-rise-ruku.jpg",
        "out": "public/videos/prayer/05-rise-ruku.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem rises smoothly from a slight gentle bow up into a tall calm standing posture on his prayer mat with "
            "arms relaxed gracefully at his sides, breathing calmly and returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "prayer/06-sujood",
        "src": "public/images/prayer/04-sujood.jpg",
        "out": "public/videos/prayer/06-sujood.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem lowers his forehead gently down onto his prayer mat in peaceful sujood with palms flat and elbows "
            "slightly lifted, rests calmly with gentle breathing, and lifts very slightly back toward the starting pose."
        ),
    },
    {
        "slug": "prayer/07-sit-tashahhud",
        "src": "public/images/prayer/05-tashahhud.webp",
        "out": "public/videos/prayer/07-sit-tashahhud.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor sits peacefully on her prayer mat with hands resting calmly on her knees, gently raises her right "
            "index finger softly upward during tashahhud, blinks warmly, and lowers her finger smoothly back to the starting pose."
        ),
    },
    {
        "slug": "prayer/08-salam-right",
        "src": "public/images/prayer/06-salam-right.webp",
        "out": "public/videos/prayer/08-salam-right.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem sits peacefully on his prayer mat, smoothly turns his head gently toward his right shoulder with "
            "a calm expression for Salam, pauses softly, and returns smoothly to the starting pose."
        ),
    },
    {
        "slug": "prayer/09-salam-left",
        "src": "public/images/prayer/07-salam-left.webp",
        "out": "public/videos/prayer/09-salam-left.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem sits peacefully on his prayer mat, smoothly turns his head gently toward his left shoulder with "
            "a calm expression for Salam, pauses softly, and returns smoothly to the starting pose."
        ),
    },
    {
        "slug": "prayer/10-prayer-finish",
        "src": "src/assets/hero.jpg",
        "out": "public/videos/prayer/10-prayer-finish.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Kareem and Noor sit peacefully side by side on their prayer mat under the soft glowing crescent moon and "
            "stars, blinking softly and breathing calmly as tiny pastel stars shimmer gently, returning smoothly to the start frame."
        ),
    },
    # Duas (6)
    {
        "slug": "duas/01-make-dua",
        "src": "src/assets/dua.jpg",
        "out": "public/videos/duas/01-make-dua.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem gently raises both cupped palms slightly higher in a calm dua posture, blinking softly with a warm "
            "smile while the pastel stars gently shimmer around him, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "duas/02-waking-up",
        "src": "public/images/duas/02-waking-up.jpg",
        "out": "public/videos/duas/02-waking-up.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem sits up calmly in bed, gently raises his cupped palms for his morning waking-up dua while soft "
            "golden morning sunlight shimmers gently, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "duas/03-eating",
        "src": "public/images/duas/03-eating.jpg",
        "out": "public/videos/duas/03-eating.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem pauses calmly with a gentle smile, then brings a date politely toward himself with his right hand "
            "in a smooth unhurried motion before returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "duas/04-sleeping",
        "src": "public/images/duas/04-sleeping.jpg",
        "out": "public/videos/duas/04-sleeping.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor rests peacefully on her right side with her hand under her cheek, breathing slowly and calmly while "
            "the tiny crescent moon glows softly beside her, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "duas/05-home-salam",
        "src": "public/images/duas/05-home-salam.jpg",
        "out": "public/videos/duas/05-home-salam.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem steps calmly through the home doorway and waves his right hand warmly back and forth to say "
            "Assalamu alaykum before returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "duas/06-travel-car",
        "src": "public/images/duas/06-travel-car.jpg",
        "out": "public/videos/duas/06-travel-car.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem sits calmly buckled in his car seat, gently lifting both cupped palms to say the travel dua while "
            "soft pastel clouds drift gently past the window, returning smoothly to the starting pose."
        ),
    },
    # Quran (3)
    {
        "slug": "quran/01-open-quran",
        "src": "src/assets/quran.jpg",
        "out": "public/videos/quran/01-open-quran.mp4",
        "mode": "white-pad",
        "motion": (
            "The open Quran on the carved wooden stand glows with a very gentle warm golden shimmer, the blue lantern "
            "light softly breathes, pastel sparkles float slowly, and leafy branches sway gently, returning smoothly to start."
        ),
    },
    {
        "slug": "quran/02-reading-quran",
        "src": "public/images/quran/02-reading-quran.jpg",
        "out": "public/videos/quran/02-reading-quran.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor sits calmly facing the open book on the wooden stand, gently gliding her right fingertip smoothly "
            "from right to left across the page while blinking softly with peaceful focus, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "quran/03-arabic-letters",
        "src": "public/images/quran/03-arabic-letters.jpg",
        "out": "public/videos/quran/03-arabic-letters.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem sits peacefully beside the wooden stand, gently nodding and tracing his right hand smoothly from "
            "right to left in the air as he practices Arabic letters calmly, returning smoothly to the starting pose."
        ),
    },
    # Manners (5)
    {
        "slug": "manners/01-salam",
        "src": "public/images/manners/01-salam.jpg",
        "out": "public/videos/manners/01-salam.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem and Noor face each other warmly, gently waving their right hands back and forth with peaceful "
            "smiles to greet each other with Assalamu alaykum, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "manners/02-sharing",
        "src": "src/assets/manners.jpg",
        "out": "public/videos/manners/02-sharing.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem gently extends the plate of dates a little toward Noor while Noor gracefully lifts a date with "
            "her right hand and both children blink and smile warmly, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "manners/03-thanks",
        "src": "public/images/manners/03-thanks.jpg",
        "out": "public/videos/manners/03-thanks.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor gently offers the small wrapped gift forward while Kareem accepts it politely with both hands and "
            "gives a warm grateful nod and smile, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "manners/04-parents",
        "src": "public/images/manners/04-parents.jpg",
        "out": "public/videos/manners/04-parents.mp4",
        "mode": "white-pad",
        "motion": (
            "Kareem gently lifts and places a soft pastel cushion neatly into position with calm helpful hands and a "
            "warm smile, returning smoothly to the starting pose."
        ),
    },
    {
        "slug": "manners/05-kind-animals",
        "src": "public/images/manners/05-kind-animals.jpg",
        "out": "public/videos/manners/05-kind-animals.mp4",
        "mode": "white-pad",
        "motion": (
            "Noor gently slides the little pastel water bowl closer and softly pets near the peaceful kitten as the "
            "kitten blinks contentedly and tilts its head calmly, returning smoothly to the starting pose."
        ),
    },
    # Why We Pray (2)
    {
        "slug": "why-pray/01-five-prayers",
        "src": "src/assets/why-pray.jpg",
        "out": "public/videos/why-pray/01-five-prayers.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Soft pastel clouds drift very slowly behind the blue-domed masjid, the morning noon afternoon suns and "
            "crescent moon glow softly, and warm light shimmers gently in the arched windows, returning smoothly to the start frame."
        ),
    },
    {
        "slug": "why-pray/02-creation",
        "src": "src/assets/story/adam-garden.jpg",
        "out": "public/videos/why-pray/02-creation.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "A gentle calm breeze sways the green garden leaves and flowers softly, clear water ripples smoothly in the "
            "stream, and warm golden sunlight shimmers peacefully in the sky, returning smoothly to the starting frame."
        ),
    },
    # Stories & Seerah (6 scenic/object-only ambient loops - ZERO human/prophet/angel figures)
    {
        "slug": "stories/01-nuh-ark",
        "src": "src/assets/story/nuh-ark.jpg",
        "out": "public/videos/stories/01-nuh-ark.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "The wooden ark rocks very gently on calm rippling pastel water while soft clouds drift slowly across the "
            "sky and peaceful light glimmers on the waves, returning smoothly to the starting frame."
        ),
    },
    {
        "slug": "stories/02-musa-sea",
        "src": "src/assets/story/musa-sea.jpg",
        "out": "public/videos/stories/02-musa-sea.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "The parted sea water walls shimmer softly with gentle flowing water light and calm drifting mist above "
            "the peaceful dry pathway, returning smoothly to the starting frame."
        ),
    },
    {
        "slug": "stories/03-yunus-whale",
        "src": "src/assets/story/yunus-whale.jpg",
        "out": "public/videos/stories/03-yunus-whale.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Calm deep pastel ocean waves ripple gently beneath soft moonlight and softly twinkling stars, returning "
            "smoothly to the starting frame."
        ),
    },
    {
        "slug": "stories/04-makkah-peace",
        "src": "src/assets/story/makkah-peace.jpg",
        "out": "public/videos/stories/04-makkah-peace.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Soft pastel morning clouds drift gently above the peaceful courtyard and Kaaba while warm golden "
            "sunlight glows calmly across the stone arches, returning smoothly to the starting frame."
        ),
    },
    {
        "slug": "stories/05-hira-cave",
        "src": "src/assets/story/hira-cave.jpg",
        "out": "public/videos/stories/05-hira-cave.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Soft dawn light shimmers gently across the peaceful mountain horizon and quiet rocky cave entrance as "
            "pale clouds drift slowly overhead, returning smoothly to the starting frame."
        ),
    },
    {
        "slug": "stories/06-madinah-palms",
        "src": "src/assets/story/madinah-palms.jpg",
        "out": "public/videos/stories/06-madinah-palms.mp4",
        "mode": "scenic-16x9",
        "motion": (
            "Date palm fronds sway very gently in a calm warm breeze above the peaceful courtyard and distant masjid "
            "domes while warm light shimmers softly, returning smoothly to the starting frame."
        ),
    },
]


def load_dotenv():
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and not os.environ.get(k):
            os.environ[k] = v


def run_cmd(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)


def generate_keyframe(item, tmpdir: Path, force: bool):
    out_path = ROOT / item["out"]
    if not force and out_path.exists() and out_path.stat().st_size > 15000:
        return ("skip", item["slug"], out_path.stat().st_size)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    raw_tmp = tmpdir / f"{item['slug'].replace('/', '_')}_raw.jpg"

    cmd = [
        GEMINI_BIN,
        "image",
        item["prompt"],
        "-m",
        "gemini-nano-banana-2.1",
        "--aspect-ratio",
        "1:1",
    ]
    for ref in item["refs"]:
        ref_path = ROOT / ref
        if ref_path.exists():
            cmd.extend(["-i", str(ref_path)])
    cmd.extend([
        "--body",
        json.dumps({"response_format": {"mime_type": "image/jpeg"}}),
        "--out",
        str(raw_tmp),
    ])

    last_err = ""
    for attempt in range(2):
        res = run_cmd(cmd)
        if res.returncode == 0:
            # gemini-api prints path on stdout if extension differed
            candidate = Path(res.stdout.strip().splitlines()[-1]) if res.stdout.strip() else raw_tmp
            if not candidate.exists():
                candidate = raw_tmp
            if candidate.exists() and candidate.stat().st_size > 10000:
                sips_res = run_cmd([
                    SIPS_BIN, "-s", "format", "jpeg", "-s", "formatOptions", "84", "-Z", "800",
                    str(candidate), "--out", str(out_path)
                ])
                if sips_res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 10000:
                    return ("ok", item["slug"], out_path.stat().st_size)
                last_err = sips_res.stderr or sips_res.stdout
            else:
                last_err = "Generated image missing or too small"
        else:
            last_err = (res.stderr or res.stdout).strip()
        if attempt == 0:
            time.sleep(5)

    raise RuntimeError(f"Keyframe {item['slug']} failed: {last_err}")


def prepare_frame(src_rel: str, mode: str, slug: str, tmpdir: Path) -> Path:
    src_path = ROOT / src_rel
    if not src_path.exists():
        raise FileNotFoundError(f"Missing source frame {src_path}")
    prepared = tmpdir / f"{slug.replace('/', '_')}_prep.jpg"
    if mode == "white-pad":
        r1 = run_cmd([SIPS_BIN, "-s", "format", "jpeg", "-Z", "720", str(src_path), "--out", str(prepared)])
        if r1.returncode != 0:
            raise RuntimeError(f"sips scale failed for {slug}: {r1.stderr}")
        r2 = run_cmd([SIPS_BIN, "--padToHeightWidth", "720", "1280", "--padColor", "FFFFFF", str(prepared)])
        if r2.returncode != 0:
            raise RuntimeError(f"sips pad failed for {slug}: {r2.stderr}")
    elif mode == "scenic-16x9":
        # Resize width/height >= 1280x720 so center-crop cleanly fills 1280x720 edge-to-edge
        r1 = run_cmd([SIPS_BIN, "-s", "format", "jpeg", "--resampleWidth", "1280", str(src_path), "--out", str(prepared)])
        if r1.returncode != 0:
            raise RuntimeError(f"sips resize failed for {slug}: {r1.stderr}")
        # Ensure height >= 720
        info = run_cmd([SIPS_BIN, "-g", "pixelHeight", str(prepared)])
        h = 0
        for line in info.stdout.splitlines():
            if "pixelHeight:" in line:
                try:
                    h = int(line.split(":")[-1].strip())
                except ValueError:
                    h = 0
        if h < 720:
            run_cmd([SIPS_BIN, "--resampleHeight", "720", str(prepared)])
        r2 = run_cmd([SIPS_BIN, "--cropToHeightWidth", "720", "1280", str(prepared)])
        if r2.returncode != 0:
            raise RuntimeError(f"sips crop failed for {slug}: {r2.stderr}")
    else:
        raise ValueError(f"Unknown mode: {mode}")
    return prepared


def generate_video(item, tmpdir: Path, force: bool):
    out_path = ROOT / item["out"]
    if not force and out_path.exists() and out_path.stat().st_size > 10000:
        return ("skip", item["slug"], out_path.stat().st_size)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    prepared = prepare_frame(item["src"], item["mode"], item["slug"], tmpdir)
    base = VIDEO_BASE_WHITE_PAD if item["mode"] == "white-pad" else VIDEO_BASE_SCENIC
    prompt = f"{item['motion']} {base}"

    body = json.dumps({
        "response_format": {
            "type": "video",
            "delivery": "uri",
            "resolution": "720p",
            "duration": "4s",
            "aspect_ratio": "16:9",
        }
    })

    cmd = [
        GEMINI_BIN,
        "video",
        prompt,
        "-m",
        "gemini-omni-1.2-flash",
        "-i",
        str(prepared),
        "-i",
        str(prepared),
        "--body",
        body,
        "--out",
        str(out_path),
    ]

    last_err = ""
    for attempt in range(2):
        res = run_cmd(cmd)
        if res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 10000:
            return ("ok", item["slug"], out_path.stat().st_size)
        last_err = (res.stderr or res.stdout).strip()
        if attempt == 0:
            time.sleep(5)

    raise RuntimeError(f"Video {item['slug']} failed: {last_err}")


def main():
    load_dotenv()
    if not os.environ.get("GEMINI_API_KEY"):
        print("Missing GEMINI_API_KEY in .env or environment", file=sys.stderr)
        sys.exit(1)

    parser = argparse.ArgumentParser()
    parser.add_argument("--phase", choices=["images", "videos", "all"], default="all")
    parser.add_argument("--only", default=None, help="Filter by exact slug, e.g. prayer/01-takbir")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--concurrency", type=int, default=3)
    args = parser.parse_args()

    tmpdir = Path(tempfile.mkdtemp(prefix="section-media-"))
    try:
        failures = []

        if args.phase in ("images", "all"):
            img_queue = [k for k in KEYFRAMES if not args.only or k["slug"] == args.only]
            if img_queue:
                print(f"=== Generating {len(img_queue)} keyframes (concurrency={min(args.concurrency, len(img_queue))}) ===")
                with concurrent.futures.ThreadPoolExecutor(max_workers=min(args.concurrency, len(img_queue))) as ex:
                    futs = {ex.submit(generate_keyframe, item, tmpdir, args.force): item for item in img_queue}
                    for fut in concurrent.futures.as_completed(futs):
                        item = futs[fut]
                        try:
                            status, slug, size = fut.result()
                            print(f"[{status.upper()}] image {slug} ({size // 1024} KB)", flush=True)
                        except Exception as e:
                            print(f"[ERR] {e}", file=sys.stderr, flush=True)
                            failures.append(str(e))

        if failures and args.phase == "all":
            print("Aborting before video phase because some keyframes failed.", file=sys.stderr)
            sys.exit(1)

        if args.phase in ("videos", "all"):
            vid_queue = [v for v in VIDEOS if not args.only or v["slug"] == args.only]
            vid_workers = max(args.concurrency, 4) if args.concurrency == 4 else args.concurrency
            if vid_queue:
                print(f"=== Generating {len(vid_queue)} videos (concurrency={min(vid_workers, len(vid_queue))}) ===")
                with concurrent.futures.ThreadPoolExecutor(max_workers=min(vid_workers, len(vid_queue))) as ex:
                    futs = {ex.submit(generate_video, item, tmpdir, args.force): item for item in vid_queue}
                    for fut in concurrent.futures.as_completed(futs):
                        item = futs[fut]
                        try:
                            status, slug, size = fut.result()
                            print(f"[{status.upper()}] video {slug} ({size // 1024} KB)", flush=True)
                        except Exception as e:
                            print(f"[ERR] {e}", file=sys.stderr, flush=True)
                            failures.append(str(e))

        if failures:
            print(f"Completed with {len(failures)} error(s).", file=sys.stderr)
            sys.exit(1)
        print("All requested media generated cleanly!")
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    main()
