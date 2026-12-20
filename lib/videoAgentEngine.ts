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
  voiceUrl?: string | null;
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

// Only strip grammatical fillers & command words; KEEP visual descriptors like "futuristic", "neon", "epic"!
const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "about",
  "how", "why", "what", "make", "create", "generate", "video", "reel", "reels",
  "short", "shorts", "youtube", "instagram", "explainer", "free", "best", "top",
  "can", "you", "are", "was", "will", "have", "has", "banao", "bana", "par",
  "liye", "mein", "hai", "aur", "ek", "ke", "ka", "ki", "ko", "se", "wala",
  "wali", "chahiye", "dikhau", "karo", "kisi", "hum", "tum", "15s", "30s",
  "45s", "60s", "sath", "sab", "hona",
]);

const STOCK_META_STOP_WORDS = new Set([
  "ultra", "real", "realistic", "cinema", "cinematic", "photoreal", "8k", "4k",
  "hyper", "detailed", "hdr", "epic", "futuristic",
]);

const HINGLISH_TOPIC_MAP: Record<string, string> = {
  bike: "superbike motorcycle",
  gaadi: "hypercar",
  sher: "lion",
  billi: "cat",
  kutta: "dog",
  raat: "midnight",
  barish: "heavy rain",
  shehar: "cyberpunk city skyline",
  pahad: "mountain peaks",
  samundar: "ocean storm",
  chand: "moonlight",
  suraj: "golden sunrise",
  dost: "friendship",
  paisa: "wealth",
  paise: "wealth",
  pyar: "romance",
  jung: "epic battle",
  bijli: "lightning bolts",
  aag: "fire flames",
  tez: "high speed",
  raja: "warrior king",
};

const IMAGE_SPACES = [
  "https://evalstate-flux1-schnell.hf.space",
  "https://black-forest-labs-flux-1-schnell.hf.space",
  "https://nihalgazi-flux-unlimited.hf.space",
  "https://kingnish-realtime-flux.hf.space",
  "https://multimodalart-flux-1-merged.hf.space",
  "https://damarjati-flux-1-realismlora.hf.space",
];

const HORDE_PHOTOREAL_ALLOWLIST = [
  "Deliberate 3.0",
  "Photon",
  "AAM XL",
  "Edge Of Realism",
  "majicMIX realistic",
  "Realistic Vision",
  "Anima-Turbo-v1.1",
  "BigASP",
  "AlbedoBase XL 3.1",
  "AlbedoBase XL (SDXL)",
  "ICBINP XL",
  "ICBINP - I Can't Believe It's Not Photography",
  "DreamShaper XL",
  "AbsoluteReality",
  "Deliberate",
];

const HORDE_ANIME_ALLOWLIST = [
  "Nova Anime XL",
  "Anima-Turbo-v1.1",
  "MeinaMix",
  "Cetus-Mix",
  "Counterfeit",
  "Hassaku XL",
  "Animagine XL",
  "AAM XL",
  "Deliberate 3.0",
];

const EDGE_TTS_SPACE = "https://innoai-edge-tts-text-to-speech.hf.space";

const REJECT_IMAGE_REGEX =
  /(portrait|headshot|cropped|actor|actress|singer|politician|logo|emblem|coat_of_arms|flag|map|diagram|chart|signature|stamp|coin|banknote|gravestone|tomb|memorial|census|nara|poster|screenshot|icon|diner|motel|apartments|museum|geograph|crescent_moon|\.svg|\.pdf|\.tif|19[0-8]\d|18\d\d|agostini|corey_from|bicycle_race|escort|police)/i;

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
    label: "3 AI Tools Changing 2026",
    prompt: "3 free AI secret tools that automate content creation fast in 2026",
    format: "reels-shorts",
    mood: "high-energy",
    cinemaStyle: "cyber-neon",
  },
  {
    label: "3D Donghua Dragon Battle",
    prompt: "Epic 3D donghua spirit warrior summoning lightning dragon above cloudy mountain peaks",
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
    .replace(/\b\d+\s*s\b/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/^(make|create|generate|build)\s+(a|an)?\s*/i, "")
    .trim();
  return cleaned || "Cinematic AI Story";
}

function translateTopicWords(topic: string): string {
  return topic
    .split(/\s+/)
    .map((word) => {
      const bare = word.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");
      if (STOP_WORDS.has(bare)) return "";
      return HINGLISH_TOPIC_MAP[bare] || bare;
    })
    .filter(Boolean)
    .join(" ");
}

function extractKeywords(topic: string): string[] {
  const words = topic
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    .map((w) => HINGLISH_TOPIC_MAP[w] || w);

  const unique: string[] = [];
  for (const w of words) {
    if (!unique.includes(w)) {
      unique.push(w);
    }
  }
  return unique.slice(0, 7);
}

function toHeadlineCase(text: string): string {
  return text.toUpperCase().slice(0, 34);
}

