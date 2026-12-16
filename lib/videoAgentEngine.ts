import { askFreeChineseAi } from "@/lib/freeAiClient";

export type BackdropStyle =
  | "aurora"
  | "cyber-grid"
  | "liquid-neon"
  | "noir-spotlight"
  | "geometric-pulse";

export type CameraMove =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "shake-impact"
  | "static";

export type AspectKey = "9:16" | "16:9" | "1:1";
export type MoodPreset = "cyber-neon" | "high-energy" | "minimal-pro" | "creator-warm";
export type VideoFormat = "reels-shorts" | "explainer" | "promo";
export type CinemaStyle =
  | "seedance-photoreal"
  | "donghua-anime"
  | "cyber-neon"
  | "motion-minimal";

export interface VideoScene {
  id: string;
  badge: string;
  headline: string;
  narration: string;
  visualPrompt: string;
  durationSec: number;
  backdrop: BackdropStyle;
  camera: CameraMove;
  primaryColor: string;
  accentColor: string;
  imageUrl: string | null;
}

export interface AgentPromptOptions {
  prompt: string;
  format: VideoFormat;
  targetDurationSec: 15 | 30 | 45;
  mood: MoodPreset;
  cinemaStyle: CinemaStyle;
}

interface PalettePair {
  primary: string;
  accent: string;
}

const MOOD_PALETTES: Record<MoodPreset, PalettePair[]> = {
  "cyber-neon": [
    { primary: "#6366f1", accent: "#22d3ee" },
    { primary: "#ec4899", accent: "#38bdf8" },
    { primary: "#8b5cf6", accent: "#34d399" },
    { primary: "#0ea5e9", accent: "#f472b6" },
  ],
  "high-energy": [
    { primary: "#ef4444", accent: "#facc15" },
    { primary: "#f97316", accent: "#22d3ee" },
    { primary: "#dc2626", accent: "#fde047" },
    { primary: "#ea580c", accent: "#fb7185" },
  ],
  "minimal-pro": [
    { primary: "#334155", accent: "#38bdf8" },
    { primary: "#1e293b", accent: "#a78bfa" },
    { primary: "#0f172a", accent: "#34d399" },
    { primary: "#475569", accent: "#f8fafc" },
  ],
  "creator-warm": [
    { primary: "#d97706", accent: "#fde68a" },
    { primary: "#db2777", accent: "#fbbf24" },
    { primary: "#059669", accent: "#a7f3d0" },
    { primary: "#7c3aed", accent: "#f9a8d4" },
  ],
};

const BACKDROPS: BackdropStyle[] = [
  "aurora",
  "cyber-grid",
  "liquid-neon",
  "geometric-pulse",
  "noir-spotlight",
];

const CAMERAS: CameraMove[] = [
  "zoom-in",
  "pan-left",
  "zoom-out",
  "pan-right",
  "shake-impact",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "about",
  "how", "why", "what", "make", "create", "video", "reel", "reels", "short",
  "shorts", "youtube", "instagram", "explainer", "free", "best", "top", "can",
  "you", "are", "was", "will", "have", "has", "banao", "bana", "par", "liye",
  "mein", "hai", "aur", "ek", "ke", "ka", "ki", "ko", "se", "wala",
]);

export const QUICK_AGENT_PROMPTS: Array<{
  label: string;
  prompt: string;
  format: VideoFormat;
  mood: MoodPreset;
  cinemaStyle: CinemaStyle;
}> = [
  {
    label: "Cyberpunk Samurai in Rain",
    prompt: "A futuristic samurai walking through neon rain in neo-Tokyo searching for lost memory",
    format: "reels-shorts",
    mood: "cyber-neon",
    cinemaStyle: "seedance-photoreal",
  },
  {
    label: "3 AI Tools That Save 10 Hours",
    prompt: "3 AI tools that save 10 hours every week for students and developers",
    format: "reels-shorts",
    mood: "high-energy",
    cinemaStyle: "cyber-neon",
  },
  {
    label: "Donghua Sky Temple Legend",
    prompt: "Ancient floating martial arts temple above misty clouds at golden sunset",
    format: "reels-shorts",
    mood: "creator-warm",
    cinemaStyle: "donghua-anime",
  },
  {
    label: "Product Launch Promo",
    prompt: "Launch promo for Darkshanu Studio: instant AI video and motion creation for creators",
    format: "promo",
    mood: "minimal-pro",
    cinemaStyle: "motion-minimal",
  },
];

