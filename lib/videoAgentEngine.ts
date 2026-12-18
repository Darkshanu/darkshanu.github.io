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

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "about",
  "how", "why", "what", "make", "create", "video", "reel", "reels", "short",
  "shorts", "youtube", "instagram", "explainer", "free", "best", "top", "can",
  "you", "are", "was", "will", "have", "has", "banao", "bana", "par", "liye",
  "mein", "hai", "aur", "ek", "ke", "ka", "ki", "ko", "se", "wala", "wali",
  "chahiye", "dikhau", "karo", "kisi", "hum", "tum", "15s", "30s", "45s", "60s",
  "ultra", "real", "sick", "futuristic", "motivational", "awesome", "amazing",
  "cool", "latest", "epic", "sath",
]);

const HINGLISH_TOPIC_MAP: Record<string, string> = {
  bike: "motorcycle",
  gaadi: "sports car",
  sher: "lion",
  billi: "cat",
  kutta: "dog",
  raat: "night",
  barish: "rain",
  shehar: "city skyline",
  pahad: "mountain",
  samundar: "ocean",
  chand: "moonlight",
  suraj: "sunrise",
  dost: "friendship",
  paisa: "finance",
  paise: "finance",
  pyar: "romance",
  jung: "battle",
};

const FLUX_SPACES = [
  "https://evalstate-flux1-schnell.hf.space",
  "https://black-forest-labs-flux-1-schnell.hf.space",
];

const EDGE_TTS_SPACE = "https://innoai-edge-tts-text-to-speech.hf.space";

const REJECT_IMAGE_REGEX =
  /(portrait|headshot|cropped|actor|actress|singer|politician|logo|emblem|coat_of_arms|flag|map|diagram|chart|signature|stamp|coin|banknote|gravestone|tomb|memorial|census|nara|poster|screenshot|icon|\.svg|\.pdf|\.tif|19[0-8]\d|18\d\d|agostini|corey_from)/i;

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

function detectHinglish(text: string): boolean {
  return (
    /[\u0900-\u097F]/.test(text) ||
    /\b(hai|hain|kaise|kya|banao|karo|mein|liye|aur|ek|ki|me|duniya|dekho|abhi|tezi|raat|shahar|aapko|pasand|jata|hoti|milkar|zabardast|toh|likho)\b/i.test(
      text
    )
  );
}

