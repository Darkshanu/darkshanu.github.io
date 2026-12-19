export type FreeAiModelId =
  | "deepseek-reasoning"
  | "deepseek"
  | "qwen-coder"
  | "openai-fast";

export interface FreeAiModelOption {
  id: FreeAiModelId;
  label: string;
  badge: string;
  description: string;
}

export const FREE_AI_MODELS: FreeAiModelOption[] = [
  {
    id: "deepseek-reasoning",
    label: "DeepSeek / R1 Logic",
    badge: "Reasoning",
    description:
      "Step-by-step chain-of-thought reasoning via Nemotron 3.5 & Qwen 3.5 (zero login).",
  },
  {
    id: "deepseek",
    label: "Qwen 3.5 397B Chat",
    badge: "Chinese MoE",
    description:
      "Flagship open-weights AI for Hinglish, Hindi, scripts, analysis & smart chat.",
  },
  {
    id: "qwen-coder",
    label: "Qwen 3.8 Coder",
    badge: "Code Pro",
    description:
      "Coding powerhouse for React, Next.js, Python, DSA, SQL & bug fixes.",
  },
  {
    id: "openai-fast",
    label: "Lightning Free AI",
    badge: "Instant",
    description:
      "Ultra-fast general AI via Solar Mini 4.5, Kilo Auto & multi-provider fallback.",
  },
];

export interface ChatTurn {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface FreeAiResponse {
  text: string;
  thinking: string;
  answer: string;
  modelUsed: FreeAiModelId;
  usedFallback: boolean;
}

interface ProviderRoute {
  url: string;
  model: string;
  timeoutMs?: number;
}

const ROUTE_CHAINS: Record<FreeAiModelId, ProviderRoute[]> = {
  "deepseek-reasoning": [
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "nvidia/nemotron-3.5-super-vl:free",
      timeoutMs: 25000,
    },
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "kilo-auto/free",
      timeoutMs: 25000,
    },
    {
      url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      model: "Qwen3.5-397B-A17B",
      timeoutMs: 30000,
    },
    {
      url: "https://api.llm7.io/v1/chat/completions",
      model: "gpt-oss:20b",
      timeoutMs: 25000,
    },
  ],
  deepseek: [
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "kilo-auto/free",
      timeoutMs: 22000,
    },
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "upstage/solar-mini-4-5-free",
      timeoutMs: 20000,
    },
    {
      url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      model: "Qwen3.5-397B-A17B",
      timeoutMs: 25000,
    },
    {
      url: "https://api.llm7.io/v1/chat/completions",
      model: "gpt-oss:20b",
      timeoutMs: 25000,
    },
  ],
  "qwen-coder": [
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "kilo-auto/free",
      timeoutMs: 22000,
    },
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "upstage/solar-mini-4-5-free",
      timeoutMs: 20000,
    },
    {
      url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      model: "Qwen3.8-27B",
      timeoutMs: 25000,
    },
    {
      url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      model: "Qwen3.6-27B",
      timeoutMs: 25000,
    },
  ],
  "openai-fast": [
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "upstage/solar-mini-4-5-free",
      timeoutMs: 14000,
    },
    {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "kilo-auto/free",
      timeoutMs: 15000,
    },
    {
      url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions",
      model: "Qwen3.5-9B",
      timeoutMs: 16000,
    },
    {
      url: "https://api.llm7.io/v1/chat/completions",
      model: "gpt-oss:20b",
      timeoutMs: 16000,
    },
  ],
};

export function splitDeepSeekThinking(raw: string): {
  thinking: string;
  answer: string;
} {
  const thinkMatch = raw.match(/<think>([\s\S]*?)<\/think>/i);
  if (thinkMatch) {
    const thinking = thinkMatch[1].trim();
    const answer = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    return { thinking, answer: answer || raw.trim() };
  }
  return { thinking: "", answer: raw.trim() };
}

async function callOpenAiCompatibleRoute(params: {
  route: ProviderRoute;
  messages: ChatTurn[];
  temperature: number;
  timeoutMs: number;
}): Promise<{ content: string; reasoning: string }> {
  const controller = new AbortController();
  const limit = Math.min(params.timeoutMs, params.route.timeoutMs || 30000);
  const timer = setTimeout(() => controller.abort(), limit);

  try {
    const res = await fetch(params.route.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.route.model,
        messages: params.messages,
        temperature: params.temperature,
      }),
    });

    if (!res.ok) {
      throw new Error(`Provider (${params.route.model}) returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const msg = data?.choices?.[0]?.message;
    const rawContent =
      (typeof msg?.content === "string" ? msg.content : "") ||
      (typeof data?.content === "string" ? data.content : "") ||
      "";
    const rawReasoning =
      (typeof msg?.reasoning_content === "string" ? msg.reasoning_content : "") ||
      (typeof msg?.reasoning === "string" ? msg.reasoning : "") ||
      "";

    if (!rawContent.trim() && !rawReasoning.trim()) {
      throw new Error(`Empty response from ${params.route.model}`);
    }

    return {
      content: rawContent.trim(),
      reasoning: rawReasoning.trim(),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function askFreeChineseAi(params: {
  model: FreeAiModelId;
  messages: ChatTurn[];
  temperature?: number;
  timeoutMs?: number;
}): Promise<FreeAiResponse> {
  const temperature = params.temperature ?? 0.6;
  const timeoutMs = params.timeoutMs ?? 55000;
  const routes = ROUTE_CHAINS[params.model] || ROUTE_CHAINS["openai-fast"];

  let lastError: Error = new Error("All free AI routes are temporarily busy.");

  for (let i = 0; i < routes.length; i++) {
    const route = routes[i];
    try {
      const result = await callOpenAiCompatibleRoute({
        route,
        messages: params.messages,
        temperature,
        timeoutMs,
      });

      const parsed = splitDeepSeekThinking(result.content);
      const combinedThinking = [result.reasoning, parsed.thinking]
        .filter(Boolean)
        .join("\n\n")
        .trim();
      const finalAnswer = parsed.answer || result.reasoning;

      return {
        text: finalAnswer,
        thinking: combinedThinking,
        answer: finalAnswer,
        modelUsed: params.model,
        usedFallback: i > 0,
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError;
}