function detectListCount(topic: string): number | null {
  const match = topic.match(/\b([3-7])\b/);
  return match ? Number(match[1]) : null;
}

function allocateDurations(sceneCount: number, totalTarget: 15 | 30 | 45): number[] {
  const base = Math.max(3, Math.floor(totalTarget / sceneCount));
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

function detectHinglish(text: string): boolean {
  return (
    /[\u0900-\u097F]/.test(text) ||
    /\b(hai|hain|kaise|kya|banao|karo|mein|liye|aur|ek|ki|me|duniya|dekho|abhi|tezi|raat|shahar|aapko|pasand|jata|hoti|milkar|zabardast|toh|likho|dhamaka|raftar|mach)\b/i.test(
      text
    )
  );
}

export function generateStoryboardFromPrompt(options: AgentPromptOptions): VideoScene[] {
  const topic = cleanTopicLabel(options.prompt);
  const fullSubject = translateTopicWords(topic) || "futuristic cyberpunk neon action";
  const keywords = extractKeywords(topic);
  const shortSubject = keywords.slice(-3).join(" ") || "Cyber Action";
  const countHint = detectListCount(topic);
  const palette = MOOD_PALETTES[options.mood];
  const isHindiHinglish = detectHinglish(options.prompt);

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
        headline: toHeadlineCase(`MEET ${shortSubject}`),
        narration: isHindiHinglish
          ? `Slow tools chhodo! ${shortSubject} se seconds me pro results pao.`
          : `Forget slow tools! ${shortSubject} delivers studio cinema in seconds.`,
        visualPrompt: `wide establishing shot ${fullSubject}, glowing neon reflections, dark atmospheric studio`,
      },
      {
        badge: "THE POWER",
        headline: "NEXT-GEN ENGINE",
        narration: isHindiHinglish
          ? "Har frame ultra sharp, synced audio aur cinematic energy ke saath!"
          : "Every frame stays razor sharp with deep bass, voiceover, and glow.",
        visualPrompt: `dramatic macro angle ${fullSubject}, holographic rim light, hyper detailed`,
      },
      {
        badge: "CLIMAX",
        headline: "PURE IMPACT",
        narration: isHindiHinglish
          ? "Zero setup, zero watermark — bas ek prompt me full dhamaka."
          : "Zero logins, zero watermarks — just pure motion power from one prompt.",
        visualPrompt: `high energy dynamic shot ${fullSubject}, electric sparks, volumetric fog`,
      },
      {
        badge: "CALL TO ACTION",
        headline: "START FREE NOW",
        narration: isHindiHinglish
          ? "Abhi apna reel save karo aur next masterpiece banao!"
          : "Save your masterpiece now and launch your next story.",
        visualPrompt: `epic wide horizon view ${fullSubject}, dramatic glowing skyline`,
      },
    ];
  } else if (countHint && countHint >= 3) {
    const stepTotal = Math.min(3, countHint);
    drafts.push({
      badge: "VIRAL HOOK",
      headline: toHeadlineCase(`${countHint} SECRETS: ${shortSubject}`),
      narration: isHindiHinglish
        ? `Yeh ${countHint} power moves ${shortSubject} me aapka game badal denge!`
        : `These ${countHint} secrets will transform your ${shortSubject} results fast!`,
      visualPrompt: `dramatic establishing shot ${fullSubject}, moody neon volumetric lighting`,
    });
    const labels = [
      ["SPEED SETUP", "Automate heavy work first so momentum builds instantly.", "neon futuristic lab"],
      ["ZERO FRICTION", "Cut clutter and keep every frame crisp and intense.", "rainy cyber city lights"],
      ["FINAL DROP", "Sync voiceover and bass hits for viral retention.", "cinematic control center"],
    ];
    for (let i = 0; i < stepTotal; i++) {
      const kw = keywords[i % Math.max(1, keywords.length)] || `Step ${i + 1}`;
      drafts.push({
        badge: `STEP 0${i + 1}`,
        headline: toHeadlineCase(`#${i + 1} ${labels[i][0]}`),
        narration: `${kw.toUpperCase()}: ${labels[i][1]}`,
        visualPrompt: `cinematic shot ${fullSubject} with ${labels[i][2]}`,
      });
    }
    drafts.push({
      badge: "SAVE & SHARE",
      headline: "SAVE THIS REEL",
      narration: isHindiHinglish
        ? "Video save karo aur agla dhamakedar idea try karo!"
        : "Save this reel now and drop your next idea!",
      visualPrompt: `epic wide view ${fullSubject}, glowing neon horizon`,
    });
  } else {
    drafts = [
      {
        badge: "SCENE 01 · IGNITION",
        headline: toHeadlineCase(shortSubject),
        narration: isHindiHinglish
          ? `Raat ke andhere me ${shortSubject} ki toofani shuruwat hoti hai!`
          : `Under midnight neon skies, ${shortSubject} explodes to life!`,
        visualPrompt: `wide low angle cinematic establishing shot of ${fullSubject} at midnight, glowing wet reflections, moody haze`,
      },
      {
        badge: "SCENE 02 · FULL THROTTLE",
        headline: toHeadlineCase(`${keywords[0] || "CYBER"} OVERDRIVE`),
        narration: isHindiHinglish
          ? "Chamakti roshni aur tez raftar sab kuch peeche chhod rahi hai!"
          : "Speed surges past glowing towers as engines tear through the night!",
        visualPrompt: `dynamic high speed rolling motion blur tracking shot of ${fullSubject}, vibrant neon light trails, dramatic depth`,
      },
      {
        badge: "SCENE 03 · CLIMAX DROP",
        headline: toHeadlineCase(`${keywords[keywords.length - 1] || "UNSTOPPABLE"} IMPACT`),
        narration: isHindiHinglish
          ? "Tez sparks aur garajte sound ke saath ultimate climax aa chuka hai!"
          : "Sparks fly and thunder shakes the ground in the ultimate clash!",
        visualPrompt: `intense dramatic action close up of ${fullSubject}, flying sparks, lens flare, volumetric atmospheric fog`,
      },
      {
        badge: "SCENE 04 · FINALE",
        headline: "LEGENDARY FINISH",
        narration: isHindiHinglish
          ? "Har frame pure fire hai — abhi save karo aur share karo!"
          : "Pure cinema in every frame — save your video and go viral!",
        visualPrompt: `epic wide rear silhouette hero shot of ${fullSubject} racing toward glowing neon horizon skyline`,
      },
    ];
  }

  drafts = drafts.map((d) => ({
    ...d,
    narration: d.narration.replace(/Chamakती/g, "Chamakti"),
  }));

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
      voiceUrl: null,
    };
  });
}

