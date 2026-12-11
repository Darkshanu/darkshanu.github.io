"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, Trash2, Bot, User, Check, Copy, AlertCircle, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

type AssistantMode = "general" | "video-script" | "code" | "hinglish";

const MODE_PROMPTS: Record<AssistantMode, { label: string; system: string }> = {
  general: {
    label: "Smart Assistant",
    system: "You are a helpful, concise, accurate AI assistant built into Darkshanu Studio.",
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
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<AssistantMode>("general");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedChat = localStorage.getItem("toolnova-chat-history");
    if (savedChat) {
      try {
        const parsed = JSON.parse(savedChat);
        const formatted = parsed.map((m: { id: string; role: "user" | "model"; text: string; timestamp: string }) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        }));
        setMessages(formatted);
      } catch {
        // Ignore corrupted history
      }
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const clearChat = () => {
    setMessages([]);
    setErrorMsg("");
    localStorage.removeItem("toolnova-chat-history");
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      text: input.trim(),
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    localStorage.setItem("toolnova-chat-history", JSON.stringify(newMessages));
    setInput("");
    setIsLoading(true);
    setErrorMsg("");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const chatHistory = [
        { role: "system", content: MODE_PROMPTS[mode].system },
        ...newMessages.slice(-12).map((m) => ({
          role: m.role === "model" ? "assistant" : "user",
          content: m.text,
        })),
      ];

      const response = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: "openai-fast",
          messages: chatHistory,
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `AI service returned status ${response.status}`);
      }

      const botText = data?.choices?.[0]?.message?.content;
      if (!botText) {
        throw new Error("Empty response received. Please try again.");
      }

      const botMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: "model",
        text: botText,
        timestamp: new Date(),
      };

      const updatedHistory = [...newMessages, botMessage];
      setMessages(updatedHistory);
      localStorage.setItem("toolnova-chat-history", JSON.stringify(updatedHistory));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error. Please try again.";
      setErrorMsg(msg);
    } finally {
      window.clearTimeout(timeout);
      setIsLoading(false);
    }
  };

  const parseInlineFormatting = (str: string) => {
    const parts: React.ReactNode[] = [];
    const boldRegex = /\*\*(.*?)\*\*/g;
    let match: RegExpExecArray | null;
    let lastIndex = 0;

    while ((match = boldRegex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        parts.push(str.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={match.index} className="font-extrabold text-cyan-300">
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < str.length) {
      parts.push(str.substring(lastIndex));
    }
    return parts.length > 0 ? <>{parts}</> : str;
  };

  const renderMessageText = (text: string) =>
    text.split("\n").map((line, idx) => {
      if (line.startsWith("```")) return null;
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        return (
          <li key={idx} className="ml-4 list-disc text-sm leading-relaxed mb-1">
            {parseInlineFormatting(line.trim().substring(2))}
          </li>
        );
      }
      return (
        <p key={idx} className="text-sm leading-relaxed mb-2 whitespace-pre-wrap">
          {parseInlineFormatting(line)}
        </p>
      );
    });

  return (
    <div className="flex flex-col h-[calc(100dvh-13.5rem)] min-h-[440px] max-h-[680px] max-w-4xl mx-auto rounded-2xl overflow-hidden relative border border-white/10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 border-b border-blue-500/15 bg-slate-900/50 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 flex items-center justify-center text-cyan-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              Free AI Chat Assistant <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            </h4>
            <p className="text-[10px] text-emerald-400 font-semibold">
              100% Free · Zero Login · No API Key Needed
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(MODE_PROMPTS) as AssistantMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                mode === m
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-white/5 text-slate-300 hover:text-white"
              }`}
            >
              {MODE_PROMPTS[m].label}
            </button>
          ))}

          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearChat}
              className="w-8 h-8 rounded-xl border border-rose-500/20 hover:border-rose-500/40 hover:bg-rose-500/10 text-rose-400 flex items-center justify-center transition-colors ml-1"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-grow min-h-0 overflow-y-auto p-4 space-y-4 bg-slate-950/25">
        {messages.length === 0 ? (
          <div className="min-h-[250px] py-8 px-2 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-3xl">
              ✨
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">Ask Anything — Instant &amp; Free</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                No sign-up or API key required. Tap a quick prompt below or type in Hindi, Hinglish, or English.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {[
                "Write a viral 30s Reels hook on AI tools",
                "Explain blockchain gas fees in simple Hindi",
                "Debug my React useEffect infinite loop",
                "Write a crisp portfolio bio for a developer",
              ].map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => setInput(starter)}
                  className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-xs font-semibold text-cyan-300 transition-colors"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isBot = msg.role === "model";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  isBot ? "self-start" : "self-end flex-row-reverse ml-auto"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isBot
                      ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400"
                      : "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400"
                  }`}
                >
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`rounded-2xl p-4 border relative group ${
                    isBot
                      ? "bg-slate-900/70 border-white/10 text-slate-100 rounded-tl-sm"
                      : "bg-gradient-to-br from-blue-600/15 to-cyan-600/15 border-cyan-500/25 text-white rounded-tr-sm"
                  }`}
                >
                  {isBot && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800/80 border border-white/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-slate-300 hover:text-white transition-all"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-green-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                  {renderMessageText(msg.text)}
                  <span className="text-[9px] opacity-30 mt-1.5 block text-right font-medium">
                    {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-900/70 border border-white/10 rounded-2xl rounded-tl-sm p-4 text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 text-xs flex items-center gap-2.5 max-w-lg mx-auto">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p className="leading-relaxed">{errorMsg}</p>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSend}
        className="p-3 sm:p-4 border-t border-white/10 bg-slate-900/50 backdrop-blur flex items-end gap-2.5 sm:gap-3"
      >
        <textarea
          rows={1}
          placeholder="Ask AI anything (no API key needed)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          className="flex-grow px-4 py-3 text-base sm:text-xs rounded-xl glass border border-white/15 focus:outline-none focus:border-cyan-400 resize-none min-h-[44px] max-h-[120px] scrollbar-none text-white"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className={`w-11 h-11 flex-shrink-0 rounded-xl flex items-center justify-center transition-all ${
            input.trim() && !isLoading
              ? "bg-gradient-to-r from-blue-500 to-cyan-500 hover:brightness-110 text-white cursor-pointer"
              : "bg-white/5 border border-white/5 text-slate-600 cursor-not-allowed"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
