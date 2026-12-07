import type { WuduActionKind } from "@/components/wudu/wudu-art";

const LINE = "#7c5e4b";
const SKIN = "#fddac0";
const SKIN_SHADE = "#f5be9a";
const HAIR = "#6f4e37";
const BLUSH = "#f7a8a3";

function SceneDefs() {
  return (
    <defs>
      <linearGradient id="wdSky" x1="0" y1="0" x2="0" y2="320" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#eef7ff" />
        <stop offset="70%" stopColor="#f9fcff" />
        <stop offset="100%" stopColor="#e3f1fc" />
      </linearGradient>
      <linearGradient id="wdTile" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#e8f4fe" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="wdBlueCloth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b9defa" />
        <stop offset="100%" stopColor="#94caef" />
      </linearGradient>
      <linearGradient id="wdPeachCloth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbd0be" />
        <stop offset="100%" stopColor="#f4b59d" />
      </linearGradient>
      <linearGradient id="wdSink" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d7ecfc" />
        <stop offset="100%" stopColor="#9ec8e8" />
      </linearGradient>
      <linearGradient id="wdWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9fdcff" />
        <stop offset="100%" stopColor="#52b4ec" />
      </linearGradient>
      <linearGradient id="wdWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ddb38b" />
        <stop offset="100%" stopColor="#be8f63" />
      </linearGradient>
    </defs>
  );
}