export function generateStoryboardFromPrompt(options: AgentPromptOptions): VideoScene[] {
  const topic = cleanTopicLabel(options.prompt);
  const keywords = extractKeywords(topic);
  const focusSubject = keywords.slice(-3).join(" ") || "Neon Action";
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
        headline: toHeadlineCase(`MEET ${focusSubject}`),
        narration: isHindiHinglish
          ? `Ab slow steps chhodo, ${focusSubject} seconds me ready hota hai.`
          : `Forget slow workflows. Meet ${focusSubject}, built for instant impact.`,
        visualPrompt: `${focusSubject} futuristic cyber city neon lights night`,
      },
      {
        badge: "THE CHALLENGE",
        headline: "ZERO FRICTION",
        narration: isHindiHinglish
          ? "Ab alag paid tools aur logins ki zaroorat bilkul nahi."
          : "No expensive subscriptions, no logins, just instant creative power.",
        visualPrompt: `${focusSubject} dark dramatic studio reflections`,
      },
      {
        badge: "CORE ENGINE",
        headline: "ULTRA REAL STUDIO",
        narration: isHindiHinglish
          ? `Seedhe ${focusSubject} open karo aur 1 click me cinema pao.`
          : `Open ${focusSubject} for real-time rendering and synchronized sound.`,
        visualPrompt: `${focusSubject} high tech futuristic holographic display`,
      },
      {
        badge: "CALL TO ACTION",
        headline: "CREATE FOR FREE",
        narration: isHindiHinglish
          ? "Abhi apna next video banao aur full HD me save karo."
          : "Try it today and export your first cinema reel in seconds.",
        visualPrompt: `${focusSubject} golden hour futuristic skyline`,
      },
    ];
  } else if (countHint && countHint >= 3) {
    const stepTotal = Math.min(3, countHint);
    drafts.push({
      badge: "VIRAL HOOK",
      headline: toHeadlineCase(`${countHint} SECRETS: ${focusSubject}`),
      narration: isHindiHinglish
        ? `Yeh ${countHint} steps ${focusSubject} me aapka pura game badal denge.`
        : `These ${countHint} secrets will transform your ${focusSubject} workflow.`,
      visualPrompt: `${focusSubject} dramatic cyberpunk lighting`,
    });
    const labels = [
      ["SMART AUTOMATION", "Automate the heavy setup so results finish in seconds.", "robotics neon lab"],
      ["ZERO FRICTION", "Cut manual clutter and keep every frame razor sharp.", "laser light city rain"],
      ["PRO OUTPUT", "Save ready-to-share reels with synced audio and captions.", "futuristic control studio"],
    ];
    for (let i = 0; i < stepTotal; i++) {
      const kw = keywords[i % Math.max(1, keywords.length)] || `Step ${i + 1}`;
      drafts.push({
        badge: `STEP 0${i + 1}`,
        headline: toHeadlineCase(`#${i + 1} ${labels[i][0]}`),
        narration: `${kw.toUpperCase()}: ${labels[i][1]}`,
        visualPrompt: `${focusSubject} ${labels[i][2]}`,
      });
    }
    drafts.push({
      badge: "SAVE & SHARE",
      headline: "SAVE THIS REEL",
      narration: isHindiHinglish
        ? "Video save karo aur apna agla prompt abhi likho."
        : "Save this reel now and generate your next idea.",
      visualPrompt: `${focusSubject} epic horizon sunset`,
    });
  } else {
    drafts = [
      {
        badge: "SCENE 01 · HOOK",
        headline: toHeadlineCase(focusSubject),
        narration: isHindiHinglish
          ? `${focusSubject} ki is high-speed duniya me aapka swagat hai.`
          : `Step inside ${focusSubject}, where every second brings pure adrenaline.`,
        visualPrompt: `wide establishing shot ${focusSubject} neon rain night wet reflections`,
      },
      {
        badge: "SCENE 02 · SURGE",
        headline: toHeadlineCase(`INTO THE ${keywords[keywords.length - 1] || "RUSH"}`),
        narration: isHindiHinglish
          ? "Chamakti neon lights ke beech raftar ab double ho rahi hai."
          : "Neon streaks blur past as speed surges through the midnight streets.",
        visualPrompt: `dynamic low angle tracking shot ${focusSubject} glowing motion blur`,
      },
      {
        badge: "SCENE 03 · CLIMAX",
        headline: toHeadlineCase(`${keywords[0] || "FULL"} OVERDRIVE`),
        narration: isHindiHinglish
          ? "Har turn par action, sound aur lighting ka zabardast dhamaka."
          : "Thunder, sparks, and pure kinetic power collide in the final push.",
        visualPrompt: `dramatic close up action ${focusSubject} sparks volumetric fog`,
      },
      {
        badge: "SCENE 04 · OUTRO",
        headline: "BUILT WITH AI",
        narration: isHindiHinglish
          ? "Video download karo aur next epic idea try karo!"
          : "Download your reel and drop your next epic prompt anytime.",
        visualPrompt: `epic wide rear view ${focusSubject} futuristic skyline glow`,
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
      voiceUrl: null,
    };
  });
}

