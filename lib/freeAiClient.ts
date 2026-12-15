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
    label: "DeepSeek R1",
    badge: "Reasoning",
    description: "Step-by-step chain-of-thought logic, math & complex problem solving.",
  },
  {
    id: "deepseek",
    label: "DeepSeek V3",
    badge: "Smart Chat",
    description: "Fast all-round intelligence for Hindi, Hinglish, scripts & writing.",
  },
  {
    id: "qwen-coder",
    label: "Qwen 2.5 Coder",
    badge: "Code Pro",
    description: "Chinese open-weights coding powerhouse for React, Python, SQL & bugs.",
  },
  {
    id: "openai-fast",
    label: "Fast AI",
    badge: "Instant",
    description: "Ultra-low latency general assistant & reliable automatic fallback.",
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

export function splitDeepSeekThinking(raw: string): {
  thinking: string;
  answer: string;
} {
  const match = raw.match(/<think>([\s\S]*?)<\/think>/i);
  if (!match) {
    return { thinking: "", answer: raw.trim() };
  }
  const thinking = match[1].trim();
  const answer = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  return {
    thinking,
    answer: answer || thinking,
  };
}

async function callPollinationsEndpoint(params: {
  model: FreeAiModelId;
  messages: ChatTurn[];
  temperature: number;
  timeoutMs: number;
}): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const response = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        temperature: params.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Model ${params.model} returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("Empty AI response received.");
    }
    return content.trim();
  } finally {
    window.clearTimeout(timer);
  }
}

export async function askFreeChineseAi(params: {
  model: FreeAiModelId;
  messages: ChatTurn[];
  temperature?: number;
  timeoutMs?: number;
}): Promise<FreeAiResponse> {
  const temperature = params.temperature ?? 0.6;
  const timeoutMs = params.timeoutMs ?? 26000;

  try {
    const raw = await callPollinationsEndpoint({
      model: params.model,
      messages: params.messages,
      temperature,
      timeoutMs,
    });
    const parsed = splitDeepSeekThinking(raw);
    return {
      text: parsed.answer,
      thinking: parsed.thinking,
      answer: parsed.answer,
      modelUsed: params.model,
      usedFallback: false,
    };
  } catch (primaryErr) {
    if (params.model === "openai-fast") {
      throw primaryErr;
    }
    const fallbackRaw = await callPollinationsEndpoint({
      model: "openai-fast",
      messages: params.messages,
      temperature,
      timeoutMs,
    });
    const parsed = splitDeepSeekThinking(fallbackRaw);
    return {
      text: parsed.answer,
      thinking: parsed.thinking,
      answer: parsed.answer,
      modelUsed: "openai-fast",
      usedFallback: true,
    };
  }
}
