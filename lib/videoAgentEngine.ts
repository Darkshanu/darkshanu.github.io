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

const CINEMA_STYLE_SUFFIX: Record<CinemaStyle, string> = {
  "seedance-photoreal":
    "cinematic photorealistic film still, dramatic anamorphic lighting, shallow depth of field, ultra detailed 8k, realistic textures, moody color grading",
  "donghua-anime":
    "high budget 3D donghua anime cinema frame, luminous volumetric lighting, crisp studio cel shading, dynamic camera angle, ethereal particles",
  "cyber-neon":
    "futuristic neon cyberpunk metropolis, wet reflective asphalt, volumetric fog, cyan and magenta rim lighting, ultra crisp 8k",
  "motion-minimal": "",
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
          ? `Ab slow tools bhool jao — ${focusSubject} se kaam seconds me complete hota hai.`
          : `Stop wasting hours on clunky workflows. Meet ${focusSubject}, built for instant speed.`,
        visualPrompt: `wide establishing cinematic shot representing ${topic}, glowing futuristic workspace`,
      },
      {
        badge: "THE PROBLEM",
        headline: "TOO MANY TABS & FEES",
        narration: isHindiHinglish
          ? "Har kaam ke liye alag paid subscription aur login ab bilkul zaroori nahi."
          : "Juggling expensive subscriptions, logins, and slow exports kills momentum every single day.",
        visualPrompt: `dramatic moody close-up of overwhelmed creator desk at midnight, glowing screens`,
      },
      {
        badge: "CORE ENGINE",
        headline: "ZERO SETUP POWER",
        narration: isHindiHinglish
          ? `Direct browser me ${focusSubject} open karo aur 1 click me live result pao.`
          : `Open ${focusSubject} directly in your browser with real-time rendering and zero install.`,
        visualPrompt: `sleek luminous AI hologram interface rendering ${topic} in mid-air`,
      },
      {
        badge: "KEY ADVANTAGE",
        headline: toHeadlineCase(`${keywords[0] || "FAST"} + PRIVACY FIRST`),
        narration: isHindiHinglish
          ? "Aapka data aapke browser me hi rehta hai — fast, private aur 100% free."
          : "Everything processes cleanly on your device for instant turnaround and total privacy.",
        visualPrompt: `minimalist crystalline glass sphere protecting glowing digital core, clean studio light`,
      },
      {
        badge: "CALL TO ACTION",
        headline: "TRY IT FREE TODAY",
        narration: isHindiHinglish
          ? "Abhi open karo aur apna pehla video free me export karo."
          : "Try it today, create your first project, and export in seconds for free.",
        visualPrompt: `heroic low-angle sunrise shot over modern futuristic city skyline, inspiring mood`,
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
      visualPrompt: `dramatic cinematic opening shot for ${topic}, atmospheric volumetric light`,
    });
    const labels = [
      ["SMART AUTOMATION", "Automate repetitive setup first so most of the heavy lifting finishes in seconds.", "sleek robotic light trails automating workflow"],
      ["CUT HIDDEN FRICTION", "Remove manual formatting and slow clutter to keep execution crystal clear.", "sharp minimalist geometric laser cutting through fog"],
      ["SYSTEMIZE OUTPUT", "Use reusable presets and fast exports so every result stays sharp.", "high-tech control room displaying clean synchronized visuals"],
      ["COMPOUND DAILY", "Repeat the exact checklist daily and track measurable gains within one week.", "climber reaching glowing mountain peak above clouds at dawn"],
    ];
    for (let i = 0; i < stepTotal; i++) {
      const kw = keywords[i % Math.max(1, keywords.length)] || `Step ${i + 1}`;
      drafts.push({
        badge: `STEP 0${i + 1}`,
        headline: toHeadlineCase(`#${i + 1} ${labels[i][0]}`),
        narration: `${kw.toUpperCase()}: ${labels[i][1]}`,
        visualPrompt: `${labels[i][2]} related to ${focusSubject}`,
      });
    }
    drafts.push({
      badge: "SAVE & SHARE",
      headline: "SAVE THIS CHECKLIST",
      narration: isHindiHinglish
        ? "Video save karo aur share karo kisi dost ke saath jo ise use kar sake."
        : "Save this reel for later and follow for more breakdowns every week.",
      visualPrompt: `inspiring golden hour wide shot looking toward bright horizon`,
    });
  } else {
    drafts = [
      {
        badge: "SCENE 01 · HOOK",
        headline: toHeadlineCase(topic.slice(0, 30)),
        narration: isHindiHinglish
          ? `Dekhiye ${focusSubject} ki ye kahani jo aapko bilkul end tak rok legi.`
          : `Step inside the world of ${focusSubject} — every frame tells a story.`,
        visualPrompt: `dramatic wide establishing cinematic shot of ${topic}`,
      },
      {
        badge: "SCENE 02 · BUILD",
        headline: toHeadlineCase(`INSIDE ${keywords[0] || "THE MOMENT"}`),
        narration: `Shadows shift across the skyline as tension rises before the breakthrough arrives.`,
        visualPrompt: `medium tracking shot focusing on main subject of ${topic}, dynamic depth`,
      },
      {
        badge: "SCENE 03 · TURN",
        headline: toHeadlineCase(`${keywords[1] || "SPARK"} IGNITES`),
        narration: `A sudden surge of light cuts through the dark, changing everything in an instant.`,
        visualPrompt: `close-up dramatic action shot of ${topic}, intense rim lighting and particles`,
      },
      {
        badge: "SCENE 04 · CLIMAX",
        headline: toHeadlineCase(`${keywords[2] || "PURE"} CINEMA`),
        narration: `Motion, energy, and sound collide into one unforgettable visual crescendo.`,
        visualPrompt: `epic heroic climax frame of ${topic}, sweeping dynamic angle`,
      },
      {
        badge: "SCENE 05 · OUTRO",
        headline: "SHARE & FOLLOW",
        narration: isHindiHinglish
          ? "Agar video pasand aaya toh save karo aur next topic comment karo!"
          : "Save this creation and drop your next prompt in the comments below!",
        visualPrompt: `calm atmospheric aftermath of ${topic}, glowing embers fading into twilight`,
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
 * Generates an AI-directed multi-shot storyboard using a free anonymous OpenAI-compatible
 * text endpoint (no user key required), with instant fallback to the deterministic engine.
 */
export async function generateStoryboardAuto(
  options: AgentPromptOptions,
  customAuth?: { endpointUrl?: string; apiKey?: string; model?: string }
): Promise<{ scenes: VideoScene[]; engineUsed: string }> {
  const targetShots = options.targetDurationSec === 15 ? 4 : options.targetDurationSec === 30 ? 5 : 6;
  const endpointUrl = customAuth?.apiKey?.trim() && customAuth.endpointUrl?.trim()
    ? customAuth.endpointUrl.trim()
    : "https://text.pollinations.ai/openai";
  const model = customAuth?.apiKey?.trim() && customAuth.model?.trim()
    ? customAuth.model.trim()
    : "openai-fast";

  const systemPrompt =
    "You are an elite Chinese Cinema & Viral Shorts Director (Seedance style). Return ONLY a raw JSON array (no markdown fences) of objects: " +
    `[{"badge":"SCENE 01","headline":"3-4 PUNCHY WORDS","narration":"Natural 9-14 word caption matching prompt language.","visualPrompt":"Detailed vivid visual scene description with camera angle & lighting, no text in image.","durationSec":6}]. ` +
    `Create ${targetShots} connected scenes totaling ~${options.targetDurationSec}s.`;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 14000);

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (customAuth?.apiKey?.trim()) {
      headers.Authorization = `Bearer ${customAuth.apiKey.trim()}`;
    }

    const res = await fetch(endpointUrl, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.75,
        jsonMode: true,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Prompt: ${options.prompt}\nFormat: ${options.format}\nCinema Style: ${options.cinemaStyle}\nTotal Duration: ${options.targetDurationSec}s`,
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawContent: string = data?.choices?.[0]?.message?.content || "";
    const jsonSliceMatch = rawContent.match(/\[[\s\S]*\]/);
    const parsed = JSON.parse(jsonSliceMatch ? jsonSliceMatch[0] : rawContent.replace(/```json|```/gi, "").trim());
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
        durationSec: Math.max(2, Math.min(12, Number(item.durationSec) || 6)),
        backdrop: BACKDROPS[idx % BACKDROPS.length],
        camera: CAMERAS[idx % CAMERAS.length],
        primaryColor: colors.primary,
        accentColor: colors.accent,
        imageUrl: null,
      };
    });

    return {
      scenes,
      engineUsed: customAuth?.apiKey?.trim() ? `Custom AI (${model})` : "Neural Director Engine",
    };
  } catch {
    return {
      scenes: generateStoryboardFromPrompt(options),
      engineUsed: "Instant Local Director",
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Fetches a free anonymous AI-generated scene frame as a same-origin blob URL
 * so HTML5 <canvas> and MediaRecorder export never hit CORS taint issues.
 */
export async function fetchSceneVisualBlobUrl(params: {
  visualPrompt: string;
  cinemaStyle: CinemaStyle;
  width: number;
  height: number;
  seed?: number;
}): Promise<string | null> {
  if (params.cinemaStyle === "motion-minimal") return null;

  const styleTags = CINEMA_STYLE_SUFFIX[params.cinemaStyle];
  const fullPrompt = `${params.visualPrompt}, ${styleTags}, no watermark, no text, clean frame`;
  const seed = params.seed ?? Math.floor(Math.random() * 999999);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    fullPrompt
  )}?width=${params.width}&height=${params.height}&nologo=true&seed=${seed}`;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 22000);

  try {
    const res = await fetch(url, { method: "GET", signal: controller.signal });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/") || blob.size < 1024) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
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