function cleanTopicLabel(rawPrompt: string): string {
  const cleaned = rawPrompt
    .replace(/\s+/g, " ")
    .replace(/^(make|create|generate|build)\s+(a|an)?\s*/i, "")
    .trim();
  return cleaned || "Cinematic AI Story";
}

function extractKeywords(topic: string): string[] {
  const words = topic
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));
  const unique: string[] = [];
  for (const w of words) {
    if (!unique.some((u) => u.toLowerCase() === w.toLowerCase())) {
      unique.push(w);
    }
  }
  return unique.slice(0, 6);
}

function toHeadlineCase(text: string): string {
  return text.toUpperCase().slice(0, 38);
}

function detectListCount(topic: string): number | null {
  const match = topic.match(/\b([3-7])\b/);
  return match ? Number(match[1]) : null;
}

function allocateDurations(sceneCount: number, totalTarget: 15 | 30 | 45): number[] {
  const base = Math.max(2, Math.floor(totalTarget / sceneCount));
  const durations = Array.from({ length: sceneCount }, () => base);
  let remainder = totalTarget - base * sceneCount;
  let i = 0;
  while (remainder > 0) {
    durations[i % sceneCount] += 1;
    remainder -= 1;
    i += 1;
  }
  return durations;
}

/**
 * Deterministic instant storyboard generator (works offline with zero latency).
 */
