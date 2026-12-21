import { askFreeChineseAi, ChatTurn, FreeAiModelId } from "@/lib/freeAiClient";
import { onlineUtilities } from "@/data/onlineUtilities";
import type { AspectKey, CinemaStyle, MoodPreset } from "@/lib/videoAgentEngine";

export type AgentStepStatus = "pending" | "running" | "done";

export interface AgentStep {
  id: string;
  label: string;
  toolName: string;
  status: AgentStepStatus;
}

export interface AgentArtifact {
  id: string;
  title: string;
  badge: string;
  kind: "code" | "text" | "json" | "keyvalue";
  content: string;
  lang?: string;
  pairs?: Array<{ label: string; value: string }>;
}

export interface AgentToolSuggestion {
  id: string;
  name: string;
  category: string;
  description: string;
  href: string;
}

export interface AgentRunResult {
  summary: string;
  thinking?: string;
  steps: AgentStep[];
  artifacts: AgentArtifact[];
  suggestedTools: AgentToolSuggestion[];
  shouldGenerateImage?: {
    prompt: string;
    width: number;
    height: number;
  };
  shouldGenerateVideo?: {
    prompt: string;
    aspect: AspectKey;
    mood: MoodPreset;
    cinemaStyle: CinemaStyle;
    targetDurationSec: 15 | 30 | 45;
  };
}