export async function generateStoryboardAuto(
  options: AgentPromptOptions
): Promise<{ scenes: VideoScene[]; engineUsed: string }> {
  const targetShots = options.targetDurationSec === 15 ? 4 : options.targetDurationSec === 30 ? 5 : 6;

  const systemPrompt =
    "You are an elite Cinema & Viral Shorts Director. Return ONLY a raw JSON array (no markdown fences) of objects: " +
    `[{"badge":"SCENE 01","headline":"2-3 PUNCHY WORDS","narration":"Short natural 8-11 word voiceover line matching prompt language.","visualPrompt":"Detailed 8-12 word English cinematic image prompt with lighting and camera angle","durationSec":4}]. ` +
    `Create ${targetShots} connected scenes totaling ~${options.targetDurationSec}s.`;

  try {
    const aiPromise = askFreeChineseAi({
      model: "openai-fast",
      temperature: 0.7,
      timeoutMs: 4200,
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
        setTimeout(() => reject(new Error("Director timeout")), 4500)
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
    const scenes: VideoScene[] = parsed.slice(0, 6).map((item, idx) => {
      const colors = palette[idx % palette.length];
      return {
        id: `ai-${stamp}-${idx}`,
        badge: String(item.badge || `SCENE 0${idx + 1}`).toUpperCase().slice(0, 18),
        headline: String(item.headline || `SHOT ${idx + 1}`).toUpperCase().slice(0, 34),
        narration: String(item.narration || "").trim() || options.prompt,
        visualPrompt: String(item.visualPrompt || translateTopicWords(options.prompt) || options.prompt).trim(),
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
      engineUsed: "Instant Local Director",
    };
  }
}

function align64(n: number): number {
  return Math.max(256, Math.min(1024, Math.round(n / 64) * 64));
}

function buildStyleSuffix(cinemaStyle: CinemaStyle): string {
  if (cinemaStyle === "donghua-anime") {
    return "ultra detailed 3d donghua anime film still, glowing energy, volumetric light, rich depth of field, zero text";
  }
  if (cinemaStyle === "cyber-neon") {
    return "photorealistic cyberpunk neon night photography, wet asphalt reflections, anamorphic lens flare, 8k cinema still, zero text";
  }
  return "ultra realistic 8k movie still, dramatic volumetric lighting, wet reflections, shot on 35mm anamorphic lens, hyper detailed, zero text, no watermark";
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

async function callSingleFluxSpace(params: {
  base: string;
  prompt: string;
  w: number;
  h: number;
  seed: number;
  timeoutMs: number;
}): Promise<Blob | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const submitRes = await fetch(`${params.base}/gradio_api/call/infer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        data: [params.prompt, params.seed, false, params.w, params.h, 4],
      }),
    });
    if (!submitRes.ok) return null;
    const submitted = (await submitRes.json()) as { event_id?: string };
    if (!submitted.event_id) return null;

    const sseRes = await fetch(`${params.base}/gradio_api/call/infer/${submitted.event_id}`, {
      signal: controller.signal,
    });
    if (!sseRes.ok) return null;
    const sseText = await sseRes.text();
    const payload = parseGradioCompletePayload(sseText);
    const first = payload?.[0] as { url?: string; path?: string } | undefined;
    const rawUrl = first?.url || (first?.path ? `${params.base}/gradio_api/file=${first.path}` : "");
    if (!rawUrl) return null;

    const fileRes = await fetch(rawUrl, { signal: controller.signal });
    if (!fileRes.ok) return null;
    const blob = await fileRes.blob();
    if (!blob.type.startsWith("image/") || blob.size < 4096) return null;
    return blob;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function generateFluxImageBlob(params: {
  prompt: string;
  width: number;
  height: number;
  seed: number;
  mirrorIndex: number;
  timeoutMs: number;
}): Promise<Blob | null> {
  const w = align64(params.width);
  const h = align64(params.height);
  const primary = FLUX_SPACES[Math.abs(params.mirrorIndex) % FLUX_SPACES.length];
  const secondary = FLUX_SPACES[(Math.abs(params.mirrorIndex) + 1) % FLUX_SPACES.length];

  const first = await callSingleFluxSpace({
    base: primary,
    prompt: params.prompt,
    w,
    h,
    seed: params.seed,
    timeoutMs: params.timeoutMs,
  });
  if (first) return first;

  return callSingleFluxSpace({
    base: secondary,
    prompt: params.prompt,
    w,
    h,
    seed: params.seed + 11,
    timeoutMs: Math.min(18000, params.timeoutMs),
  });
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
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs ?? 22000);

  try {
    const submitRes = await fetch(`${EDGE_TTS_SPACE}/gradio_api/call/tts_interface`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        data: [cleanText, params.voice, params.rate ?? 8, 0],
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
    const audioUrl =
      first?.url || (first?.path ? `${EDGE_TTS_SPACE}/gradio_api/file=${first.path}` : "");
    if (!audioUrl) return null;

    const audioRes = await fetch(audioUrl, { signal: controller.signal });
    if (!audioRes.ok) return null;
    const blob = await audioRes.blob();
    if (blob.size < 512) return null;
    return blob;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Generates synchronized neural voiceover tracks for every scene concurrently.
 */
export async function enrichScenesWithVoiceover(
  scenes: VideoScene[],
  topicPrompt: string
): Promise<VideoScene[]> {
  const combinedHint = `${topicPrompt} ${scenes.map((s) => s.narration).join(" ")}`;
  const isHindiHinglish = detectHinglish(combinedHint);
  const voice = isHindiHinglish
    ? "hi-IN-MadhurNeural - hi-IN (Male)"
    : "en-US-ChristopherNeural - en-US (Male)";

  return Promise.all(
    scenes.map(async (scene) => {
      const spokenLine = (scene.narration || scene.headline).trim();
      const blob = await generateEdgeTtsAudioBlob({
        text: spokenLine,
        voice,
        rate: isHindiHinglish ? 6 : 8,
        timeoutMs: 22000,
      });
      if (blob) {
        return { ...scene, voiceUrl: URL.createObjectURL(blob) };
      }
      return { ...scene, voiceUrl: scene.voiceUrl ?? null };
    })
  );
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
  const secGlow = isWarm ? "#ec4899" : "#818cf8";

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, topColor);
  sky.addColorStop(0.55, midColor);
  sky.addColorStop(1, "#02040a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * (0.35 + rand(1) * 0.3);
  const sunY = h * (0.3 + rand(2) * 0.2);
  const orbGrad = ctx.createRadialGradient(sunX, sunY, w * 0.03, sunX, sunY, w * 0.55);
  orbGrad.addColorStop(0, "#ffffff");
  orbGrad.addColorStop(0.18, glowColor);
  orbGrad.addColorStop(0.5, secGlow + "55");
  orbGrad.addColorStop(1, "transparent");
  ctx.fillStyle = orbGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  for (let s = 0; s < 70; s++) {
    const sx = rand(s + 30) * w;
    const sy = rand(s + 130) * h * 0.72;
    const sr = 0.8 + rand(s + 230) * 2.2;
    ctx.fillStyle = s % 3 === 0 ? glowColor : "#e2e8f0";
    ctx.globalAlpha = 0.3 + rand(s + 330) * 0.6;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob || new Blob([], { type: "image/png" })), "image/png");
  });
}

async function queryCommonsCleanPhotoUrls(query: string): Promise<string[]> {
  if (!query.trim()) return [];
  const apiUrl =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      `filetype:bitmap ${query}`
    )}&gsrlimit=15&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json&origin=*`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(apiUrl, { signal: controller.signal });
    if (!res.ok) return [];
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
    return pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        const title = p.title || "";
        const src = info?.thumburl || info?.url || "";
        const mime = info?.mime || "";
        const w = info?.width ?? 0;
        const h = info?.height ?? 0;
        const validMime = mime === "image/jpeg" || mime === "image/webp" || mime === "image/png";
        if (!src || !validMime || w < 600 || h < 360) return "";
        if (REJECT_IMAGE_REGEX.test(title) || REJECT_IMAGE_REGEX.test(src)) return "";
        return src;
      })
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
}

async function queryWikipediaCleanPhotoUrls(query: string): Promise<string[]> {
  if (!query.trim()) return [];
  const apiUrl =
    `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=12&prop=pageimages&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(apiUrl, { signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}) as Array<{
      index?: number;
      title?: string;
      thumbnail?: { source?: string };
    }>;
    pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
    return pages
      .map((p) => p.thumbnail?.source || "")
      .filter((src) => Boolean(src) && !REJECT_IMAGE_REGEX.test(src));
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
}

async function downloadCorsImageBlobUrl(imgUrl: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(imgUrl, { signal: controller.signal });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/") || blob.size < 2048) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Generates ultra-realistic AI cinema frames via FLUX.1-schnell with clean Wikimedia/Wikipedia HD fallback.
 */
export async function enrichScenesWithRealVisuals(params: {
  scenes: VideoScene[];
  topicPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
}): Promise<VideoScene[]> {
  const { scenes, topicPrompt, cinemaStyle, width, height } = params;
  if (cinemaStyle === "motion-minimal") return scenes;

  const keywords = extractKeywords(cleanTopicLabel(topicPrompt));
  const queries = Array.from(
    new Set(
      [
        keywords.slice(-2).join(" "),
        keywords.join(" "),
        keywords[0] || "neon city",
      ].filter(Boolean)
    )
  ).slice(0, 3);

  const suffix = buildStyleSuffix(cinemaStyle);
  const translatedTopic = translateTopicWords(cleanTopicLabel(topicPrompt)) || keywords.join(" ");

  const poolPromise = Promise.all([
    ...queries.map((q) => queryCommonsCleanPhotoUrls(q)),
    ...queries.slice(0, 2).map((q) => queryWikipediaCleanPhotoUrls(q)),
  ]).then((lists) => {
    const merged: string[] = [];
    for (const list of lists) {
      for (const u of list) {
        if (!merged.includes(u)) merged.push(u);
      }
    }
    return merged;
  });

  const aiWidth = width >= height ? (width === height ? 640 : 768) : 512;
  const aiHeight = height > width ? 896 : width === height ? 640 : 512;

  const aiBlobsPromise = Promise.all(
    scenes.map((scene, idx) =>
      generateFluxImageBlob({
        prompt: `${translatedTopic}, ${scene.visualPrompt}, ${suffix}`,
        width: aiWidth,
        height: aiHeight,
        seed: 4100 + idx * 137 + Math.floor(Math.random() * 500),
        mirrorIndex: idx,
        timeoutMs: 22000,
      })
    )
  );

  const [pool, aiBlobs] = await Promise.all([poolPromise, aiBlobsPromise]);

  return Promise.all(
    scenes.map(async (scene, idx) => {
      const aiBlob = aiBlobs[idx];
      if (aiBlob) {
        return { ...scene, imageUrl: URL.createObjectURL(aiBlob) };
      }

      if (pool.length > 0) {
        for (let attempt = 0; attempt < Math.min(3, pool.length); attempt++) {
          const candidate = pool[(idx + attempt * scenes.length) % pool.length];
          const blobUrl = await downloadCorsImageBlobUrl(candidate);
          if (blobUrl) {
            return { ...scene, imageUrl: blobUrl };
          }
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
 * Generates or fetches a single ultra-real frame for an individual shot.
 */
export async function fetchSceneVisualBlobUrl(params: {
  visualPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  seed?: number;
}): Promise<string | null> {
  if (params.cinemaStyle === "motion-minimal") return null;

  const aiBlob = await generateFluxImageBlob({
    prompt: `${translateTopicWords(params.visualPrompt) || params.visualPrompt}, ${buildStyleSuffix(params.cinemaStyle)}`,
    width: params.width >= params.height ? 768 : 512,
    height: params.height > params.width ? 896 : 512,
    seed: params.seed ?? Math.floor(Math.random() * 99999),
    mirrorIndex: params.seed ?? 0,
    timeoutMs: 22000,
  });
  if (aiBlob) return URL.createObjectURL(aiBlob);

  const keywords = extractKeywords(params.visualPrompt);
  const queries = [keywords.slice(-2).join(" "), keywords[0] || "neon city"].filter(Boolean);

  for (const q of queries) {
    const commonsUrls = await queryCommonsCleanPhotoUrls(q);
    const urls = commonsUrls.length > 0 ? commonsUrls : await queryWikipediaCleanPhotoUrls(q);
    if (urls.length > 0) {
      const pick = urls[Math.abs(params.seed ?? 0) % urls.length];
      const blobUrl = await downloadCorsImageBlobUrl(pick);
      if (blobUrl) return blobUrl;
    }
  }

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
 * Generates ultra-detailed AI artwork via FLUX.1-schnell -> AI Horde -> clean Wikimedia HD photo fallback.
 */
export async function generateFreeStudioImageBlob(params: {
  prompt: string;
  width: number;
  height: number;
  seed?: number;
}): Promise<Blob> {
  const translatedPrompt = translateTopicWords(cleanTopicLabel(params.prompt)) || params.prompt;
  const fullPrompt = `${translatedPrompt}, ultra realistic 8k detailed artwork, dramatic lighting, razor sharp, zero text`;

  const fluxBlob = await generateFluxImageBlob({
    prompt: fullPrompt,
    width: params.width >= params.height ? (params.width === params.height ? 768 : 896) : 512,
    height: params.height > params.width ? 896 : params.height === params.width ? 768 : 512,
    seed: params.seed ?? Math.floor(Math.random() * 999999),
    mirrorIndex: params.seed ?? 0,
    timeoutMs: 22000,
  });
  if (fluxBlob) return fluxBlob;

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
        prompt: fullPrompt,
        nsfw: false,
        censor_nsfw: true,
        r2: true,
        params: { width: w, height: h, steps: 20, n: 1 },
        models: [
          "ICBINP - I Can't Believe It's Not Photography",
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
          const checkRes = await fetch(`https://aihorde.net/api/v2/generate/check/${submitted.id}`);
          if (!checkRes.ok) break;
          const check = (await checkRes.json()) as { done?: boolean; wait_time?: number; faulted?: boolean };
          if (check.faulted || (!check.done && typeof check.wait_time === "number" && check.wait_time > 35)) break;
          if (check.done) {
            const statusRes = await fetch(`https://aihorde.net/api/v2/generate/status/${submitted.id}`);
            if (statusRes.ok) {
              const status = (await statusRes.json()) as { generations?: Array<{ img?: string }> };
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
    // Fall through cleanly
  }

  const keywords = extractKeywords(cleanTopicLabel(params.prompt));
  const urls = await queryCommonsCleanPhotoUrls(keywords.slice(0, 3).join(" "));
  if (urls.length > 0) {
    try {
      const imgRes = await fetch(urls[0]);
      if (imgRes.ok) {
        const b = await imgRes.blob();
        if (b.type.startsWith("image/") && b.size > 2048) return b;
      }
    } catch {
      // Fall through to procedural
    }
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