export function generateStoryboardFromPrompt(options: AgentPromptOptions): VideoScene[] {
  const topic = cleanTopicLabel(options.prompt);
  const keywords = extractKeywords(topic);
  const focusSubject = keywords.slice(0, 3).join(" ") || "This Story";
  const countHint = detectListCount(topic);
  const palette = MOOD_PALETTES[options.mood];
  const isHindiHinglish = /\b(hai|hain|kaise|kya|banao|karo|mein|liye|aur|free me|hindi|bhai)\b/i.test(topic);

  interface DraftShot {
    badge: string;
    headline: string;
    narration: string;
    visualPrompt: string;
  }

  let drafts: DraftShot[] = [];

  if (options.format === "promo") {
    drafts = [
      {
        badge: "LAUNCH HOOK",
        headline: toHeadlineCase(`MEET ${focusSubject}`),
        narration: isHindiHinglish
          ? `Ab slow steps bhool jao — ${focusSubject} se kaam seconds me complete hota hai.`
          : `Stop wasting hours on clunky workflows. Meet ${focusSubject}, built for instant speed.`,
        visualPrompt: `${focusSubject} futuristic city neon lights`,
      },
      {
        badge: "THE CHALLENGE",
        headline: "TOO MANY TABS & FEES",
        narration: isHindiHinglish
          ? "Har kaam ke liye alag paid subscription aur login ab bilkul zaroori nahi."
          : "Juggling expensive subscriptions, logins, and slow exports kills momentum every day.",
        visualPrompt: `night desk neon workspace city reflections`,
      },
      {
        badge: "CORE ENGINE",
        headline: "ZERO SETUP POWER",
        narration: isHindiHinglish
          ? `Direct app me ${focusSubject} open karo aur 1 click me live result pao.`
          : `Open ${focusSubject} directly with real-time rendering and zero setup.`,
        visualPrompt: `abstract glowing light waves hologram technology`,
      },
      {
        badge: "KEY ADVANTAGE",
        headline: toHeadlineCase(`${keywords[0] || "FAST"} + PRIVACY FIRST`),
        narration: isHindiHinglish
          ? "Aapka kaam turant process hota hai — fast, private aur 100% free."
          : "Everything processes cleanly on your device for instant turnaround.",
        visualPrompt: `crystal glowing geometric light digital core`,
      },
      {
        badge: "CALL TO ACTION",
        headline: "TRY IT FREE TODAY",
        narration: isHindiHinglish
          ? "Abhi open karo aur apna pehla video free me export karo."
          : "Try it today, create your first project, and export in seconds for free.",
        visualPrompt: `sunrise city skyline golden clouds horizon`,
      },
    ];
  } else if (countHint && countHint >= 3) {
    const stepTotal = Math.min(4, countHint);
    drafts.push({
      badge: "VIRAL HOOK",
      headline: toHeadlineCase(`${countHint} SECRETS: ${focusSubject}`),
      narration: isHindiHinglish
        ? `Zyadatar log ${focusSubject} me galti karte hain — ye ${countHint} steps sab badal denge.`
        : `Most people miss the easiest edge in ${focusSubject}. Watch these ${countHint} proven steps.`,
      visualPrompt: `${focusSubject} atmospheric dramatic lighting`,
    });
    const labels = [
      ["SMART AUTOMATION", "Automate repetitive setup first so most of the heavy lifting finishes in seconds.", "robotic light trails skyline"],
      ["CUT HIDDEN FRICTION", "Remove manual formatting and slow clutter to keep execution crystal clear.", "minimalist geometric beam fog"],
      ["SYSTEMIZE OUTPUT", "Use reusable presets and fast exports so every result stays sharp.", "modern studio control room lights"],
      ["COMPOUND DAILY", "Repeat the exact checklist daily and track measurable gains within one week.", "mountain peak clouds sunrise"],
    ];
    for (let i = 0; i < stepTotal; i++) {
      const kw = keywords[i % Math.max(1, keywords.length)] || `Step ${i + 1}`;
      drafts.push({
        badge: `STEP 0${i + 1}`,
        headline: toHeadlineCase(`#${i + 1} ${labels[i][0]}`),
        narration: `${kw.toUpperCase()}: ${labels[i][1]}`,
        visualPrompt: `${labels[i][2]} ${focusSubject}`,
      });
    }
    drafts.push({
      badge: "SAVE & SHARE",
      headline: "SAVE THIS CHECKLIST",
      narration: isHindiHinglish
        ? "Video save karo aur share karo kisi dost ke saath jo ise use kar sake."
        : "Save this reel for later and follow for more breakdowns every week.",
      visualPrompt: `golden hour sunset bright horizon`,
    });
  } else {
    drafts = [
      {
        badge: "SCENE 01 · HOOK",
        headline: toHeadlineCase(topic.slice(0, 30)),
        narration: isHindiHinglish
          ? `Dekhiye ${focusSubject} ki ye kahani jo aapko bilkul end tak rok legi.`
          : `Step inside the world of ${focusSubject} — every frame tells a story.`,
        visualPrompt: `${focusSubject} night neon rain`,
      },
      {
        badge: "SCENE 02 · BUILD",
        headline: toHeadlineCase(`INSIDE ${keywords[0] || "THE MOMENT"}`),
        narration: `Shadows shift across the skyline as tension rises before the breakthrough arrives.`,
        visualPrompt: `${keywords[0] || "futuristic"} city street reflections`,
      },
      {
        badge: "SCENE 03 · TURN",
        headline: toHeadlineCase(`${keywords[1] || "SPARK"} IGNITES`),
        narration: `A sudden surge of light cuts through the dark, changing everything in an instant.`,
        visualPrompt: `${keywords[1] || "neon"} glowing lights rain`,
      },
      {
        badge: "SCENE 04 · CLIMAX",
        headline: toHeadlineCase(`${keywords[2] || "PURE"} CINEMA`),
        narration: `Motion, energy, and sound collide into one unforgettable visual crescendo.`,
        visualPrompt: `${focusSubject} epic sunset aurora`,
      },
      {
        badge: "SCENE 05 · OUTRO",
        headline: "SHARE & FOLLOW",
        narration: isHindiHinglish
          ? "Agar video pasand aaya toh save karo aur next topic comment karo!"
          : "Save this creation and drop your next prompt in the comments below!",
        visualPrompt: `twilight skyline calm stars horizon`,
      },
    ];
  }

  const durations = allocateDurations(drafts.length, options.targetDurationSec);
  const stamp = Date.now();

  return drafts.map((d, idx) => {
    const colors = palette[idx % palette.length];
    return {
      id: `agent-${stamp}-${idx}`,
      badge: d.badge,
      headline: d.headline,
      narration: d.narration,
      visualPrompt: d.visualPrompt,
      durationSec: durations[idx],
      backdrop: BACKDROPS[idx % BACKDROPS.length],
      camera: CAMERAS[idx % CAMERAS.length],
      primaryColor: colors.primary,
      accentColor: colors.accent,
      imageUrl: null,
    };
  });
}