export async function generateStoryboardAuto(
  options: AgentPromptOptions
): Promise<{ scenes: VideoScene[]; engineUsed: string }> {
  const targetShots = options.targetDurationSec === 15 ? 4 : options.targetDurationSec === 30 ? 5 : 6;

  const systemPrompt =
    "You are a Hollywood Action & Viral Reels Trailer Director. Return ONLY a raw JSON array (no markdown fences) of objects: " +
    `[{"badge":"SCENE 01 · HOOK","headline":"2-3 PUNCHY WORDS","narration":"Exciting 8-11 word voiceover line matching prompt language (Hinglish if prompt is Hinglish).","visualPrompt":"Rich 14-18 word English image generation prompt strictly preserving ALL visual details from user prompt (futuristic, neon, subject, rain, night, camera angle, lighting), zero text","durationSec":4}]. ` +
    `Create ${targetShots} escalating, connected trailer scenes totaling ~${options.targetDurationSec}s.`;

  try {
    const aiPromise = askFreeChineseAi({
      model: "openai-fast",
      temperature: 0.72,
      timeoutMs: 11500,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Prompt: ${options.prompt}\nStyle: ${options.cinemaStyle}\nFormat: ${options.format}\nTotal Duration: ${options.targetDurationSec}s`,
        },
      ],
    });

    const res = await Promise.race([
      aiPromise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Director timeout")), 12000)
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
    const translatedBase = translateTopicWords(cleanTopicLabel(options.prompt));
    const scenes: VideoScene[] = parsed.slice(0, 6).map((item, idx) => {
      const colors = palette[idx % palette.length];
      return {
        id: `ai-${stamp}-${idx}`,
        badge: String(item.badge || `SCENE 0${idx + 1}`).toUpperCase().slice(0, 20),
        headline: String(item.headline || `SHOT ${idx + 1}`).toUpperCase().slice(0, 34),
        narration: String(item.narration || "").trim() || options.prompt,
        visualPrompt: String(item.visualPrompt || `${translatedBase} cinema still`).trim(),
        durationSec: Math.max(3, Math.min(12, Number(item.durationSec) || 4)),
        backdrop: BACKDROPS[idx % BACKDROPS.length],
        camera: CAMERAS[idx % CAMERAS.length],
        primaryColor: colors.primary,
        accentColor: colors.accent,
        imageUrl: null,
        voiceUrl: null,
      };
    });

    return {
      scenes,
      engineUsed: "Neural Director Engine",
    };
  } catch {
    return {
      scenes: generateStoryboardFromPrompt(options),
      engineUsed: "Cinema Local Director",
    };
  }
}

function align64(n: number): number {
  return Math.max(384, Math.min(1024, Math.round(n / 64) * 64));
}

function buildStyleSuffix(cinemaStyle: CinemaStyle): string {
  if (cinemaStyle === "donghua-anime") {
    return "masterpiece 3d donghua anime film still, glowing particles, volumetric god rays, ultra detailed 8k, zero text";
  }
  if (cinemaStyle === "cyber-neon") {
    return "hyper realistic cyberpunk night cinematography, neon rain reflections on wet asphalt, anamorphic lens flare, 8k raw photo, zero text";
  }
  return "ultra realistic 8k cinema photograph, dramatic volumetric lighting, wet reflections, shot on 35mm ARRI anamorphic lens, hyper detailed, zero text, no watermark";
}

function parseGradioCompletePayload(sseText: string): unknown[] | null {
  const blocks = sseText.split(/\r?\n\r?\n/);
  for (let i = blocks.length - 1; i >= 0; i--) {
    const block = blocks[i];
    if (!block.includes("event: complete")) continue;
    const dataLine = block
      .split(/\r?\n/)
      .find((line) => line.startsWith("data:"));
    if (!dataLine) continue;
    try {
      const parsed = JSON.parse(dataLine.slice(5).trim());
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Ignore malformed SSE line
    }
  }
  return null;
}

async function fetchBlobWithFreshTimeout(url: string, timeoutMs = 30000): Promise<Blob | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.blob();
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

interface HordeModelStatus {
  name?: string;
  count?: number;
  eta?: number;
}

async function fetchActiveHordeModels(cinemaStyle: CinemaStyle): Promise<string[]> {
  const allowList =
    cinemaStyle === "donghua-anime" ? HORDE_ANIME_ALLOWLIST : HORDE_PHOTOREAL_ALLOWLIST;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch("https://aihorde.net/api/v2/status/models?type=image", {
      signal: controller.signal,
    });
    if (!res.ok) return allowList.slice(0, 4);
    const list = (await res.json()) as HordeModelStatus[];
    const available = list
      .filter(
        (m) =>
          m.name &&
          allowList.includes(m.name) &&
          (m.count ?? 0) >= 1 &&
          typeof m.eta === "number" &&
          m.eta <= 120
      )
      .sort((a, b) => (a.eta ?? 999) - (b.eta ?? 999))
      .map((m) => m.name!);

    return available.length > 0 ? available : allowList.slice(0, 4);
  } catch {
    return allowList.slice(0, 4);
  } finally {
    window.clearTimeout(timer);
  }
}

async function generateHordeSceneImageBlob(params: {
  prompt: string;
  width: number;
  height: number;
  models: string[];
  timeoutMs: number;
  initialDelayMs?: number;
}): Promise<Blob | null> {
  if (params.initialDelayMs && params.initialDelayMs > 0) {
    await new Promise((r) => window.setTimeout(r, params.initialDelayMs));
  }

  const w = align64(params.width >= params.height ? (params.width === params.height ? 512 : 640) : 448);
  const h = align64(params.height > params.width ? 704 : params.width === params.height ? 512 : 448);
  const deadline = Date.now() + params.timeoutMs;

  const postAsync = async () =>
    fetch("https://aihorde.net/api/v2/generate/async", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: "0000000000",
        "Client-Agent": "DarkshanuAI:3.0:https://darkshanu.github.io",
      },
      body: JSON.stringify({
        prompt: `${params.prompt} ### blurry, text, watermark, signature, logo, headshot portrait, cartoon, low quality, deformed, daytime sun`,
        nsfw: false,
        censor_nsfw: true,
        r2: true,
        params: {
          width: w,
          height: h,
          steps: 14,
          cfg_scale: 6.5,
          sampler_name: "k_euler_a",
          karras: false,
          n: 1,
        },
        models: params.models,
      }),
    });

  try {
    let submitRes = await postAsync();
    if (submitRes.status === 429) {
      await new Promise((r) => window.setTimeout(r, 1250));
      submitRes = await postAsync();
    }
    if (!submitRes.ok) return null;
    const submitted = (await submitRes.json()) as { id?: string };
    if (!submitted.id) return null;

    while (Date.now() < deadline) {
      await new Promise((r) => window.setTimeout(r, 2400));
      const checkRes = await fetch(`https://aihorde.net/api/v2/generate/check/${submitted.id}`);
      if (!checkRes.ok) break;
      const check = (await checkRes.json()) as {
        done?: boolean;
        wait_time?: number;
        faulted?: boolean;
      };
      if (check.faulted) break;
      if (!check.done && typeof check.wait_time === "number" && check.wait_time > 65) {
        break;
      }
      if (check.done) {
        const statusRes = await fetch(`https://aihorde.net/api/v2/generate/status/${submitted.id}`);
        if (statusRes.ok) {
          const status = (await statusRes.json()) as { generations?: Array<{ img?: string }> };
          const imgUrl = status.generations?.[0]?.img;
          if (imgUrl) {
            const blob = await fetchBlobWithFreshTimeout(imgUrl, 24000);
            if (blob && blob.size > 2048) return blob;
          }
        }
        break;
      }
    }
  } catch {
    return null;
  }
  return null;
}

