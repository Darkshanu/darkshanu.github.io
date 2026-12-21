import { askFreeChineseAi } from "@/lib/freeAiClient";
import {
  AspectKey,
  BackdropStyle,
  CameraMove,
  CinemaStyle,
  MoodPreset,
  VideoFormat,
  VideoScene,
  enrichScenesWithRealVisuals,
  enrichScenesWithVoiceover,
  fetchSceneVisualBlobUrl,
  generateStoryboardAuto,
} from "@/lib/videoAgentEngine";
import { ASPECT_MAP } from "@/lib/videoCanvasRenderer";

export type VideoDirectorIntent =
  | "create_video"
  | "rewrite_captions"
  | "add_climax_scene"
  | "reroll_all_visuals"
  | "reroll_selected_visual"
  | "add_voiceover"
  | "adjust_pacing_style"
  | "seo_kit"
  | "export_webm";

export interface VideoDirectorStep {
  id: string;
  label: string;
  status: "running" | "done" | "error";
}

export interface VideoSeoKit {
  title: string;
  hook: string;
  description: string;
  hashtags: string[];
  rawText: string;
}

export interface VideoAgentCommandContext {
  instruction: string;
  currentPrompt: string;
  format: VideoFormat;
  cinemaStyle: CinemaStyle;
  targetDuration: 15 | 30 | 45;
  mood: MoodPreset;
  bpm: number;
  scenes: VideoScene[];
  selectedSceneId: string;
}

export interface VideoAgentCommandOutput {
  intent: VideoDirectorIntent;
  reply: string;
  steps: VideoDirectorStep[];
  nextPrompt?: string;
  nextFormat?: VideoFormat;
  nextAspect?: AspectKey;
  nextCinemaStyle?: CinemaStyle;
  nextTargetDuration?: 15 | 30 | 45;
  nextMood?: MoodPreset;
  nextBpm?: number;
  nextScenes?: VideoScene[];
  nextSelectedId?: string;
  enableVoicePreview?: boolean;
  triggerExportWebm?: boolean;
  seoKit?: VideoSeoKit;
}

export const VIDEO_AGENT_QUICK_MISSIONS: Array<{
  label: string;
  command: string;
}> = [
  {
    label: "Viral Hinglish Script",
    command: "Saari captions aur headlines ko viral Hinglish + punchy hooks me rewrite karo aur voiceover sync karo",
  },
  {
    label: "Re-Render AI Visuals",
    command: "Sabhi scenes ke liye naye ultra realistic AI visuals dubara render karo",
  },
  {
    label: "Voiceover All Shots",
    command: "Sabhi scenes ke liye natural neural AI voiceover add aur sync karo",
  },
  {
    label: "+ Twist Climax Shot",
    command: "Ek dramatic climax twist aur viral subscribe CTA shot timeline me add karo",
  },
  {
    label: "Fast Cuts + Neon",
    command: "Video ko high energy fast-paced neon cuts me badlo (138 BPM, punchy cameras)",
  },
  {
    label: "YouTube/Reels SEO Kit",
    command: "Is video ke liye viral YouTube Shorts & Instagram Reels title, hook, description aur hashtags banao",
  },
];