/**
 * Generates an AI-directed multi-shot storyboard capped at 5s so users never wait on stalled APIs.
 */
export async function generateStoryboardAuto(
  options: AgentPromptOptions
): Promise<{ scenes: VideoScene[]; engineUsed: string }> {
  const targetShots = options.targetDurationSec === 15 ? 4 : options.targetDurationSec === 30 ? 5 : 6;

  const systemPrompt =
    "You are an elite Cinema & Viral Shorts Director. Return ONLY a raw JSON array (no markdown fences) of objects: " +
    `[{"badge":"SCENE 01","headline":"3-4 PUNCHY WORDS","narration":"Natural 9-14 word caption matching prompt language.","visualPrompt":"3-5 concise visual keywords in English","durationSec":4}]. ` +
    `Create ${targetShots} connected scenes totaling ~${options.targetDurationSec}s.`;

  try {
    const aiPromise = askFreeChineseAi({
      model: "openai-fast",
      temperature: 0.7,
      timeoutMs: 4800,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Prompt: ${options.prompt}\nFormat: ${options.format}\nTotal Duration: ${options.targetDurationSec}s`,
        },
      ],
    });

    const res = await Promise.race([
      aiPromise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Director timeout")), 5000)
      ),
    ]);

    const rawContent: string = res.answer || res.text || "";
    const jsonSliceMatch = rawContent.match(/\[[\s\S]*\]/);
    const parsed = JSON.parse(
      jsonSliceMatch ? jsonSliceMatch[0] : rawContent.replace(/```json|```/gi, "").trim()
    );
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("Empty storyboard response");
    }

    const palette = MOOD_PALETTES[options.mood];
    const stamp = Date.now();
    const scenes: VideoScene[] = parsed.slice(0, 7).map((item, idx) => {
      const colors = palette[idx % palette.length];
      return {
        id: `ai-${stamp}-${idx}`,
        badge: String(item.badge || `SCENE 0${idx + 1}`).toUpperCase().slice(0, 18),
        headline: String(item.headline || `SHOT ${idx + 1}`).toUpperCase().slice(0, 38),
        narration: String(item.narration || "").trim() || options.prompt,
        visualPrompt: String(item.visualPrompt || options.prompt).trim(),
        durationSec: Math.max(2, Math.min(12, Number(item.durationSec) || 4)),
        backdrop: BACKDROPS[idx % BACKDROPS.length],
        camera: CAMERAS[idx % CAMERAS.length],
        primaryColor: colors.primary,
        accentColor: colors.accent,
        imageUrl: null,
      };
    });

    return {
      scenes,
      engineUsed: "Neural Director Engine",
    };
  } catch {
    return {
      scenes: generateStoryboardFromPrompt(options),
      engineUsed: "Instant Local Director",
    };
  }
}

/**
 * Generates an instant crisp procedural scene artwork PNG Blob on HTML5 Canvas (< 30ms).
 * Guarantees videos and studio art always have rich layered backdrops with zero network/payment failures.
 */
export async function renderProceduralArtworkBlob(params: {
  prompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  seed?: number;
}): Promise<Blob> {
  const { width: w, height: h, cinemaStyle } = params;
  const seed = params.seed ?? 1337;
  const rand = (n: number) => {
    const x = Math.sin(seed * 9301 + n * 49297 + 233) * 10000;
    return x - Math.floor(x);
  };

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new Blob([], { type: "image/png" });
  }

  const isWarm = cinemaStyle === "donghua-anime" || /\b(sun|gold|warm|temple|sunset|fire)\b/i.test(params.prompt);
  const topColor = isWarm ? "#1a0b2e" : "#04081a";
  const midColor = isWarm ? "#6d1d57" : "#0e1d44";
  const glowColor = isWarm ? "#f59e0b" : "#22d3ee";
  const secGlow = isWarm ? "#ec4899" : "#818cf8";

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, topColor);
  sky.addColorStop(0.55, midColor);
  sky.addColorStop(1, "#02040a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Volumetric celestial orb
  const sunX = w * (0.35 + rand(1) * 0.3);
  const sunY = h * (0.3 + rand(2) * 0.2);
  const orbGrad = ctx.createRadialGradient(sunX, sunY, w * 0.03, sunX, sunY, w * 0.55);
  orbGrad.addColorStop(0, "#ffffff");
  orbGrad.addColorStop(0.18, glowColor);
  orbGrad.addColorStop(0.5, secGlow + "55");
  orbGrad.addColorStop(1, "transparent");
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal volumetric light beams
  ctx.save();
  for (let b = 0; b < 5; b++) {
    ctx.fillStyle = b % 2 === 0 ? glowColor + "14" : secGlow + "14";
    ctx.beginPath();
    const rx = sunX + (rand(b + 10) - 0.5) * w * 0.25;
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx + w * 0.14, 0);
    ctx.lineTo(rx - w * 0.22 + (b - 2) * w * 0.25, h);
    ctx.lineTo(rx - w * 0.44 + (b - 2) * w * 0.25, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Starfield / neon embers
  ctx.save();
  for (let s = 0; s < 75; s++) {
    const sx = rand(s + 30) * w;
    const sy = rand(s + 130) * h * 0.72;
    const sr = 0.8 + rand(s + 230) * 2.2;
    ctx.fillStyle = s % 3 === 0 ? glowColor : "#e2e8f0";
    ctx.globalAlpha = 0.25 + rand(s + 330) * 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Layered distant mountains or futuristic skyline
  const isCity = /\b(city|cyber|tokyo|street|rain|samurai|neon|robot|tech)\b/i.test(params.prompt);
  const horizonY = h * 0.68;

  if (isCity) {
    ctx.fillStyle = "#060b19";
    const cols = 14;
    const colW = w / cols;
    for (let c = 0; c < cols; c++) {
      const bh = h * (0.14 + rand(c + 400) * 0.34);
      const bx = c * colW;
      const by = horizonY - bh + h * 0.08;
      ctx.fillStyle = c % 2 === 0 ? "#050914" : "#091024";
      ctx.fillRect(bx, by, colW + 2, h - by);

      // Neon window strips
      ctx.fillStyle = c % 3 === 0 ? glowColor + "55" : secGlow + "44";
      for (let wy = by + 12; wy < horizonY; wy += 16) {
        if (rand(c * 20 + wy) > 0.35) {
          ctx.fillRect(bx + colW * 0.2, wy, colW * 0.6, 4);
        }
      }
    }
  } else {
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const baseY = horizonY - (2 - layer) * h * 0.07;
      ctx.moveTo(0, h);
      ctx.lineTo(0, baseY);
      const steps = 8;
      for (let i = 1; i <= steps; i++) {
        const px = (w / steps) * i;
        const py = baseY + (rand(layer * 50 + i) - 0.5) * h * 0.14;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? "#0f172a" : layer === 1 ? "#070d1f" : "#030612";
      ctx.fill();
    }
  }

  // Wet ground neon horizon reflection
  const refl = ctx.createLinearGradient(0, horizonY, 0, h);
  refl.addColorStop(0, glowColor + "44");
  refl.addColorStop(0.25, "rgba(2, 6, 23, 0.85)");
  refl.addColorStop(1, "#020308");
  ctx.fillStyle = refl;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob([], { type: "image/png" })), "image/png");
  });
}

async function fetchWikimediaPhotoBlob(keywords: string): Promise<string | null> {
  if (!keywords.trim()) return null;
  const searchUrl =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      keywords
    )}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=720&format=json&origin=*`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3800);

  try {
    const res = await fetch(searchUrl, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}) as Array<{
      imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }>;
    }>;

    for (const p of pages) {
      const info = p.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      const mime = info?.mime || "";
      if (imgUrl && /^image\/(jpeg|png|webp)$/i.test(mime)) {
        const imgRes = await fetch(imgUrl, { signal: controller.signal });
        if (imgRes.ok) {
          const blob = await imgRes.blob();
          if (blob.type.startsWith("image/") && blob.size > 2048) {
            return URL.createObjectURL(blob);
          }
        }
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Fetches a free CORS-safe scene visual as a same-origin blob URL with instant procedural artwork fallback.
 */
export async function fetchSceneVisualBlobUrl(params: {
  visualPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  seed?: number;
}): Promise<string | null> {
  if (params.cinemaStyle === "motion-minimal") return null;

  const keywords = extractKeywords(params.visualPrompt).slice(0, 3).join(" ");
  const wikiUrl = await fetchWikimediaPhotoBlob(keywords);
  if (wikiUrl) return wikiUrl;

  const artBlob = await renderProceduralArtworkBlob({
    prompt: params.visualPrompt,
    cinemaStyle: params.cinemaStyle,
    width: params.width,
    height: params.height,
    seed: params.seed,
  });
  return artBlob.size > 0 ? URL.createObjectURL(artBlob) : null;
}

/**
 * Generates an image via AI Horde (keyless free community GPU cluster) with fast procedural artwork fallback.
 */
export async function generateFreeStudioImageBlob(params: {
  prompt: string;
  width: number;
  height: number;
  seed?: number;
}): Promise<Blob> {
  const align64 = (n: number) => Math.max(512, Math.min(1024, Math.round(n / 64) * 64));
  const w = align64(params.width >= params.height ? 512 : 512);
  const h = align64(params.height > params.width ? 768 : 512);

  try {
    const submitRes = await fetch("https://aihorde.net/api/v2/generate/async", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: "0000000000",
        "Client-Agent": "DarkshanuAI:2.0:https://darkshanu.github.io",
      },
      body: JSON.stringify({
        prompt: `${params.prompt}, ultra detailed, crisp lighting`,
        nsfw: false,
        censor_nsfw: true,
        r2: true,
        params: {
          width: w,
          height: h,
          steps: 20,
          n: 1,
        },
        models: [
          "ICBINP - I Can't Believe It's Not Photography",
          "Animagine XL",
          "Deliberate",
          "stable_diffusion",
        ],
      }),
    });

    if (submitRes.ok) {
      const submitted = (await submitRes.json()) as { id?: string };
      if (submitted.id) {
        const deadline = Date.now() + 18000;
        while (Date.now() < deadline) {
          await new Promise((r) => window.setTimeout(r, 2200));
          const checkRes = await fetch(
            `https://aihorde.net/api/v2/generate/check/${submitted.id}`
          );
          if (!checkRes.ok) break;
          const check = (await checkRes.json()) as {
            done?: boolean;
            wait_time?: number;
            faulted?: boolean;
          };
          if (check.faulted) break;
          if (!check.done && typeof check.wait_time === "number" && check.wait_time > 35) {
            break;
          }
          if (check.done) {
            const statusRes = await fetch(
              `https://aihorde.net/api/v2/generate/status/${submitted.id}`
            );
            if (statusRes.ok) {
              const status = (await statusRes.json()) as {
                generations?: Array<{ img?: string }>;
              };
              const imgUrl = status.generations?.[0]?.img;
              if (imgUrl) {
                const fileRes = await fetch(imgUrl);
                if (fileRes.ok) {
                  const blob = await fileRes.blob();
                  if (blob.size > 1024) return blob;
                }
              }
            }
            break;
          }
        }
      }
    }
  } catch {
    // Fall through cleanly to local artwork renderer
  }

  return renderProceduralArtworkBlob({
    prompt: params.prompt,
    cinemaStyle: "cyber-neon",
    width: params.width,
    height: params.height,
    seed: params.seed,
  });
}

function formatSrtTime(totalSeconds: number): string {
  const ms = Math.floor((totalSeconds % 1) * 1000);
  const whole = Math.floor(totalSeconds);
  const hrs = Math.floor(whole / 3600);
  const mins = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

/**
 * Generates standard SubRip (.srt) captions synchronized to every scene's duration.
 */
export function generateSrtSubtitles(scenes: VideoScene[]): string {
  let cursor = 0;
  return scenes
    .map((scene, index) => {
      const start = formatSrtTime(cursor);
      cursor += Math.max(1, scene.durationSec);
      const end = formatSrtTime(cursor);
      const caption = scene.narration || scene.headline;
      return `${index + 1}\n${start} --> ${end}\n${caption}\n`;
    })
    .join("\n");
}