interface GradioParamSpec {
  parameter_name?: string;
  label?: string;
  parameter_default?: unknown;
}

interface GradioEndpointSpec {
  parameters?: GradioParamSpec[];
}

const gradioSpecCache = new Map<
  string,
  { endpoint: string; parameters: GradioParamSpec[] } | null
>();

async function resolveGradioEndpointSpec(base: string): Promise<{
  endpoint: string;
  parameters: GradioParamSpec[];
} | null> {
  if (gradioSpecCache.has(base)) {
    return gradioSpecCache.get(base) ?? null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${base}/gradio_api/info`, { signal: controller.signal });
    if (!res.ok) {
      gradioSpecCache.set(base, null);
      return null;
    }
    const info = (await res.json()) as {
      named_endpoints?: Record<string, GradioEndpointSpec>;
    };
    const entries = Object.entries(info.named_endpoints || {});
    const preferred =
      entries.find(([name]) => /^\/(infer|generate_image|generate|predict)$/i.test(name)) ||
      entries.find(([, spec]) =>
        (spec.parameters || []).some((p) => /prompt/i.test(p.parameter_name || p.label || ""))
      );
    if (!preferred) {
      gradioSpecCache.set(base, null);
      return null;
    }
    const result = {
      endpoint: preferred[0],
      parameters: preferred[1].parameters || [],
    };
    gradioSpecCache.set(base, result);
    return result;
  } catch {
    gradioSpecCache.set(base, null);
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function buildDynamicGradioArgs(
  parameters: GradioParamSpec[],
  params: { prompt: string; seed: number; w: number; h: number }
): unknown[] {
  return parameters.map((spec) => {
    const key = `${spec.parameter_name || ""} ${spec.label || ""}`.toLowerCase();
    if (/negative/.test(key)) {
      return "blurry, text, watermark, signature, logo, cartoon, low quality, deformed";
    }
    if (/prompt/.test(key)) return params.prompt;
    if (/randomize/.test(key)) return false;
    if (/\bseed\b/.test(key)) return params.seed;
    if (/width/.test(key)) return params.w;
    if (/height/.test(key)) return params.h;
    if (/step/.test(key)) {
      const defNum = typeof spec.parameter_default === "number" ? spec.parameter_default : 4;
      return Math.max(4, Math.min(8, defNum));
    }
    if (/aspect|ratio|resolution|size/.test(key) && typeof spec.parameter_default === "string") {
      return params.h > params.w ? "9:16" : params.w > params.h ? "16:9" : "1:1";
    }
    return spec.parameter_default ?? null;
  });
}

function extractGradioImageUrl(payload: unknown[] | null, base: string): string {
  if (!payload) return "";
  for (const item of payload) {
    if (item && typeof item === "object") {
      const obj = item as { url?: string; path?: string };
      if (obj.url) return obj.url;
      if (obj.path) return `${base}/gradio_api/file=${obj.path}`;
    }
  }
  return "";
}

async function callSingleFluxSpace(params: {
  base: string;
  prompt: string;
  w: number;
  h: number;
  seed: number;
  timeoutMs: number;
}): Promise<Blob | null> {
  const spec = await resolveGradioEndpointSpec(params.base);
  const endpoint = spec?.endpoint || "/infer";
  const args =
    spec && spec.parameters.length > 0
      ? buildDynamicGradioArgs(spec.parameters, params)
      : [params.prompt, params.seed, false, params.w, params.h, 4];

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs);

  let rawUrl = "";
  try {
    const submitRes = await fetch(`${params.base}/gradio_api/call${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ data: args }),
    });
    if (!submitRes.ok) return null;
    const submitted = (await submitRes.json()) as { event_id?: string };
    if (!submitted.event_id) return null;

    const sseRes = await fetch(
      `${params.base}/gradio_api/call${endpoint}/${submitted.event_id}`,
      { signal: controller.signal }
    );
    if (!sseRes.ok) return null;
    const sseText = await sseRes.text();
    const payload = parseGradioCompletePayload(sseText);
    rawUrl = extractGradioImageUrl(payload, params.base);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }

  if (!rawUrl) return null;
  const blob = await fetchBlobWithFreshTimeout(rawUrl, 32000);
  if (!blob || !blob.type.startsWith("image/") || blob.size < 4096) return null;
  return blob;
}