function extractOverrides(instruction: string): {
  format?: VideoFormat;
  aspect?: AspectKey;
  cinemaStyle?: CinemaStyle;
  duration?: 15 | 30 | 45;
  mood?: MoodPreset;
  bpm?: number;
} {
  const lower = instruction.toLowerCase();

  let format: VideoFormat | undefined;
  let aspect: AspectKey | undefined;
  if (/\b(16:9|youtube|landscape|widescreen)\b/i.test(lower)) {
    format = "explainer";
    aspect = "16:9";
  } else if (/\b(1:1|square|promo|post)\b/i.test(lower)) {
    format = "promo";
    aspect = "1:1";
  } else if (/\b(9:16|reel|reels|short|shorts|tiktok|vertical)\b/i.test(lower)) {
    format = "reels-shorts";
    aspect = "9:16";
  }

  let cinemaStyle: CinemaStyle | undefined;
  if (/\b(donghua|anime|3d anime|spirit|cultivation)\b/i.test(lower)) {
    cinemaStyle = "donghua-anime";
  } else if (/\b(minimal|vector|motion graphic|kinetic)\b/i.test(lower)) {
    cinemaStyle = "motion-minimal";
  } else if (/\b(cyberpunk|cyber|2099|neon style)\b/i.test(lower)) {
    cinemaStyle = "cyber-neon";
  } else if (/\b(photoreal|real|realistic|seedance|cinematic|cinema)\b/i.test(lower)) {
    cinemaStyle = "seedance-photoreal";
  }

  let duration: 15 | 30 | 45 | undefined;
  if (/\b15\s*(s|sec|seconds)?\b/i.test(lower)) duration = 15;
  else if (/\b45\s*(s|sec|seconds)?\b/i.test(lower)) duration = 45;
  else if (/\b30\s*(s|sec|seconds)?\b/i.test(lower)) duration = 30;

  let mood: MoodPreset | undefined;
  let bpm: number | undefined;
  if (/\b(high energy|energy|fast|tez|action|intense|punchy|hype)\b/i.test(lower)) {
    mood = "high-energy";
    bpm = 138;
  } else if (/\b(warm|story|emotional|gold|golden|dramatic)\b/i.test(lower)) {
    mood = "creator-warm";
    bpm = 110;
  } else if (/\b(clean|minimal|corporate|tech|pro)\b/i.test(lower)) {
    mood = "minimal-pro";
    bpm = 116;
  } else if (/\b(neon|synth|cyber)\b/i.test(lower)) {
    mood = "cyber-neon";
    bpm = 126;
  }

  const explicitBpm = lower.match(/\b(\d{2,3})\s*bpm\b/i);
  if (explicitBpm) {
    const val = Number(explicitBpm[1]);
    if (val >= 60 && val <= 180) bpm = val;
  }

  return { format, aspect, cinemaStyle, duration, mood, bpm };
}

function classifyIntent(instruction: string): VideoDirectorIntent {
  const lower = instruction.toLowerCase();

  if (/\b(export|download|save)\b.*\b(video|webm|reel|file)\b/i.test(lower) || /\bwebm\b/i.test(lower)) {
    return "export_webm";
  }
  if (/\b(seo|title|tag|tags|hashtag|hashtags|description|caption pack|viral kit|metadata)\b/i.test(lower)) {
    return "seo_kit";
  }
  if (
    (/\b(this|selected|current|ye|is)\s+(shot|scene|frame|image|photo)\b/i.test(lower) &&
      /\b(change|replace|new|reroll|badlo|dubara|regen|fresh|generate)\b/i.test(lower)) ||
    /\bnew ai frame\b/i.test(lower)
  ) {
    return "reroll_selected_visual";
  }
  if (/\b(add|append|extend|jodo|jod|extra|naya)\b.*\b(shot|scene|climax|ending|outro|twist|cta|hook)\b/i.test(lower)) {
    return "add_climax_scene";
  }
  if (
    /\b(rewrite|hinglish|hindi|punchy|dramatic|viral|badlo|improve)\b.*\b(script|caption|captions|hook|hooks|dialogue|line|lines|text)\b/i.test(
      lower
    ) ||
    /\b(caption|script|hook|dialogue)\b.*\b(hinglish|hindi|english|viral|punchy|rewrite|improve|change|badlo)\b/i.test(lower)
  ) {
    return "rewrite_captions";
  }
  if (
    /\b(visual|visuals|image|images|photo|frames|scenes)\b.*\b(dubara|regen|re-render|rerender|refresh|naye|ultra|realistic|change)\b/i.test(
      lower
    ) ||
    /\b(re-render|rerender|dubara)\b.*\b(visual|visuals|scene|scenes|image|images|frame|frames)\b/i.test(lower)
  ) {
    return "reroll_all_visuals";
  }
  if (
    /\b(voice|voiceover|awaaz|audio|narrat|bolna)\b/i.test(lower) &&
    !/\b(banao|create|make|generate|story|kahani)\b.*\b(video|reel|short|trailer)\b/i.test(lower)
  ) {
    return "add_voiceover";
  }
  if (
    /\b(fast|speed|pacing|bpm|cuts|cut|mood|style|aspect|16:9|9:16|1:1|youtube|square|donghua|anime|neon|high energy)\b/i.test(
      lower
    ) &&
    !/\b(story|kahani|about|par ek video|banao video|make a video|create a video)\b/i.test(lower) &&
    instruction.split(/\s+/).length <= 15
  ) {
    return "adjust_pacing_style";
  }
  return "create_video";
}