function KareemHead({
  cx,
  cy,
  kufiOn = true,
  eyesClosed = false,
  lookX = 2,
}: {
  cx: number;
  cy: number;
  kufiOn?: boolean;
  eyesClosed?: boolean;
  lookX?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Ears */}
      <circle cx="-42" cy="8" r="9.5" fill={SKIN} stroke={LINE} strokeWidth="2.4" />
      <path d="M-44 6 Q-41 10 -38 8" stroke={SKIN_SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="42" cy="8" r="9.5" fill={SKIN} stroke={LINE} strokeWidth="2.4" />
      <path d="M44 6 Q41 10 38 8" stroke={SKIN_SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Face */}
      <ellipse cx="0" cy="4" rx="41" ry="38" fill={SKIN} stroke={LINE} strokeWidth="2.6" />

      {/* Soft Brown Hair & Bangs */}
      <path
        d="M-41 0 C-42 -36 42 -36 41 0 C35 -12 24 -8 18 -14 C10 -7 -2 -14 -12 -8 C-24 -14 -34 -8 -41 0 Z"
        fill={HAIR}
        stroke={LINE}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {!kufiOn && (
        <path
          d="M-32 -22 Q-18 -38 0 -36 Q18 -38 32 -22 Q14 -28 0 -25 Q-14 -28 -32 -22 Z"
          fill={HAIR}
          stroke={LINE}
          strokeWidth="2.2"
        />
      )}

      {/* Light-blue Kufi with white zigzag */}
      {kufiOn && (
        <g>
          <path
            d="M-38 -14 C-36 -50 36 -50 38 -14 Z"
            fill="url(#wdBlueCloth)"
            stroke={LINE}
            strokeWidth="2.5"
          />
          <path
            d="M-36 -18 L-28 -23 L-20 -18 L-12 -23 L-4 -18 L4 -23 L12 -18 L20 -23 L28 -18 L36 -23"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="-24" cy="14" rx="8.5" ry="5" fill={BLUSH} opacity="0.65" />
      <ellipse cx="24" cy="14" rx="8.5" ry="5" fill={BLUSH} opacity="0.65" />

      {/* Eyebrows */}
      <path d="M-23 -7 Q-16 -11 -9 -7" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M9 -7 Q16 -11 23 -7" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Cute Blinking Eyes */}
      {eyesClosed ? (
        <g stroke={LINE} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M-22 3 Q-15 8 -8 3" />
          <path d="M8 3 Q15 8 22 3" />
        </g>
      ) : (
        <g className="wudu-eye-blink">
          <g transform={`translate(${lookX}, 0)`}>
            <circle cx="-15" cy="3" r="6" fill="#3a281e" />
            <circle cx="-17" cy="1" r="2.2" fill="#ffffff" />
            <circle cx="-13" cy="5" r="1.1" fill="#ffffff" />
            <circle cx="15" cy="3" r="6" fill="#3a281e" />
            <circle cx="13" cy="1" r="2.2" fill="#ffffff" />
            <circle cx="17" cy="5" r="1.1" fill="#ffffff" />
          </g>
        </g>
      )}

      {/* Tiny Nose & Sweet Smile */}
      <path d="M-1 10 Q1 12 3 10" stroke={SKIN_SHADE} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M-7 19 Q0 25 8 19" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </g>
  );
}

function NoorHead({
  cx,
  cy,
  eyesClosed = false,
  lookX = 2,
}: {
  cx: number;
  cy: number;
  eyesClosed?: boolean;
  lookX?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Outer Soft Pastel Peach Hijab */}
      <path
        d="M-47 22 C-52 -42 52 -42 47 22 C49 40 32 48 0 48 C-32 48 -49 40 -47 22 Z"
        fill="url(#wdPeachCloth)"
        stroke={LINE}
        strokeWidth="2.6"
      />
      {/* Hijab shoulder drape */}
      <path
        d="M-36 30 Q0 42 36 30"
        fill="none"
        stroke={LINE}
        strokeWidth="2"
        opacity="0.5"
        strokeLinecap="round"
      />

      {/* Face */}
      <ellipse cx="0" cy="4" rx="35" ry="33" fill={SKIN} stroke={LINE} strokeWidth="2.4" />

      {/* Peeking soft brown bangs */}
      <path
        d="M-28 -12 C-18 -27 18 -27 28 -12 C18 -16 8 -14 0 -19 C-8 -14 -18 -16 -28 -12 Z"
        fill={HAIR}
        stroke={LINE}
        strokeWidth="2"
      />

      {/* Rosy Cheeks */}
      <ellipse cx="-21" cy="13" rx="7.5" ry="4.5" fill={BLUSH} opacity="0.65" />
      <ellipse cx="21" cy="13" rx="7.5" ry="4.5" fill={BLUSH} opacity="0.65" />

      {/* Eyebrows */}
      <path d="M-20 -6 Q-14 -10 -8 -6" stroke={LINE} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M8 -6 Q14 -10 20 -6" stroke={LINE} strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Eyes */}
      {eyesClosed ? (
        <g stroke={LINE} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M-20 3 Q-14 8 -8 3" />
          <path d="M8 3 Q14 8 20 3" />
        </g>
      ) : (
        <g className="wudu-eye-blink">
          <g transform={`translate(${lookX}, 0)`}>
            <circle cx="-13" cy="3" r="5.5" fill="#3a281e" />
            <circle cx="-15" cy="1" r="2" fill="#ffffff" />
            <circle cx="-11" cy="5" r="1" fill="#ffffff" />
            <circle cx="13" cy="3" r="5.5" fill="#3a281e" />
            <circle cx="11" cy="1" r="2" fill="#ffffff" />
            <circle cx="15" cy="5" r="1" fill="#ffffff" />
          </g>
        </g>
      )}

      {/* Sweet Smile */}
      <path d="M-6 18 Q0 23 7 18" stroke={LINE} strokeWidth="2.3" strokeLinecap="round" fill="none" />
    </g>
  );
}

function FaucetAndBasin({
  flowing = true,
  streamBottomY = 252,
  splashAtY,
  kufiOnLedge = false,
  dripOnly = false,
}: {
  flowing?: boolean;
  streamBottomY?: number;
  splashAtY?: number;
  kufiOnLedge?: boolean;
  dripOnly?: boolean;
}) {
  const splashY = splashAtY ?? streamBottomY;
  return (
    <g>
      {/* Wall counter pillar on the right */}
      <rect x="348" y="138" width="54" height="172" rx="14" fill="#fff6eb" stroke={LINE} strokeWidth="2.6" />
      <rect x="344" y="132" width="62" height="16" rx="8" fill="#a8d3f2" stroke={LINE} strokeWidth="2.4" />

      {/* Kufi resting safely on ledge during head/ear wipe */}
      {kufiOnLedge && (
        <g transform="translate(322, 224)">
          <path d="M-20 0 C-18 -20 18 -20 20 0 Z" fill="url(#wdBlueCloth)" stroke={LINE} strokeWidth="2.2" />
          <path d="M-18 -3 L-12 -6 L-6 -3 L0 -6 L6 -3 L12 -6 L18 -3" stroke="#ffffff" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {/* Faucet */}
      <path
        d="M348 164 L310 164 C298 164 294 170 294 180 L294 185"
        fill="none"
        stroke="#8fc0e6"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M348 164 L310 164 C298 164 294 170 294 180 L294 185"
        fill="none"
        stroke={LINE}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Tap handle */}
      <line x1="316" y1="158" x2="316" y2="146" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <rect x="302" y="141" width="28" height="8" rx="4" fill="#9bc9eb" stroke={LINE} strokeWidth="2.2" />

      {/* Live Flowing Water Stream */}
      {flowing && (
        <g>
          <path
            d={`M288 186 L300 186 L303 ${streamBottomY} L285 ${streamBottomY} Z`}
            fill="url(#wdWater)"
            opacity="0.82"
            className="wudu-stream-wobble"
          />
          <line
            x1="291"
            y1="188"
            x2="290"
            y2={streamBottomY - 2}
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="wudu-stream-flow"
          />
          <line
            x1="297"
            y1="188"
            x2="298"
            y2={streamBottomY - 2}
            stroke="#dcf3ff"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="wudu-stream-flow"
          />
          {/* Splash droplets at contact point */}
          <g transform={`translate(294, ${splashY})`}>
            <path d="M-12 -2 Q-18 -11 -24 -6" stroke="#5bb9f0" strokeWidth="2.6" strokeLinecap="round" fill="none" className="wudu-splash" />
            <path d="M12 -2 Q18 -11 24 -6" stroke="#5bb9f0" strokeWidth="2.6" strokeLinecap="round" fill="none" className="wudu-splash-delay" />
            <circle cx="-15" cy="-8" r="3" fill="#7ecdf8" className="wudu-splash" />
            <circle cx="16" cy="-9" r="2.8" fill="#7ecdf8" className="wudu-splash-delay" />
            <circle cx="-7" cy="2" r="2.4" fill="#ffffff" className="wudu-bubble" />
            <circle cx="9" cy="4" r="2.2" fill="#ffffff" className="wudu-bubble-delay" />
          </g>
        </g>
      )}

      {/* Single gentle drip for Niyyah step */}
      {dripOnly && (
        <g>
          <path
            d="M294 188 C294 188 289 197 289 201 a5 5 0 0 0 10 0 c0-4-5-13-5-13z"
            fill="#66c0f4"
            stroke="#4aa3dc"
            strokeWidth="1.2"
            className="wudu-drop"
          />
          <ellipse cx="294" cy="248" rx="14" ry="4" fill="none" stroke="#66c0f4" strokeWidth="2" className="wudu-ripple" />
        </g>
      )}

      {/* Sink Basin */}
      <path
        d="M206 236 L354 236 L342 292 C340 302 332 308 320 308 L238 308 C226 308 218 302 216 292 Z"
        fill="url(#wdSink)"
        stroke={LINE}
        strokeWidth="2.6"
      />
      <rect x="200" y="226" width="160" height="16" rx="8" fill="#c2e2fa" stroke={LINE} strokeWidth="2.5" />
      <ellipse cx="280" cy="233" rx="58" ry="5" fill="#90c8ed" opacity="0.55" />
    </g>
  );
}

function SparkleStar({ cx, cy, size = 8, delay = false, color = "#ffd166" }: { cx: number; cy: number; size?: number; delay?: boolean; color?: string }) {
  const d = `M${cx} ${cy - size} L${cx + size * 0.28} ${cy - size * 0.28} L${cx + size} ${cy} L${cx + size * 0.28} ${cy + size * 0.28} L${cx} ${cy + size} L${cx - size * 0.28} ${cy + size * 0.28} L${cx - size} ${cy} L${cx - size * 0.28} ${cy - size * 0.28} Z`;
  return <path d={d} fill={color} className={delay ? "wudu-sparkle-delay" : "wudu-sparkle"} />;
}

function StandingTorso({
  cx,
  cy,
  clothGrad,
}: {
  cx: number;
  cy: number;
  clothGrad: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Cream trousers */}
      <rect x="-24" y="82" width="21" height="46" rx="8" fill="#f7eedf" stroke={LINE} strokeWidth="2.4" />
      <rect x="3" y="82" width="21" height="46" rx="8" fill="#f7eedf" stroke={LINE} strokeWidth="2.4" />
      {/* Tunic / Dress */}
      <path
        d="M-32 0 C-36 16 -42 64 -40 94 L40 94 C42 64 36 16 32 0 Z"
        fill={clothGrad}
        stroke={LINE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Neck collar detail */}
      <path d="M-12 0 Q0 8 12 0" fill="none" stroke={LINE} strokeWidth="2" />
    </g>
  );
}

/**
 * Rich, friendly 2D articulated storybook character animation for every Wudu step.
 * Water visibly pours and splashes while Kareem & Noor's hands, arms, eyes, and feet move.
 */
export function WuduAnimatedScene({ action }: { action: WuduActionKind }) {
  return (
    <svg
      viewBox="0 0 420 320"
      className="wudu-scene-svg size-full select-none"
      role="img"
      aria-hidden
    >
      <SceneDefs />
      {/* Calm icy-blue storybook background */}
      <rect width="420" height="320" rx="18" fill="url(#wdSky)" />
      {/* Subtle bathroom wall tile horizon */}
      <rect x="0" y="210" width="420" height="110" fill="url(#wdTile)" />
      <line x1="0" y1="210" x2="420" y2="210" stroke="#d5e7f6" strokeWidth="2" />

      {/* 1. NIYYAH / BISMILLAH */}
      {action === "niyyah" && (
        <g>
          <FaucetAndBasin flowing={false} dripOnly />
          <g className="wudu-body-breathe">
            <StandingTorso cx={142} cy={176} clothGrad="url(#wdBlueCloth)" />
            {/* Back arm */}
            <g className="wudu-niyyah-hands">
              <path d="M168 188 Q192 204 202 202" stroke={LINE} strokeWidth="16" strokeLinecap="round" fill="none" />
              <path d="M168 188 Q192 204 202 202" stroke="#b9defa" strokeWidth="11" strokeLinecap="round" fill="none" />
              <ellipse cx="206" cy="202" rx="12" ry="8" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
              {/* Front arm */}
              <path d="M126 190 Q158 210 194 205" stroke={LINE} strokeWidth="18" strokeLinecap="round" fill="none" />
              <path d="M126 190 Q158 210 194 205" stroke="#a3d2f4" strokeWidth="13" strokeLinecap="round" fill="none" />
              <ellipse cx="198" cy="204" rx="12" ry="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
            </g>
            <KareemHead cx={142} cy={130} />
          </g>
          <SparkleStar cx={88} cy={84} size={9} />
          <SparkleStar cx={216} cy={96} size={7} delay color="#79c7f2" />
        </g>
      )}

      {/* 2. WASH HANDS (3×) — pouring stream + hands actively rubbing in water */}
      {action === "hands" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={216} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={144} cy={176} clothGrad="url(#wdBlueCloth)" />
            <KareemHead cx={148} cy={130} />

            {/* Left arm & back hand rubbing */}
            <path d="M170 188 L228 214" stroke={LINE} strokeWidth="16" strokeLinecap="round" />
            <path d="M170 188 L228 214" stroke="#9acbf0" strokeWidth="11.5" strokeLinecap="round" />
            <g className="wudu-hand-rub-back">
              <path d="M228 214 L274 216" stroke={SKIN} strokeWidth="12" strokeLinecap="round" />
              <ellipse cx="284" cy="215" rx="15" ry="9" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
            </g>

            {/* Right arm & front hand actively rubbing */}
            <path d="M128 192 L226 218" stroke={LINE} strokeWidth="18" strokeLinecap="round" />
            <path d="M128 192 L226 218" stroke="#b5dcfa" strokeWidth="13.5" strokeLinecap="round" />
            <g className="wudu-hand-rub-front">
              <path d="M226 218 L272 218" stroke={SKIN} strokeWidth="12" strokeLinecap="round" />
              <ellipse cx="282" cy="218" rx="15" ry="9.5" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
              {/* Soap / water bubbles */}
              <circle cx="286" cy="204" r="4" fill="#ffffff" stroke="#7ecdf8" strokeWidth="1.5" className="wudu-bubble" />
              <circle cx="298" cy="207" r="3" fill="#ffffff" stroke="#7ecdf8" strokeWidth="1.5" className="wudu-bubble-delay" />
            </g>
          </g>
        </g>
      )}

      {/* 3. RINSE MOUTH — Noor scooping water up to mouth smoothly */}
      {action === "mouth" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={234} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={148} cy={176} clothGrad="url(#wdPeachCloth)" />
            {/* Left resting arm on sink edge */}
            <path d="M168 188 Q194 216 214 226" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
            <path d="M168 188 Q194 216 214 226" stroke="#f4b59d" strokeWidth="10.5" strokeLinecap="round" fill="none" />
            <ellipse cx="218" cy="226" rx="10" ry="7" fill={SKIN} stroke={LINE} strokeWidth="2.2" />

            <NoorHead cx={150} cy={130} />

            {/* Right arm animated scooping from stream up to mouth */}
            <g className="wudu-scoop-mouth">
              <path d="M132 190 Q176 208 206 182" stroke={LINE} strokeWidth="17" strokeLinecap="round" fill="none" />
              <path d="M132 190 Q176 208 206 182" stroke="#fbd0be" strokeWidth="12.5" strokeLinecap="round" fill="none" />
              {/* Cupped hand holding clear blue water */}
              <path d="M204 182 Q216 178 228 183 Q218 194 204 188 Z" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
              <ellipse cx="216" cy="182" rx="8" ry="3.2" fill="#77ccf8" />
            </g>
          </g>
          <SparkleStar cx={196} cy={128} size={6} color="#72c7f5" />
        </g>
      )}

      {/* 4. RINSE NOSE — Kareem scooping water up to nose */}
      {action === "nose" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={234} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={148} cy={176} clothGrad="url(#wdBlueCloth)" />
            <path d="M168 188 Q194 216 214 226" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
            <path d="M168 188 Q194 216 214 226" stroke="#9acbf0" strokeWidth="10.5" strokeLinecap="round" fill="none" />
            <ellipse cx="218" cy="226" rx="10" ry="7" fill={SKIN} stroke={LINE} strokeWidth="2.2" />

            <KareemHead cx={150} cy={130} />

            <g className="wudu-scoop-nose">
              <path d="M132 190 Q176 208 206 182" stroke={LINE} strokeWidth="17" strokeLinecap="round" fill="none" />
              <path d="M132 190 Q176 208 206 182" stroke="#b5dcfa" strokeWidth="12.5" strokeLinecap="round" fill="none" />
              <path d="M204 182 Q216 178 228 183 Q218 194 204 188 Z" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
              <ellipse cx="216" cy="182" rx="8" ry="3.2" fill="#77ccf8" />
            </g>
          </g>
          <SparkleStar cx={196} cy={118} size={6} color="#72c7f5" />
        </g>
      )}

      {/* 5. WASH FACE — Noor with peaceful closed eyes & both hands washing cheeks */}
      {action === "face" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={234} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={148} cy={176} clothGrad="url(#wdPeachCloth)" />
            <NoorHead cx={150} cy={128} eyesClosed />

            {/* Back (left) hand washing far side of face */}
            <g className="wudu-face-wash-r">
              <path d="M172 186 Q190 166 178 144" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M172 186 Q190 166 178 144" stroke="#f4b59d" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <ellipse cx="175" cy="138" rx="9" ry="12" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>

            {/* Front (right) hand washing cheek */}
            <g className="wudu-face-wash-l">
              <path d="M124 188 Q106 164 128 144" stroke={LINE} strokeWidth="17" strokeLinecap="round" fill="none" />
              <path d="M124 188 Q106 164 128 144" stroke="#fbd0be" strokeWidth="12.5" strokeLinecap="round" fill="none" />
              <ellipse cx="132" cy="138" rx="9.5" ry="12.5" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>

            {/* Refreshing water drops falling off face */}
            <circle cx="136" cy="154" r="3" fill="#63bdf2" className="wudu-drop" />
            <circle cx="164" cy="152" r="2.8" fill="#8ad2fa" className="wudu-drop-delay-1" />
          </g>
        </g>
      )}

      {/* 6. WASH RIGHT ARM — Kareem's right arm under stream, left hand gliding fingers -> elbow */}
      {action === "right-arm" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={212} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={136} cy={176} clothGrad="url(#wdBlueCloth)" />
            <KareemHead cx={138} cy={130} />

            {/* Outstretched Right Arm with rolled sleeve */}
            <path d="M150 190 L204 198" stroke={LINE} strokeWidth="22" strokeLinecap="round" />
            <path d="M150 190 L204 198" stroke="#b5dcfa" strokeWidth="17" strokeLinecap="round" />
            <ellipse cx="204" cy="198" rx="7" ry="11" fill="#d9eeff" stroke={LINE} strokeWidth="2.2" />
            <path d="M206 198 L280 214" stroke={LINE} strokeWidth="17" strokeLinecap="round" />
            <path d="M206 198 L280 214" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="288" cy="215" rx="14" ry="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.3" />

            {/* Directional guide line fingers -> elbow */}
            <path
              d="M276 232 L212 218"
              stroke="#3b9be0"
              strokeWidth="3"
              strokeLinecap="round"
              className="wudu-guide-path"
            />

            {/* Left washing hand gliding smoothly back and forth along forearm */}
            <g className="wudu-arm-glide">
              <path d="M132 192 Q188 214 238 206" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M132 192 Q188 214 238 206" stroke="#9acbf0" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <ellipse cx="244" cy="205" rx="12" ry="9" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
              <circle cx="244" cy="194" r="3" fill="#7ecdf8" className="wudu-bubble" />
            </g>
          </g>
        </g>
      )}

      {/* 7. WASH LEFT ARM — Noor's left arm under stream, right hand gliding fingers -> elbow */}
      {action === "left-arm" && (
        <g>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={212} />
          <g className="wudu-body-breathe">
            <StandingTorso cx={136} cy={176} clothGrad="url(#wdPeachCloth)" />
            <NoorHead cx={138} cy={130} />

            {/* Outstretched Left Arm with rolled sleeve */}
            <path d="M150 190 L204 198" stroke={LINE} strokeWidth="22" strokeLinecap="round" />
            <path d="M150 190 L204 198" stroke="#fbd0be" strokeWidth="17" strokeLinecap="round" />
            <ellipse cx="204" cy="198" rx="7" ry="11" fill="#ffe5da" stroke={LINE} strokeWidth="2.2" />
            <path d="M206 198 L280 214" stroke={LINE} strokeWidth="17" strokeLinecap="round" />
            <path d="M206 198 L280 214" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="288" cy="215" rx="14" ry="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.3" />

            <path
              d="M276 232 L212 218"
              stroke="#3b9be0"
              strokeWidth="3"
              strokeLinecap="round"
              className="wudu-guide-path"
            />

            {/* Right washing hand gliding back & forth */}
            <g className="wudu-arm-glide">
              <path d="M132 192 Q188 214 238 206" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M132 192 Q188 214 238 206" stroke="#f4b59d" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <ellipse cx="244" cy="205" rx="12" ry="9" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
              <circle cx="244" cy="194" r="3" fill="#7ecdf8" className="wudu-bubble" />
            </g>
          </g>
        </g>
      )}

      {/* 8. WIPE HEAD — Kufi off on ledge, both wet hands sweeping front -> back over hair */}
      {action === "head" && (
        <g>
          <FaucetAndBasin flowing={false} kufiOnLedge />
          <g className="wudu-body-breathe">
            <StandingTorso cx={152} cy={178} clothGrad="url(#wdBlueCloth)" />
            <KareemHead cx={152} cy={132} kufiOn={false} lookX={0} />

            {/* Guided wipe arc over hair */}
            <path
              d="M178 80 Q152 64 122 80"
              stroke="#3b9be0"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              className="wudu-guide-path"
            />

            {/* Both arms & wet hands wiping hair */}
            <g className="wudu-head-wipe">
              <path d="M178 188 Q206 138 176 96" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M178 188 Q206 138 176 96" stroke="#9acbf0" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <path d="M126 188 Q98 138 128 96" stroke={LINE} strokeWidth="16" strokeLinecap="round" fill="none" />
              <path d="M126 188 Q98 138 128 96" stroke="#b5dcfa" strokeWidth="11.5" strokeLinecap="round" fill="none" />
              <ellipse cx="168" cy="95" rx="12" ry="8" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
              <ellipse cx="136" cy="95" rx="12" ry="8" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
              <circle cx="152" cy="86" r="2.6" fill="#7ecdf8" className="wudu-sparkle" />
            </g>
          </g>
        </g>
      )}

      {/* 9. WIPE EARS — Fingers gently circling inside and behind both ears */}
      {action === "ears" && (
        <g>
          <FaucetAndBasin flowing={false} kufiOnLedge />
          <g className="wudu-body-breathe">
            <StandingTorso cx={152} cy={178} clothGrad="url(#wdBlueCloth)" />
            <KareemHead cx={152} cy={132} kufiOn={false} lookX={0} />

            {/* Gentle water shimmer rings on both ears */}
            <circle cx="110" cy="140" r="11" fill="none" stroke="#5bb9f0" strokeWidth="2.2" className="wudu-ripple" />
            <circle cx="194" cy="140" r="11" fill="none" stroke="#5bb9f0" strokeWidth="2.2" className="wudu-ripple" />

            {/* Left hand circling left ear */}
            <g className="wudu-ear-l">
              <path d="M124 190 Q92 168 106 144" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M124 190 Q92 168 106 144" stroke="#b5dcfa" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <circle cx="107" cy="140" r="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>

            {/* Right hand circling right ear */}
            <g className="wudu-ear-r">
              <path d="M180 190 Q212 168 198 144" stroke={LINE} strokeWidth="15" strokeLinecap="round" fill="none" />
              <path d="M180 190 Q212 168 198 144" stroke="#9acbf0" strokeWidth="10.5" strokeLinecap="round" fill="none" />
              <circle cx="197" cy="140" r="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>
          </g>
        </g>
      )}

      {/* 10 & 11. WASH RIGHT / LEFT FOOT — Kareem seated on stool, hands gliding toes -> ankle */}
      {(action === "right-foot" || action === "left-foot") && (
        <g transform={action === "left-foot" ? "translate(420, 0) scale(-1, 1)" : undefined}>
          <FaucetAndBasin flowing streamBottomY={238} splashAtY={218} />
          {/* Cozy wooden stool */}
          <g>
            <rect x="64" y="246" width="76" height="14" rx="7" fill="url(#wdWood)" stroke={LINE} strokeWidth="2.4" />
            <rect x="74" y="260" width="12" height="44" rx="5" fill="#c7976b" stroke={LINE} strokeWidth="2.2" />
            <rect x="118" y="260" width="12" height="44" rx="5" fill="#c7976b" stroke={LINE} strokeWidth="2.2" />
          </g>

          <g className="wudu-body-breathe">
            {/* Grounded resting leg */}
            <path d="M110 242 L114 294" stroke={LINE} strokeWidth="22" strokeLinecap="round" />
            <path d="M110 242 L114 294" stroke="#f7eedf" strokeWidth="17" strokeLinecap="round" />
            <ellipse cx="122" cy="298" rx="16" ry="8" fill={SKIN} stroke={LINE} strokeWidth="2.3" />

            {/* Seated torso */}
            <path
              d="M78 164 C72 182 70 222 72 246 L132 246 C134 222 128 182 120 164 Z"
              fill="url(#wdBlueCloth)"
              stroke={LINE}
              strokeWidth="2.5"
            />
            <KareemHead cx={104} cy={120} />

            {/* Raised leg & foot under the running water */}
            <path d="M120 236 L192 222 L258 220" stroke={LINE} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M120 236 L192 222 L258 220" stroke="#f7eedf" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M226 221 L262 220" stroke={SKIN} strokeWidth="15" strokeLinecap="round" />
            <ellipse cx="278" cy="218" rx="18" ry="10" fill={SKIN} stroke={LINE} strokeWidth="2.3" />

            {/* Directional wash guide toes -> ankle */}
            <path
              d="M276 238 L220 236"
              stroke="#3b9be0"
              strokeWidth="3"
              strokeLinecap="round"
              className="wudu-guide-path"
            />

            {/* Hands actively washing foot from toes to ankle */}
            <g className="wudu-foot-rub">
              <path d="M114 184 Q176 208 242 214" stroke={LINE} strokeWidth="16" strokeLinecap="round" fill="none" />
              <path d="M114 184 Q176 208 242 214" stroke="#b5dcfa" strokeWidth="11.5" strokeLinecap="round" fill="none" />
              <ellipse cx="248" cy="215" rx="14" ry="9" fill={SKIN} stroke={LINE} strokeWidth="2.3" />
              <circle cx="250" cy="202" r="3" fill="#7ecdf8" className="wudu-bubble" />
            </g>
          </g>
        </g>
      )}

      {/* 12. FINISH — Cute Kareem with towel + Noor waving happily */}
      {action === "finish" && (
        <g>
          {/* Soft calm pedestal */}
          <ellipse cx="210" cy="296" rx="142" ry="14" fill="#d3e9fb" opacity="0.7" />

          {/* Kareem on left holding folded towel */}
          <g className="wudu-body-breathe">
            <StandingTorso cx={145} cy={176} clothGrad="url(#wdBlueCloth)" />
            <KareemHead cx={145} cy={130} lookX={1} />
            <g className="wudu-towel-pat">
              <path d="M115 190 Q124 216 144 214" stroke={LINE} strokeWidth="14" strokeLinecap="round" fill="none" />
              <path d="M115 190 Q124 216 144 214" stroke="#b5dcfa" strokeWidth="10" strokeLinecap="round" fill="none" />
              <path d="M175 190 Q166 216 146 214" stroke={LINE} strokeWidth="14" strokeLinecap="round" fill="none" />
              <path d="M175 190 Q166 216 146 214" stroke="#9acbf0" strokeWidth="10" strokeLinecap="round" fill="none" />
              {/* Cozy folded cream towel */}
              <rect x="122" y="200" width="46" height="32" rx="8" fill="#fffaf0" stroke={LINE} strokeWidth="2.4" />
              <line x1="124" y1="210" x2="166" y2="210" stroke="#e4d6c2" strokeWidth="2" />
              <circle cx="126" cy="212" r="7" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
              <circle cx="164" cy="212" r="7" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>
          </g>

          {/* Noor on right waving gently */}
          <g className="wudu-body-breathe">
            <StandingTorso cx={275} cy={176} clothGrad="url(#wdPeachCloth)" />
            <NoorHead cx={275} cy={130} lookX={-1} />
            {/* Left arm resting calmly */}
            <path d="M245 190 Q238 220 245 234" stroke={LINE} strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M245 190 Q238 220 245 234" stroke="#fbd0be" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="246" cy="237" r="7.5" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            {/* Right hand waving happily */}
            <g className="wudu-noor-wave">
              <path d="M304 190 Q328 176 334 152" stroke={LINE} strokeWidth="14" strokeLinecap="round" fill="none" />
              <path d="M304 190 Q328 176 334 152" stroke="#f4b59d" strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="335" cy="147" r="8.5" fill={SKIN} stroke={LINE} strokeWidth="2.2" />
            </g>
          </g>

          <SparkleStar cx={72} cy={76} size={10} />
          <SparkleStar cx={210} cy={52} size={8} delay color="#79c7f2" />
          <SparkleStar cx={352} cy={80} size={10} delay />
        </g>
      )}
    </svg>
  );
}