async function generateEdgeTtsAudioBlob(params: {
  text: string;
  voice: string;
  rate?: number;
  timeoutMs?: number;
}): Promise<Blob | null> {
  const cleanText = params.text.replace(/\s+/g, " ").trim().slice(0, 320);
  if (!cleanText) return null;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs ?? 20000);

  let audioUrl = "";
  try {
    const submitRes = await fetch(`${EDGE_TTS_SPACE}/gradio_api/call/tts_interface`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        data: [cleanText, params.voice, params.rate ?? 10, 0],
      }),
    });
    if (!submitRes.ok) return null;
    const submitted = (await submitRes.json()) as { event_id?: string };
    if (!submitted.event_id) return null;

    const sseRes = await fetch(
      `${EDGE_TTS_SPACE}/gradio_api/call/tts_interface/${submitted.event_id}`,
      { signal: controller.signal }
    );
    if (!sseRes.ok) return null;
    const sseText = await sseRes.text();
    const payload = parseGradioCompletePayload(sseText);
    const first = payload?.[0] as { url?: string; path?: string } | undefined;
    audioUrl = first?.url || (first?.path ? `${EDGE_TTS_SPACE}/gradio_api/file=${first.path}` : "");
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }

  if (!audioUrl) return null;
  const blob = await fetchBlobWithFreshTimeout(audioUrl, 16000);
  if (!blob || blob.size < 512) return null;
  return blob;
}