function generateSecurePassword(length = 16): string {
  const safeLen = Math.max(8, Math.min(64, length));
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*-_";
  const bytes = new Uint8Array(safeLen);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < safeLen; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function generateUuidV4(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function computeDigestHex(algorithm: "SHA-256" | "SHA-1", input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function base64ToUtf8(b64: string): string {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function extractTargetPayload(prompt: string): string {
  const codeBlock = prompt.match(/```(?:\w+)?\n([\s\S]*?)```/);
  if (codeBlock?.[1]) return codeBlock[1].trim();
  const quoted = prompt.match(/["'`]([^"'`]{3,})["'`]/);
  if (quoted?.[1]) return quoted[1].trim();
  const colonIdx = prompt.indexOf(":");
  if (colonIdx >= 0 && prompt.length - colonIdx > 4) {
    return prompt.slice(colonIdx + 1).trim();
  }
  return prompt.trim();
}

function tryFormatJsonFromPrompt(prompt: string): {
  pretty: string;
  minified: string;
  summary: string;
} | null {
  const objStart = prompt.indexOf("{");
  const arrStart = prompt.indexOf("[");
  const candidates: string[] = [];
  if (objStart >= 0) {
    const objEnd = prompt.lastIndexOf("}");
    if (objEnd > objStart) candidates.push(prompt.slice(objStart, objEnd + 1));
  }
  if (arrStart >= 0) {
    const arrEnd = prompt.lastIndexOf("]");
    if (arrEnd > arrStart) candidates.push(prompt.slice(arrStart, arrEnd + 1));
  }
  for (const raw of candidates) {
    try {
      const parsed = JSON.parse(raw);
      const pretty = JSON.stringify(parsed, null, 2);
      const minified = JSON.stringify(parsed);
      const count = Array.isArray(parsed)
        ? `${parsed.length} items`
        : `${Object.keys(parsed as Record<string, unknown>).length} top-level keys`;
      return { pretty, minified, summary: `Valid JSON (${count}, ${minified.length} bytes)` };
    } catch {
      // Try gentle quote / trailing comma repair
      try {
        const repaired = raw
          .replace(/,\s*([}\]])/g, "$1")
          .replace(/(['"])?([a-zA-Z0-9_]+)\1\s*:/g, '"$2":')
          .replace(/'([^']*)'/g, '"$1"');
        const parsed = JSON.parse(repaired);
        const pretty = JSON.stringify(parsed, null, 2);
        const minified = JSON.stringify(parsed);
        return {
          pretty,
          minified,
          summary: `Repaired & Formatted Valid JSON (${minified.length} bytes)`,
        };
      } catch {
        // Ignore unparseable candidate
      }
    }
  }
  return null;
}

function toSeoSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/\b(seo|slug|meta|tags?|html|generator|generate|create|make|banao|ka|ki|ke|for)\b/gi, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "darkshanu-ai-tool"
  );
}

export function matchSiteTools(prompt: string, limit = 3): AgentToolSuggestion[] {
  const q = prompt.toLowerCase();
  const terms = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const synonyms: Record<string, string[]> = {
    pdf: ["pdf-merge-split", "pdf-metadata", "text-to-pdf"],
    compress: ["image-compressor"],
    resize: ["image-compressor"],
    webp: ["image-format", "image-compressor"],
    jpg: ["image-format"],
    png: ["image-format"],
    gradient: ["color-gradient"],
    color: ["color-gradient"],
    wallet: ["evm-wallet-auditor"],
    crypto: ["evm-wallet-auditor", "hash-generator"],
    injective: ["evm-wallet-auditor"],
    ethereum: ["evm-wallet-auditor"],
    shader: ["shader-backdrop-lab"],
    webgl: ["shader-backdrop-lab"],
    spring: ["spring-physics-studio"],
    animation: ["spring-physics-studio", "kinetic-svg-generator", "ai-video-studio"],
    svg: ["kinetic-svg-generator"],
    hinglish: ["ai-translator-writer", "deepseek-reasoner"],
    translate: ["ai-translator-writer"],
    seo: ["meta-generator", "robots-generator", "slug-generator"],
    meta: ["meta-generator"],
    robots: ["robots-generator"],
    slug: ["slug-generator"],
    diff: ["diff-checker"],
    compare: ["diff-checker"],
    token: ["prompt-token-estimator"],
    rag: ["rag-chunker"],
    chunk: ["rag-chunker"],
    uuid: ["uuid-generator"],
    password: ["password-generator"],
    hash: ["hash-generator"],
    sha256: ["hash-generator"],
    json: ["json-formatter"],
    base64: ["base64-converter"],
    url: ["url-encoder-decoder"],
    html: ["html-encoder-decoder"],
    video: ["ai-video-studio"],
    reel: ["ai-video-studio"],
    image: ["ai-image-studio"],
    poster: ["ai-image-studio"],
  };

  const scores = new Map<string, number>();

  for (const t of terms) {
    const boosts = synonyms[t];
    if (boosts) {
      boosts.forEach((id, idx) => {
        scores.set(id, (scores.get(id) ?? 0) + (12 - idx * 2));
      });
    }
  }

  for (const tool of onlineUtilities) {
    const hay = `${tool.name} ${tool.category} ${tool.description} ${tool.slug}`.toLowerCase();
    let score = scores.get(tool.id) ?? 0;
    for (const t of terms) {
      if (hay.includes(t)) score += 3;
    }
    if (score > 0) scores.set(tool.id, score);
  }

  return [...onlineUtilities]
    .map((tool) => ({ tool, score: scores.get(tool.id) ?? 0 }))
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ tool }) => ({
      id: tool.id,
      name: tool.name,
      category: tool.category,
      description: tool.description,
      href: `/tools/${tool.categorySlug}/${tool.slug}/`,
    }));
}

export async function runSuperAgent(params: {
  prompt: string;
  history?: ChatTurn[];
  forceVideo?: boolean;
  forceImage?: boolean;
  forceCode?: boolean;
  onStepsUpdate?: (steps: AgentStep[]) => void;
}): Promise<AgentRunResult> {
  const { prompt, history = [], onStepsUpdate } = params;
  const p = prompt.toLowerCase();

  const wantsPassword =
    /\b(password|passkey|secret\s*key|api\s*key|pin\s*banao|strong\s*pass)\b/i.test(p);
  const wantsUuid = /\b(uuid|guid|unique\s*id)\b/i.test(p);
  const wantsHash = /\b(sha-?256|sha-?1|checksum|hash\s*(banao|generate|nikalo|kardo)?)\b/i.test(p);
  const wantsJson = /\bjson\b/i.test(p) || tryFormatJsonFromPrompt(prompt) !== null;
  const wantsBase64 = /\bbase64\b/i.test(p);
  const wantsUrlCodec = /\burl\s*(encode|decode)\b/i.test(p);
  const wantsHtmlCodec = /\bhtml\s*(encode|decode|entity|entities)\b/i.test(p);
  const wantsSeoPack =
    /\b(seo|meta\s*tags?|open\s*graph|robots\.txt|google\s*rank|youtube\s*tags|hashtags|slug)\b/i.test(
      p
    );
  const wantsWordTokenRag =
    /\b(word\s*count|kitne\s*word|token\s*(count|cost|estimate)|rag\s*chunk|chunk\s*karo)\b/i.test(
      p
    );
  const wantsVideo =
    params.forceVideo ||
    /\b(video|reel|reels|youtube\s+shorts?|shorts\s+video|trailer|status\s+video)\b/i.test(p) ||
    /(video\s*banao|reel\s*banao|short\s*banao|video\s*bana\s*do)/i.test(p);
  const wantsImage =
    !wantsVideo &&
    (params.forceImage ||
      /\b(image|thumbnail|poster|wallpaper|logo|avatar|portrait|artwork)\b/i.test(p) ||
      /(image\s*banao|photo\s*banao|tasveer|pic\s*banao)/i.test(p));
  const wantsCode =
    params.forceCode ||
    /\b(code|script|component|react|next\.?js|python|javascript|typescript|html|css|sql|bug|error|debug|program|algorithm)\b/i.test(
      p
    );

  const steps: AgentStep[] = [
    {
      id: "plan",
      label: "Analysing task & picking best tools",
      toolName: "Agent Planner",
      status: "running",
    },
  ];

  const notify = () => onStepsUpdate?.(steps.map((s) => ({ ...s })));
  notify();

  const artifacts: AgentArtifact[] = [];
  const suggestedTools = matchSiteTools(prompt, 3);

  const needsLocalTools =
    wantsPassword ||
    wantsUuid ||
    wantsHash ||
    wantsJson ||
    wantsBase64 ||
    wantsUrlCodec ||
    wantsHtmlCodec ||
    wantsSeoPack ||
    wantsWordTokenRag;

  if (wantsPassword || wantsUuid || wantsHash) {
    steps.push({
      id: "crypto",
      label: "Running Web Crypto Secrets & Hashing",
      toolName: "Crypto & UUID Sandbox",
      status: "pending",
    });
  }
  if (wantsJson) {
    steps.push({
      id: "json",
      label: "Validating & formatting JSON",
      toolName: "JSON Validator",
      status: "pending",
    });
  }
  if (wantsBase64 || wantsUrlCodec || wantsHtmlCodec) {
    steps.push({
      id: "codec",
      label: "Running UTF-8 Encoder / Decoder",
      toolName: "Codec Engine",
      status: "pending",
    });
  }
  if (wantsSeoPack) {
    steps.push({
      id: "seo",
      label: "Building SEO Meta Pack & Slugs",
      toolName: "SEO Suite",
      status: "pending",
    });
  }
  if (wantsWordTokenRag) {
    steps.push({
      id: "rag",
      label: "Computing tokens, word metrics & chunks",
      toolName: "Token & RAG Lab",
      status: "pending",
    });
  }
  if (wantsVideo) {
    steps.push({
      id: "video",
      label: "Delegating to 1-Prompt AI Video Director",
      toolName: "AI Video Engine",
      status: "pending",
    });
  } else if (wantsImage) {
    steps.push({
      id: "image",
      label: "Delegating to AI Artwork Studio",
      toolName: "AI Image Studio",
      status: "pending",
    });
  } else {
    steps.push({
      id: "ai",
      label: wantsCode
        ? "Synthesizing production code"
        : "Synthesizing final agent response",
      toolName: wantsCode ? "Qwen Coder Engine" : "DeepSeek Neural Engine",
      status: "pending",
    });
  }

  steps[0].status = "done";
  notify();

  // 1. Crypto / Security / Hash / UUID
  const cryptoStep = steps.find((s) => s.id === "crypto");
  if (cryptoStep) {
    cryptoStep.status = "running";
    notify();

    const pairs: Array<{ label: string; value: string }> = [];
    if (wantsPassword) {
      const lenMatch = prompt.match(/\b(\d{1,2})\s*(?:char|character|digit|length)\b/i);
      const pwLen = lenMatch ? Number(lenMatch[1]) : 16;
      pairs.push({
        label: `Strong Password (${Math.max(8, Math.min(64, pwLen))} chars)`,
        value: generateSecurePassword(pwLen),
      });
      pairs.push({
        label: "Backup Secret Key",
        value: generateSecurePassword(24),
      });
    }
    if (wantsUuid) {
      pairs.push({ label: "UUID v4 #1", value: generateUuidV4() });
      pairs.push({ label: "UUID v4 #2", value: generateUuidV4() });
    }
    if (wantsHash) {
      const targetText = extractTargetPayload(prompt);
      const [sha256, sha1] = await Promise.all([
        computeDigestHex("SHA-256", targetText),
        computeDigestHex("SHA-1", targetText),
      ]);
      pairs.push({ label: `SHA-256 ("${targetText.slice(0, 26)}")`, value: sha256 });
      pairs.push({ label: "SHA-1", value: sha1 });
    }

    if (pairs.length > 0) {
      artifacts.push({
        id: `art-crypto-${Date.now()}`,
        title: "Security, UUID & Cryptographic Output",
        badge: "CLIENT CRYPTO",
        kind: "keyvalue",
        content: pairs.map((x) => `${x.label}: ${x.value}`).join("\n"),
        pairs,
      });
    }
    cryptoStep.status = "done";
    notify();
  }

  // 2. JSON Formatter
  const jsonStep = steps.find((s) => s.id === "json");
  if (jsonStep) {
    jsonStep.status = "running";
    notify();
    const formatted = tryFormatJsonFromPrompt(prompt);
    if (formatted) {
      artifacts.push({
        id: `art-json-${Date.now()}`,
        title: formatted.summary,
        badge: "JSON",
        kind: "json",
        lang: "json",
        content: formatted.pretty,
      });
    }
    jsonStep.status = "done";
    notify();
  }

  // 3. Base64 / URL / HTML codecs
  const codecStep = steps.find((s) => s.id === "codec");
  if (codecStep) {
    codecStep.status = "running";
    notify();
    const payload = extractTargetPayload(prompt);
    const codecPairs: Array<{ label: string; value: string }> = [];

    if (wantsBase64) {
      const isDecode = /\bdecode\b/i.test(p);
      if (isDecode) {
        try {
          codecPairs.push({ label: "Decoded Text", value: base64ToUtf8(payload) });
        } catch {
          codecPairs.push({ label: "Encoded Base64", value: utf8ToBase64(payload) });
        }
      } else {
        codecPairs.push({ label: "Base64 Encoded", value: utf8ToBase64(payload) });
      }
    }
    if (wantsUrlCodec) {
      if (/\bdecode\b/i.test(p)) {
        try {
          codecPairs.push({ label: "URL Decoded", value: decodeURIComponent(payload) });
        } catch {
          codecPairs.push({ label: "URL Encoded", value: encodeURIComponent(payload) });
        }
      } else {
        codecPairs.push({ label: "URL Encoded", value: encodeURIComponent(payload) });
      }
    }
    if (wantsHtmlCodec) {
      const escaped = payload
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      codecPairs.push({ label: "HTML Entities", value: escaped });
    }

    if (codecPairs.length > 0) {
      artifacts.push({
        id: `art-codec-${Date.now()}`,
        title: "Encoded / Decoded Utility Result",
        badge: "CODEC",
        kind: "keyvalue",
        content: codecPairs.map((x) => `${x.label}: ${x.value}`).join("\n"),
        pairs: codecPairs,
      });
    }
    codecStep.status = "done";
    notify();
  }

  // 4. Word Count / Token Estimator / RAG Chunks
  const ragStep = steps.find((s) => s.id === "rag");
  if (ragStep) {
    ragStep.status = "running";
    notify();
    const payload = extractTargetPayload(prompt);
    const words = payload.trim() ? payload.trim().split(/\s+/).length : 0;
    const chars = payload.length;
    const estTokens = Math.max(1, Math.ceil(chars / 4));
    const readSec = Math.max(1, Math.round((words / 200) * 60));
    const ragPairs = [
      { label: "Words", value: String(words) },
      { label: "Characters", value: String(chars) },
      { label: "Estimated LLM Tokens", value: `~${estTokens} tokens` },
      { label: "Reading Time", value: `${readSec}s` },
    ];
    artifacts.push({
      id: `art-rag-${Date.now()}`,
      title: "Text, Token & Reading Metrics",
      badge: "METRICS",
      kind: "keyvalue",
      content: ragPairs.map((x) => `${x.label}: ${x.value}`).join("\n"),
      pairs: ragPairs,
    });
    ragStep.status = "done";
    notify();
  }

  // 5. SEO Meta Pack & Slug
  const seoStep = steps.find((s) => s.id === "seo");
  if (seoStep) {
    seoStep.status = "running";
    notify();
    const cleanTopic = prompt
      .replace(/\b(seo|meta|tags?|slug|robots\.txt|generate|create|make|banao|for|ke liye)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim() || "Darkshanu Free AI Studio";
    const slug = toSeoSlug(cleanTopic);
    const metaTitle = `${cleanTopic.slice(0, 52)} | Free AI Studio`.trim();
    const metaDesc = `Explore ${cleanTopic.slice(0, 95)} — fast, free, and zero-login online tools & AI workflows.`;
    const metaHtml = `<title>${metaTitle}</title>
<meta name="description" content="${metaDesc}" />
<meta name="robots" content="index, follow" />
<meta property="og:title" content="${metaTitle}" />
<meta property="og:description" content="${metaDesc}" />
<link rel="canonical" href="https://darkshanu.github.io/${slug}/" />`;

    artifacts.push({
      id: `art-seo-${Date.now()}`,
      title: `SEO Meta Tags & URL Slug (/${slug}/)`,
      badge: "SEO PACK",
      kind: "code",
      lang: "html",
      content: metaHtml,
    });
    seoStep.status = "done";
    notify();
  }

  // 6. Delegate Image / Video or Run AI Synthesis
  if (wantsVideo) {
    const videoStep = steps.find((s) => s.id === "video");
    if (videoStep) {
      videoStep.status = "running";
      notify();
    }
    const aspect: AspectKey = /\b(16:9|youtube|landscape|wide)\b/i.test(prompt) ? "16:9" : "9:16";
    const mood: MoodPreset = /\b(warm|gold|sunset|motivational)\b/i.test(prompt)
      ? "creator-warm"
      : "cyber-neon";
    const cinemaStyle: CinemaStyle = /\b(anime|donghua|3d)\b/i.test(prompt)
      ? "donghua-anime"
      : "seedance-photoreal";
    const durMatch = prompt.match(/\b(\d{1,2})\s*(?:s|sec|second|seconds)\b/i);
    const rawDur = durMatch ? parseInt(durMatch[1], 10) : 15;
    const targetDurationSec: 15 | 30 | 45 = rawDur >= 40 ? 45 : rawDur >= 22 ? 30 : 15;

    if (videoStep) {
      videoStep.status = "done";
      notify();
    }

    return {
      summary:
        artifacts.length > 0
          ? "Done! Ready-to-copy artifacts generate ho gaye hain aur ab aapki ultra-real AI video ban rahi hai:"
          : "AI Agent ne aapke video mission ki planning kar li hai:",
      steps,
      artifacts,
      suggestedTools,
      shouldGenerateVideo: {
        prompt,
        aspect,
        mood,
        cinemaStyle,
        targetDurationSec,
      },
    };
  }

  if (wantsImage) {
    const imageStep = steps.find((s) => s.id === "image");
    if (imageStep) {
      imageStep.status = "done";
      notify();
    }
    const isVertical = /\b(reel|short|wallpaper|story|portrait|9:16)\b/i.test(prompt);
    return {
      summary: "AI Image Studio tool se aapka artwork taiyar ho raha hai:",
      steps,
      artifacts,
      suggestedTools,
      shouldGenerateImage: {
        prompt,
        width: isVertical ? 576 : 1024,
        height: isVertical ? 1024 : 1024,
      },
    };
  }

  // If ONLY local deterministic utilities were requested cleanly, check whether user also wants AI explanation
  const onlyPureLocalTools =
    needsLocalTools &&
    !wantsCode &&
    !/\b(explain|kyu|kaise|why|how|write|story|blog|email|post|plan|ideas?|tips|suggest)\b/i.test(p) &&
    artifacts.length > 0;

  const aiStep = steps.find((s) => s.id === "ai");
  if (onlyPureLocalTools) {
    if (aiStep) {
      aiStep.status = "done";
      notify();
    }
    return {
      summary: `Done! AI Agent ne ${artifacts.length} tool task${artifacts.length > 1 ? "s" : ""} instant execute kar diye hain:`,
      steps,
      artifacts,
      suggestedTools,
    };
  }

  if (aiStep) {
    aiStep.status = "running";
    notify();
  }

  const engineId: FreeAiModelId = wantsCode
    ? "qwen-coder"
    : /\b(solve|math|proof|calculate|equation|why|compare|strategy|plan|reason|step by step|analyze)\b/i.test(
          p
        )
      ? "deepseek-reasoning"
      : "deepseek";

  const toolNamesList = onlineUtilities.map((t) => `${t.name} (/tools/${t.categorySlug}/${t.slug}/)`).join(", ");
  const alreadyBuiltSummary =
    artifacts.length > 0
      ? `\nNote: Built-in tools already generated these outputs for the user right above:\n${artifacts
          .map((a) => `- ${a.title}`)
          .join("\n")}\nDo NOT repeat raw generated passwords/UUIDs unnecessarily; give helpful next steps.`
      : "";

  let answer = "";
  let thinking = "";
  try {
    const reply = await askFreeChineseAi({
      model: engineId,
      temperature: wantsCode ? 0.35 : 0.65,
      timeoutMs: 14000,
      messages: [
        {
          role: "system",
          content:
            `You are Darkshanu AI Agent — an autonomous all-in-one assistant built into Darkshanu Hub (${toolNamesList}). Answer clearly in the user's language (Hinglish if user writes Hinglish). Be practical, actionable, and concise. Never reveal external API/model provider names.${alreadyBuiltSummary}`,
        },
        ...history.slice(-6),
        { role: "user", content: prompt },
      ],
    });
    answer = reply.answer || reply.text || "";
    thinking = reply.thinking || "";
  } catch {
    if (artifacts.length > 0) {
      answer =
        "Built-in tools ne aapka result generate kar diya hai — neeche diye cards se 1 click me copy karein ya related tool kholen.";
    } else if (suggestedTools.length > 0) {
      answer = `Is kaam ke liye aap directly ${suggestedTools[0].name} open karke seconds me task complete kar sakte hain!`;
    } else {
      answer =
        "Agent server abhi thoda busy hai — please Retry par tap karein ya apna prompt thoda short karke bhejein.";
    }
  }

  if (aiStep) {
    aiStep.status = "done";
    notify();
  }

  return {
    summary: answer,
    thinking: thinking || undefined,
    steps,
    artifacts,
    suggestedTools,
  };
}
