"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Trash2,
  Bot,
  User,
  Check,
  Copy,
  AlertCircle,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import {
  askFreeChineseAi,
  FREE_AI_MODELS,
  FreeAiModelId,
} from "@/lib/freeAiClient";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  thinking?: string;
  modelLabel?: string;
  timestamp: Date;
}

type AssistantMode = "general" | "video-script" | "code" | "hinglish";

const MODE_PROMPTS: Record<AssistantMode, { label: string; system: string }> = {
  general: {
    label: "Smart Assistant",
    system:
      "You are a helpful, concise, accurate AI assistant built into Darkshanu AI Studio.",
  },
  "video-script": {
    label: "Reels / Video Script",
    system:
      "You write punchy viral Reels, YouTube Shorts hooks, scene-by-scene scripts, and captions.",
  },
  code: {
    label: "Code & Debug",
    system:
      "You are a senior software engineer. Explain bugs clearly and provide clean copy-pasteable fixes.",
  },
  hinglish: {
    label: "Hindi / Hinglish",
    system:
      "Reply naturally in clear, friendly Hindi/Hinglish unless the user writes purely in English.",
  },
};

export default function AiChatAssistant() {
  const [selectedModel, setSelectedModel] =
    useState<FreeAiModelId>("deepseek-reasoning");
  const [mode, setMode] = useState<AssistantMode>("general");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      text: "Namaste! I am Darkshanu Free AI Studio powered by DeepSeek R1/V3 & Qwen 2.5 Coder — 100% free with zero login or API key. Switch models anytime above or ask me anything!",
      modelLabel: "DeepSeek R1",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedThinking, setExpandedThinking] = useState<
    Record<string, boolean>
  >({});

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const historyTurns = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(-10)
        .map((m) => ({
          role: m.role === "user" ? ("user" as const) : ("assistant" as const),
          content: m.text,
        }));

      const res = await askFreeChineseAi({
        model: selectedModel,
        messages: [
          { role: "system", content: MODE_PROMPTS[mode].system },
          ...historyTurns,
        ],
        temperature: mode === "code" ? 0.35 : 0.7,
        timeoutMs: 55000,
      });

      const usedLabel =
        FREE_AI_MODELS.find((m) => m.id === res.modelUsed)?.label ||
        res.modelUsed;

      const botMsg: Message = {
        id: `m-${Date.now()}`,
        role: "model",
        text: res.answer,
        thinking: res.thinking || undefined,
        modelLabel: res.usedFallback ? `${usedLabel} (Fallback)` : usedLabel,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Free AI server is busy. Wait a moment and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "Chat cleared! Pick DeepSeek R1, DeepSeek V3, or Qwen 2.5 Coder and ask your next question.",
        timestamp: new Date(),
      },
    ]);
    setError(null);
  };

  return (
    <div className="space-y-4">
      {/* Header + Model & Mode Controls */}
      <div className="glass rounded-2xl border border-white/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>DeepSeek R1 / V3 &amp; Qwen Zero-Login AI Chat</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase">
              No Key Needed
            </span>
          </div>
          <button
            type="button"
            onClick={clearChat}
            className="px-2.5 py-1 rounded-xl glass text-xs font-semibold flex items-center gap-1 hover:bg-white/10"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        {/* Chinese Model Pills */}
        <div className="flex flex-wrap gap-1.5">
          {FREE_AI_MODELS.map((m) => {
            const active = selectedModel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? "bg-blue-600/30 border-cyan-400 text-cyan-200"
                    : "glass border-white/10 hover:bg-white/10 text-white/75"
                }`}
              >
                {m.label}{" "}
                <span className="opacity-70 text-[10px]">({m.badge})</span>
              </button>
            );
          })}
        </div>

        {/* Persona Modes */}
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MODE_PROMPTS) as AssistantMode[]).map((k) => {
            const active = mode === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200"
                    : "glass border-white/10 hover:bg-white/10 opacity-75"
                }`}
              >
                {MODE_PROMPTS[k].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="glass rounded-2xl border border-white/10 p-4 h-[430px] overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isThinkOpen = !!expandedThinking[msg.id];
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed space-y-2 ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : "bg-black/40 border border-white/10 text-white/95"
                }`}
              >
                {!isUser && msg.modelLabel && (
                  <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-wider text-cyan-300 font-bold">
                    <span>{msg.modelLabel}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="text-white/60 hover:text-white flex items-center gap-1"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {msg.thinking && (
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedThinking((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="w-full px-3 py-1.5 text-[11px] font-semibold text-amber-300 flex items-center justify-between"
                    >
                      <span>View DeepSeek Reasoning Process</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isThinkOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isThinkOpen && (
                      <div className="px-3 pb-2.5 text-xs opacity-80 whitespace-pre-wrap border-t border-amber-500/20 pt-2">
                        {msg.thinking}
                      </div>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-200 shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-cyan-300 px-2">
            <Bot className="w-4 h-4 animate-pulse" />
            <span>{selectedModel} is generating response...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Box */}
      <div className="flex gap-2 items-end">
        <textarea
          rows={2}
          value={input}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setInput(e.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder="Message DeepSeek / Qwen (Enter to send, Shift+Enter for new line)..."
          className="flex-1 rounded-2xl bg-black/40 border border-white/10 p-3.5 text-sm text-white placeholder:opacity-45 focus:outline-none focus:border-cyan-400 resize-none"
        />
        <button
          type="button"
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="h-[52px] px-5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </div>
    </div>
  );
}