/**
 * Generates synchronized neural voiceover MP3s in batches of 2 so all scenes succeed cleanly.
 */
export async function enrichScenesWithVoiceover(
  scenes: VideoScene[],
  topicPrompt: string,
  onProgress?: (msg: string) => void
): Promise<VideoScene[]> {
  const combinedHint = `${topicPrompt} ${scenes.map((s) => s.narration).join(" ")}`;
  const isHindiHinglish = detectHinglish(combinedHint);
  const voice = isHindiHinglish
    ? "hi-IN-MadhurNeural - hi-IN (Male)"
    : "en-US-ChristopherNeural - en-US (Male)";

  const results: VideoScene[] = [...scenes];
  let voicedCount = 0;

  for (let i = 0; i < scenes.length; i += 2) {
    const batchIndices = [i, i + 1].filter((idx) => idx < scenes.length);
    await Promise.all(
      batchIndices.map(async (idx) => {
        const scene = scenes[idx];
        const spokenLine = (scene.narration || scene.headline).trim();
        const blob = await generateEdgeTtsAudioBlob({
          text: spokenLine,
          voice,
          rate: isHindiHinglish ? 8 : 10,
          timeoutMs: 20000,
        });
        if (blob) {
          voicedCount += 1;
          results[idx] = { ...scene, voiceUrl: URL.createObjectURL(blob) };
          onProgress?.(`AI voiceover ready (${voicedCount}/${scenes.length})...`);
        }
      })
    );
  }

  return results;
}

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

  const isWarm =
    cinemaStyle === "donghua-anime" || /\b(sun|gold|warm|temple|sunset|fire)\b/i.test(params.prompt);
  const topColor = isWarm ? "#1a0b2e" : "#04081a";
  const midColor = isWarm ? "#6d1d57" : "#0e1d44";
  const glowColor = isWarm ? "#f59e0b" : "#22d3ee";
  const secGlow = isWarm ? "#ec4899" : "#a855f7";

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, topColor);
  sky.addColorStop(0.55, midColor);
  sky.addColorStop(1, "#02040a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const horizonY = h * 0.62;
  const sunX = w * (0.42 + rand(1) * 0.16);
  const sunY = horizonY - h * 0.12;
  const orbGrad = ctx.createRadialGradient(sunX, sunY, w * 0.03, sunX, sunY, w * 0.6);
  orbGrad.addColorStop(0, "#ffffff");
  orbGrad.addColorStop(0.16, glowColor);
  orbGrad.addColorStop(0.45, secGlow + "66");
  orbGrad.addColorStop(1, "transparent");
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  let curX = -20;
  for (let b = 0; b < 18 && curX < w + 20; b++) {
    const bw = w * (0.06 + rand(b + 5) * 0.09);
    const bh = h * (0.1 + rand(b + 40) * 0.28);
    ctx.fillStyle = "#060b19";
    ctx.fillRect(curX, horizonY - bh, bw + 2, bh + 4);
    ctx.strokeStyle = b % 2 === 0 ? glowColor + "55" : secGlow + "55";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(curX, horizonY - bh, bw + 2, bh);
    curX += bw * 0.86;
  }

  const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  groundGrad.addColorStop(0, "#070c1c");
  groundGrad.addColorStop(1, "#020409");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  ctx.strokeStyle = glowColor;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1.5;
  for (let g = -6; g <= 6; g++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + g * (w * 0.03), horizonY);
    ctx.lineTo(w * 0.5 + g * (w * 0.24), h);
    ctx.stroke();
  }

  for (let t = 0; t < 12; t++) {
    const laneOffset = (rand(t + 200) - 0.5) * w * 0.7;
    ctx.strokeStyle = t % 2 === 0 ? glowColor : secGlow;
    ctx.globalAlpha = 0.45 + rand(t + 250) * 0.4;
    ctx.lineWidth = 2 + rand(t + 280) * 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + laneOffset * 0.15, horizonY + 8);
    ctx.lineTo(w * 0.5 + laneOffset * 1.4, h - 10);
    ctx.stroke();
  }
  ctx.restore();

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob([], { type: "image/png" })), "image/png");
  });
}