function getFormatAspect(format: VideoFormat): AspectKey {
  if (format === "reels-shorts") return "9:16";
  if (format === "explainer") return "16:9";
  return "1:1";
}

function parseJsonObject<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/```json|```/gi, "").trim();
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(objMatch ? objMatch[0] : cleaned);
    return parsed && typeof parsed === "object" ? (parsed as T) : null;
  } catch {
    return null;
  }
}

function parseJsonArray<T>(raw: string): T[] | null {
  try {
    const cleaned = raw.replace(/```json|```/gi, "").trim();
    const arrMatch = cleaned.match(/\[[\s\S]*\]/);
    const parsed = JSON.parse(arrMatch ? arrMatch[0] : cleaned);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

export async function runVideoDirectorAgent(
  ctx: VideoAgentCommandContext,
  onProgress?: (steps: VideoDirectorStep[], statusText: string) => void
): Promise<VideoAgentCommandOutput> {
  const instruction = ctx.instruction.trim();
  const intent = classifyIntent(instruction);
  const overrides = extractOverrides(instruction);

  const nextFormat = overrides.format ?? ctx.format;
  const nextAspect = overrides.aspect ?? getFormatAspect(nextFormat);
  const nextCinemaStyle = overrides.cinemaStyle ?? ctx.cinemaStyle;
  const nextDuration = overrides.duration ?? ctx.targetDuration;
  const nextMood = overrides.mood ?? ctx.mood;
  const nextBpm = overrides.bpm ?? ctx.bpm;
  const targetDims = ASPECT_MAP[nextAspect];

  const steps: VideoDirectorStep[] = [];
  const pushStep = (id: string, label: string, status: VideoDirectorStep["status"] = "running") => {
    const idx = steps.findIndex((s) => s.id === id);
    if (idx >= 0) steps[idx] = { id, label, status };
    else steps.push({ id, label, status });
    onProgress?.([...steps], label);
  };

  pushStep("analyze", "Analysing Video Timeline & Mission", "done");

  if (intent === "export_webm") {
    pushStep("export", "Starting 30fps .WebM + Audio Export", "done");
    return {
      intent,
      steps,
      triggerExportWebm: true,
      reply: "Export started! 30fps video AI visuals, karaoke captions aur synced voiceover ke saath `.webm` me render ho raha hai.",
    };
  }

  if (intent === "seo_kit") {
    pushStep("seo", "Crafting Viral Title, Hook & Hashtags", "running");
    const scriptDigest = ctx.scenes.map((s) => `${s.headline}: ${s.narration}`).join(" | ");
    let kit: VideoSeoKit | undefined;

    try {
      const res = await Promise.race([
        askFreeChineseAi({
          model: "openai-fast",
          temperature: 0.7,
          timeoutMs: 12000,
          messages: [
            {
              role: "system",
              content:
                'Return ONLY raw JSON: {"title":"viral catchy title <= 70 chars","hook":"3-sec opening spoken/pinned hook","description":"2-sentence engaging YouTube/Instagram caption with CTA","hashtags":["#AI","#Reels",...8-10 relevant tags]}. Match language/vibe of user request.',
            },
            {
              role: "user",
              content: `Video Topic: ${ctx.currentPrompt}\nScript: ${scriptDigest}\nUser Instruction: ${instruction}`,
            },
          ],
        }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 12500)),
      ]);

      const parsed = parseJsonObject<Partial<VideoSeoKit>>(res.answer || res.text || "");
      if (parsed?.title && parsed?.description) {
        const hashtags = Array.isArray(parsed.hashtags)
          ? parsed.hashtags.map((h) => (String(h).startsWith("#") ? String(h) : `#${String(h).replace(/\s+/g, "")}`)).slice(0, 12)
          : ["#AIVideo", "#Shorts", "#Reels", "#ViralAI", "#DarkshanuAI"];
        const title = String(parsed.title).trim();
        const hook = String(parsed.hook || ctx.scenes[0]?.narration || title).trim();
        const description = String(parsed.description).trim();
        kit = {
          title,
          hook,
          description,
          hashtags,
          rawText: `TITLE:\n${title}\n\nOPENING HOOK:\n${hook}\n\nDESCRIPTION:\n${description}\n\nHASHTAGS:\n${hashtags.join(" ")}`,
        };
      }
    } catch {
      // Fallback kit built below
    }

    if (!kit) {
      const cleanTopic = ctx.currentPrompt.slice(0, 58).trim() || "AI Cinema Story";
      const title = `${cleanTopic} 🔥 (Wait For The Ending!)`;
      const hook = ctx.scenes[0]?.narration || "Last frame miss mat karna — dekho AI kya bana sakta hai!";
      const description = `${cleanTopic} — Built with Darkshanu 1-Prompt AI Video Studio with synced neural voiceover & dynamic cinema shots. Save & share with a creator friend!`;
      const hashtags = [
        "#AIVideo",
        "#ReelsIndia",
        "#YouTubeShorts",
        "#AICinema",
        "#TrendingReels",
        "#PromptEngineering",
        "#ViralVideo",
        "#DarkshanuStudio",
      ];
      kit = {
        title,
        hook,
        description,
        hashtags,
        rawText: `TITLE:\n${title}\n\nOPENING HOOK:\n${hook}\n\nDESCRIPTION:\n${description}\n\nHASHTAGS:\n${hashtags.join(" ")}`,
      };
    }

    pushStep("seo", "Crafting Viral Title, Hook & Hashtags", "done");
    return {
      intent,
      steps,
      seoKit: kit,
      reply: "Aapka **YouTube Shorts & Instagram Reels Viral Kit** ready hai! Copy karke direct upload ke saath paste kar sakte hain.",
    };
  }

  if (intent === "reroll_selected_visual") {
    const selected = ctx.scenes.find((s) => s.id === ctx.selectedSceneId) || ctx.scenes[0];
    if (!selected) {
      return { intent, steps, reply: "Koi active shot select nahi hai." };
    }
    pushStep("visual", `Rendering Fresh AI Frame (${selected.badge})`, "running");
    const styleToUse = nextCinemaStyle === "motion-minimal" ? "seedance-photoreal" : nextCinemaStyle;
    const blobUrl = await fetchSceneVisualBlobUrl({
      visualPrompt: `${selected.visualPrompt || selected.headline}, ${instruction}`,
      cinemaStyle: styleToUse,
      width: targetDims.w,
      height: targetDims.h,
      seed: Date.now(),
    });
    pushStep("visual", `Rendered AI Frame (${selected.badge})`, "done");

    if (!blobUrl) {
      return {
        intent,
        steps,
        reply: "Visual server abhi busy hai, existing frame rakha gaya hai.",
      };
    }

    const nextScenes = ctx.scenes.map((s) => (s.id === selected.id ? { ...s, imageUrl: blobUrl } : s));
    return {
      intent,
      steps,
      nextScenes,
      nextSelectedId: selected.id,
      reply: `Shot **${selected.badge}** ke liye naya custom AI visual frame generate aur update kar diya gaya hai!`,
    };
  }

  if (intent === "reroll_all_visuals") {
    pushStep("visuals", `Re-Rendering ${ctx.scenes.length} AI Scenes`, "running");
    const styleToUse = nextCinemaStyle === "motion-minimal" ? "seedance-photoreal" : nextCinemaStyle;
    const updatedVisuals = await enrichScenesWithRealVisuals({
      scenes: ctx.scenes,
      topicPrompt: ctx.currentPrompt,
      cinemaStyle: styleToUse,
      width: targetDims.w,
      height: targetDims.h,
      onProgress: (msg) => pushStep("visuals", msg, "running"),
    });
    const merged = updatedVisuals.map((sc, idx) => ({
      ...sc,
      voiceUrl: ctx.scenes[idx]?.voiceUrl ?? null,
    }));
    pushStep("visuals", `Re-Rendered ${merged.length} AI Scenes`, "done");
    return {
      intent,
      steps,
      nextCinemaStyle: styleToUse,
      nextScenes: merged,
      reply: `Sabhi **${merged.length} scenes** ke visuals naye ultra-realistic AI artwork se upgrade ho gaye (aapka script aur voiceover safe hai)!`,
    };
  }

  if (intent === "add_voiceover") {
    pushStep("voice", `Generating Neural AI Voiceover (${ctx.scenes.length} shots)`, "running");
    const voiced = await enrichScenesWithVoiceover(ctx.scenes, ctx.currentPrompt, (msg) =>
      pushStep("voice", msg, "running")
    );
    pushStep("voice", `Synced ${voiced.filter((s) => Boolean(s.voiceUrl)).length}/${voiced.length} Voice Clips`, "done");
    return {
      intent,
      steps,
      nextScenes: voiced,
      enableVoicePreview: true,
      reply: `Done! Timeline ke sabhi **${voiced.length} shots** par AI voiceover sync kar diya aur Voice preview ON kar diya hai.`,
    };
  }

  if (intent === "adjust_pacing_style") {
    pushStep("style", "Applying Camera Pacing & Style Cuts", "running");
    const isFast = /\b(fast|speed|tez|cuts|energy|punchy|hype|138|140)\b/i.test(instruction);
    const dynamicCameras: CameraMove[] = isFast
      ? ["shake-impact", "zoom-in", "pan-right", "shake-impact", "pan-left"]
      : ["zoom-in", "pan-left", "zoom-out", "pan-right"];
    const dynamicBackdrops: BackdropStyle[] =
      nextMood === "high-energy"
        ? ["cyber-grid", "liquid-neon", "geometric-pulse", "aurora"]
        : ["aurora", "noir-spotlight", "liquid-neon", "cyber-grid"];

    const tunedScenes = ctx.scenes.map((sc, idx) => ({
      ...sc,
      camera: dynamicCameras[idx % dynamicCameras.length],
      backdrop: dynamicBackdrops[idx % dynamicBackdrops.length],
      durationSec: isFast ? Math.max(2, Math.min(4, sc.durationSec - 1)) : sc.durationSec,
    }));
    pushStep("style", "Applied Cinema Pacing & Camera Cuts", "done");

    return {
      intent,
      steps,
      nextFormat,
      nextAspect,
      nextCinemaStyle,
      nextMood,
      nextBpm: isFast ? Math.max(134, nextBpm) : nextBpm,
      nextScenes: tunedScenes,
      reply: `Studio updated: **${nextAspect}**, **${nextCinemaStyle}**, **${nextMood}** (${isFast ? Math.max(134, nextBpm) : nextBpm} BPM) aur dynamic camera transitions apply kar diye hain!`,
    };
  }

  if (intent === "add_climax_scene") {
    pushStep("write", "Writing Climax / Twist Scene", "running");
    const nextNum = ctx.scenes.length + 1;
    let draft = {
      badge: `SCENE 0${nextNum} · CLIMAX`,
      headline: "UNEXPECTED TWIST",
      narration: "Aur asli kahani yahan shuru hoti hai — abhi save aur follow karo!",
      visualPrompt: `dramatic climactic ultra detailed wide shot inspired by ${ctx.currentPrompt}, lightning glow, cinematic lens flare`,
      durationSec: 4,
    };

    try {
      const res = await Promise.race([
        askFreeChineseAi({
          model: "openai-fast",
          temperature: 0.78,
          timeoutMs: 11000,
          messages: [
            {
              role: "system",
              content:
                'Return ONLY a single raw JSON object: {"badge":"SCENE XX · CLIMAX","headline":"2-3 PUNCHY WORDS","narration":"Exciting 8-12 word climax/twist or CTA voiceover line matching user language (Hinglish if requested).","visualPrompt":"14-18 word vivid English AI visual prompt matching topic, zero text","durationSec":4}',
            },
            {
              role: "user",
              content: `Existing scenes:\n${ctx.scenes.map((s) => `${s.badge}: ${s.narration}`).join("\n")}\n\nRequest: ${instruction}`,
            },
          ],
        }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 11500)),
      ]);
      const parsed = parseJsonObject<Partial<typeof draft>>(res.answer || res.text || "");
      if (parsed?.headline && parsed?.narration) {
        draft = {
          badge: String(parsed.badge || `SCENE 0${nextNum} · CLIMAX`).toUpperCase().slice(0, 22),
          headline: String(parsed.headline).toUpperCase().slice(0, 34),
          narration: String(parsed.narration).trim(),
          visualPrompt: String(parsed.visualPrompt || draft.visualPrompt).trim(),
          durationSec: Math.max(3, Math.min(8, Number(parsed.durationSec) || 4)),
        };
      }
    } catch {
      // keep fallback climax scene
    }
    pushStep("write", `Drafted ${draft.badge}`, "done");

    pushStep("visual", "Rendering AI Artwork for Climax Shot", "running");
    const lastColors = ctx.scenes[ctx.scenes.length - 1];
    const newSceneId = `climax-${Date.now()}`;
    const styleToUse = nextCinemaStyle === "motion-minimal" ? "seedance-photoreal" : nextCinemaStyle;
    const visualUrl = await fetchSceneVisualBlobUrl({
      visualPrompt: draft.visualPrompt,
      cinemaStyle: styleToUse,
      width: targetDims.w,
      height: targetDims.h,
      seed: Date.now() + 99,
    });
    pushStep("visual", "Rendered AI Climax Artwork", "done");

    const baseScene: VideoScene = {
      id: newSceneId,
      badge: draft.badge,
      headline: draft.headline,
      narration: draft.narration,
      visualPrompt: draft.visualPrompt,
      durationSec: draft.durationSec,
      backdrop: "liquid-neon",
      camera: "shake-impact",
      primaryColor: lastColors?.primaryColor || "#ec4899",
      accentColor: lastColors?.accentColor || "#22d3ee",
      imageUrl: visualUrl,
      voiceUrl: null,
    };

    pushStep("voice", "Synthesizing Voiceover for New Shot", "running");
    const voiced = await enrichScenesWithVoiceover([baseScene], ctx.currentPrompt);
    const finalNewScene = voiced[0] || baseScene;
    pushStep("voice", "Synced Climax Voiceover", "done");

    return {
      intent,
      steps,
      nextScenes: [...ctx.scenes, finalNewScene],
      nextSelectedId: finalNewScene.id,
      enableVoicePreview: true,
      reply: `Naya climax shot **${finalNewScene.badge}** timeline ke end me add ho gaya hai — AI image aur voiceover ke saath!`,
    };
  }

  if (intent === "rewrite_captions") {
    pushStep("rewrite", `Rewriting ${ctx.scenes.length} Shots with AI Director`, "running");
    const prefersHinglish = /\b(hinglish|hindi)\b/i.test(instruction);
    let updatedScenes = [...ctx.scenes];

    try {
      const res = await Promise.race([
        askFreeChineseAi({
          model: "deepseek",
          temperature: 0.75,
          timeoutMs: 14000,
          messages: [
            {
              role: "system",
              content:
                'Rewrite the existing video shots to match the user request. Keep the exact array length and return ONLY raw JSON array: [{"headline":"2-3 PUNCHY WORDS","narration":"7-12 word high-retention spoken voiceover caption matching requested language/tone"}].',
            },
            {
              role: "user",
              content: `Topic: ${ctx.currentPrompt}\nUser Request: ${instruction}\nShots (${ctx.scenes.length}):\n${JSON.stringify(
                ctx.scenes.map((s) => ({ badge: s.badge, headline: s.headline, narration: s.narration }))
              )}`,
            },
          ],
        }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 14500)),
      ]);

      const parsed = parseJsonArray<{ headline?: string; narration?: string }>(res.answer || res.text || "");
      if (parsed && parsed.length > 0) {
        updatedScenes = ctx.scenes.map((sc, idx) => ({
          ...sc,
          headline: parsed[idx]?.headline ? String(parsed[idx].headline).toUpperCase().slice(0, 34) : sc.headline,
          narration: parsed[idx]?.narration ? String(parsed[idx].narration).trim() : sc.narration,
        }));
      } else {
        throw new Error("invalid array");
      }
    } catch {
      updatedScenes = ctx.scenes.map((sc, idx) => ({
        ...sc,
        narration: prefersHinglish
          ? idx === 0
            ? "Ruko! Ye secret miss kiya toh baad me pachtaoge!"
            : idx === ctx.scenes.length - 1
              ? "Abhi save karo aur apne doston ko share karo!"
              : `${sc.headline} — har ek second pure goosebumps hai!`
          : sc.narration,
      }));
    }
    pushStep("rewrite", `Rewrote ${updatedScenes.length} Viral Captions`, "done");

    pushStep("voice", "Syncing Updated Voiceover Clips", "running");
    const voiced = await enrichScenesWithVoiceover(updatedScenes, ctx.currentPrompt, (m) =>
      pushStep("voice", m, "running")
    );
    pushStep("voice", "Synced Updated Voiceover Clips", "done");

    return {
      intent,
      steps,
      nextScenes: voiced,
      enableVoicePreview: true,
      reply: `Saare **${voiced.length} scenes** ke hooks, headlines aur voiceover rewrite + sync ho gaye (existing visuals preserve kiye gaye hain)!`,
    };
  }

  // Default: full autonomous end-to-end video creation from prompt
  pushStep("script", `Writing ${nextDuration}s Multi-Shot Cinema Script`, "running");
  const { scenes: draftedScenes, engineUsed } = await generateStoryboardAuto({
    prompt: instruction,
    format: nextFormat,
    targetDurationSec: nextDuration,
    mood: nextMood,
    cinemaStyle: nextCinemaStyle,
  });
  pushStep("script", `Drafted ${draftedScenes.length} Shots (${engineUsed})`, "done");

  pushStep("visuals", "Rendering AI Cinema Scenes", "running");
  pushStep("voice", "Generating Neural Voiceover", "running");

  const [visualScenes, voicedScenes] = await Promise.all([
    nextCinemaStyle === "motion-minimal"
      ? Promise.resolve(draftedScenes)
      : enrichScenesWithRealVisuals({
          scenes: draftedScenes,
          topicPrompt: instruction,
          cinemaStyle: nextCinemaStyle,
          width: targetDims.w,
          height: targetDims.h,
          onProgress: (msg) => pushStep("visuals", msg, "running"),
        }),
    enrichScenesWithVoiceover(draftedScenes, instruction, (msg) => pushStep("voice", msg, "running")),
  ]);

  const mergedScenes = visualScenes.map((sc, idx) => ({
    ...sc,
    voiceUrl: voicedScenes[idx]?.voiceUrl ?? null,
  }));

  const visualHits = mergedScenes.filter((s) => Boolean(s.imageUrl)).length;
  const voiceHits = mergedScenes.filter((s) => Boolean(s.voiceUrl)).length;

  pushStep("visuals", `Ready: ${visualHits}/${mergedScenes.length} AI Scenes`, "done");
  pushStep("voice", `Ready: ${voiceHits}/${mergedScenes.length} Voice Clips`, "done");

  return {
    intent: "create_video",
    steps,
    nextPrompt: instruction,
    nextFormat,
    nextAspect,
    nextCinemaStyle,
    nextTargetDuration: nextDuration,
    nextMood,
    nextBpm,
    nextScenes: mergedScenes,
    nextSelectedId: mergedScenes[0]?.id,
    enableVoicePreview: true,
    reply: `Full Video Ready! **${mergedScenes.length} shots**, **${visualHits} AI scenes**, aur **${voiceHits} voiceover clips** (${engineUsed}). Play dabakar preview dekho ya Export .WebM karo!`,
  };
}