async function queryOpenverseCleanPhotoUrls(queries: string[]): Promise<string[]> {
  const collected: string[] = [];
  for (const q of queries) {
    if (!q.trim() || collected.length >= 6) break;
    const apiUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
      q
    )}&page_size=12&mature=false`;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(apiUrl, { signal: controller.signal });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        results?: Array<{ url?: string; thumbnail?: string; width?: number; height?: number }>;
      };
      for (const r of data.results || []) {
        const src = r.thumbnail || r.url || "";
        if (!src || (r.width ?? 600) < 500 || REJECT_IMAGE_REGEX.test(src)) continue;
        if (!collected.includes(src)) collected.push(src);
      }
    } catch {
      // Try next query
    } finally {
      window.clearTimeout(timer);
    }
  }
  return collected;
}

async function queryCommonsCleanPhotoUrls(queries: string[]): Promise<string[]> {
  const urls: string[] = [];
  for (const query of queries) {
    if (!query.trim() || urls.length >= 8) break;
    const apiUrl =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
        `filetype:bitmap ${query}`
      )}&gsrlimit=12&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json&origin=*`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(apiUrl, { signal: controller.signal });
      if (!res.ok) continue;
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {}) as Array<{
        index?: number;
        title?: string;
        imageinfo?: Array<{
          thumburl?: string;
          url?: string;
          mime?: string;
          width?: number;
          height?: number;
        }>;
      }>;
      pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
      for (const p of pages) {
        const info = p.imageinfo?.[0];
        const title = p.title || "";
        const src = info?.thumburl || info?.url || "";
        const mime = info?.mime || "";
        const w = info?.width ?? 0;
        const h = info?.height ?? 0;
        const validMime = mime === "image/jpeg" || mime === "image/webp" || mime === "image/png";
        if (!src || !validMime || w < 600 || h < 360) continue;
        if (REJECT_IMAGE_REGEX.test(title) || REJECT_IMAGE_REGEX.test(src)) continue;
        if (!urls.includes(src)) urls.push(src);
      }
    } catch {
      // Try next query
    } finally {
      window.clearTimeout(timer);
    }
  }
  return urls;
}

async function downloadCorsImageBlobUrl(imgUrl: string): Promise<string | null> {
  const blob = await fetchBlobWithFreshTimeout(imgUrl, 7500);
  if (!blob || !blob.type.startsWith("image/") || blob.size < 2048) return null;
  return URL.createObjectURL(blob);
}

/**
 * Generates custom prompt-matched AI cinema artwork for EVERY scene across 6 FLUX/SDXL Spaces + AI Horde + Openverse backup.
 */
export async function enrichScenesWithRealVisuals(params: {
  scenes: VideoScene[];
  topicPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  onProgress?: (msg: string) => void;
}): Promise<VideoScene[]> {
  const { scenes, topicPrompt, cinemaStyle, width, height, onProgress } = params;
  if (cinemaStyle === "motion-minimal") return scenes;

  const activeModels = await fetchActiveHordeModels(cinemaStyle);
  const suffix = buildStyleSuffix(cinemaStyle);
  const translatedTopic = translateTopicWords(cleanTopicLabel(topicPrompt)) || cleanTopicLabel(topicPrompt);

  const fluxW = width >= height ? (width === height ? 768 : 960) : 576;
  const fluxH = height > width ? 1024 : width === height ? 768 : 544;

  let doneCount = 0;

  const generatedBlobs = await Promise.all(
    scenes.map(async (scene, idx) => {
      const fullPrompt = `${scene.visualPrompt}, ${translatedTopic}, ${suffix}`.slice(0, 420);
      const rotatedModels = [
        activeModels[idx % activeModels.length],
        ...activeModels.filter((_, mIdx) => mIdx !== idx % activeModels.length).slice(0, 3),
      ];

      const primaryBase = IMAGE_SPACES[idx % IMAGE_SPACES.length];
      const backupBase = IMAGE_SPACES[(idx + 2) % IMAGE_SPACES.length];

      const trySpacesSequentially = async (): Promise<Blob | null> => {
        const first = await callSingleFluxSpace({
          base: primaryBase,
          prompt: fullPrompt,
          w: fluxW,
          h: fluxH,
          seed: 5100 + idx * 131 + Math.floor(Math.random() * 400),
          timeoutMs: 22000,
        });
        if (first) return first;

        if (backupBase !== primaryBase) {
          return await callSingleFluxSpace({
            base: backupBase,
            prompt: fullPrompt,
            w: fluxW,
            h: fluxH,
            seed: 7300 + idx * 173 + Math.floor(Math.random() * 400),
            timeoutMs: 22000,
          });
        }
        return null;
      };

      const hordePromise = generateHordeSceneImageBlob({
        prompt: fullPrompt,
        width,
        height,
        models: rotatedModels,
        timeoutMs: 36000,
        initialDelayMs: idx * 600,
      });

      const spacePromise = trySpacesSequentially();
      const winner = await Promise.race([
        spacePromise.then((b) => (b ? b : hordePromise)),
        hordePromise.then((b) => (b ? b : spacePromise)),
      ]);

      doneCount += 1;
      onProgress?.(`Rendered AI cinema scene (${doneCount}/${scenes.length})...`);
      return winner;
    })
  );

  // Action-subject-first clean photography fallback ONLY if any scene missed all AI Spaces & AI Horde
  const hasMissing = generatedBlobs.some((b) => !b);
  let backupPool: string[] = [];
  if (hasMissing) {
    const subjectTokens = extractKeywords(cleanTopicLabel(topicPrompt)).filter(
      (k) => !STOCK_META_STOP_WORDS.has(k)
    );
    const tailSubject = subjectTokens.slice(-2).join(" ").trim();
    const headSetting = subjectTokens.slice(0, 2).join(" ").trim();
    const prioritizedQueries = Array.from(
      new Set(
        [
          tailSubject ? `${tailSubject} night` : "",
          tailSubject,
          headSetting,
          subjectTokens[subjectTokens.length - 1] || "",
          "cyberpunk neon night",
        ].filter(Boolean)
      )
    );
    backupPool = await queryOpenverseCleanPhotoUrls(prioritizedQueries);
    if (backupPool.length < scenes.length) {
      const commonsUrls = await queryCommonsCleanPhotoUrls(prioritizedQueries);
      backupPool = [...backupPool, ...commonsUrls];
    }
  }

  return Promise.all(
    scenes.map(async (scene, idx) => {
      const aiBlob = generatedBlobs[idx];
      if (aiBlob) {
        return { ...scene, imageUrl: URL.createObjectURL(aiBlob) };
      }

      if (backupPool.length > 0) {
        const candidate = backupPool[idx % backupPool.length];
        const blobUrl = await downloadCorsImageBlobUrl(candidate);
        if (blobUrl) {
          return { ...scene, imageUrl: blobUrl };
        }
      }

      const fallbackBlob = await renderProceduralArtworkBlob({
        prompt: scene.visualPrompt,
        cinemaStyle,
        width,
        height,
        seed: Date.now() + idx * 17,
      });
      return {
        ...scene,
        imageUrl: fallbackBlob.size > 0 ? URL.createObjectURL(fallbackBlob) : null,
      };
    })
  );
}

/**
 * Generates a single custom ultra-real AI frame for an individual shot.
 */
export async function fetchSceneVisualBlobUrl(params: {
  visualPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  seed?: number;
}): Promise<string | null> {
  if (params.cinemaStyle === "motion-minimal") return null;

  const w = params.width >= params.height ? (params.width === params.height ? 768 : 960) : 576;
  const h = params.height > params.width ? 1024 : params.width === params.height ? 768 : 544;
  const prompt = `${translateTopicWords(params.visualPrompt) || params.visualPrompt}, ${buildStyleSuffix(params.cinemaStyle)}`;

  const fluxBlob = await callSingleFluxSpace({
    base: IMAGE_SPACES[(params.seed ?? 0) % IMAGE_SPACES.length],
    prompt,
    w,
    h,
    seed: params.seed ?? Math.floor(Math.random() * 99999),
    timeoutMs: 24000,
  });
  if (fluxBlob) return URL.createObjectURL(fluxBlob);

  const models = await fetchActiveHordeModels(params.cinemaStyle);
  const hordeBlob = await generateHordeSceneImageBlob({
    prompt,
    width: params.width,
    height: params.height,
    models: models.slice(0, 4),
    timeoutMs: 32000,
  });
  if (hordeBlob) return URL.createObjectURL(hordeBlob);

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
 * Generates ultra-detailed AI artwork via FLUX Spaces & active AI Horde GPUs.
 */
export async function generateFreeStudioImageBlob(params: {
  prompt: string;
  width: number;
  height: number;
  seed?: number;
}): Promise<Blob> {
  const translatedPrompt = translateTopicWords(cleanTopicLabel(params.prompt)) || params.prompt;
  const fullPrompt = `${translatedPrompt}, ultra realistic 8k detailed artwork, dramatic lighting, razor sharp, zero text`;

  const fluxW = params.width >= params.height ? (params.width === params.height ? 768 : 960) : 576;
  const fluxH = params.height > params.width ? 1024 : params.width === params.height ? 768 : 544;

  const models = await fetchActiveHordeModels("seedance-photoreal");
  const hordePromise = generateHordeSceneImageBlob({
    prompt: fullPrompt,
    width: params.width,
    height: params.height,
    models: models.slice(0, 4),
    timeoutMs: 32000,
  });
  const fluxPromise = callSingleFluxSpace({
    base: IMAGE_SPACES[(params.seed ?? 0) % IMAGE_SPACES.length],
    prompt: fullPrompt,
    w: fluxW,
    h: fluxH,
    seed: params.seed ?? Math.floor(Math.random() * 999999),
    timeoutMs: 24000,
  });

  const winner = await Promise.race([
    fluxPromise.then((b) => (b ? b : hordePromise)),
    hordePromise.then((b) => (b ? b : fluxPromise)),
  ]);
  if (winner) return winner;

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
