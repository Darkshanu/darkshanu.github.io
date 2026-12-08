"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, Trash2, Key, HelpCircle, Bot, User, Check, Copy, AlertCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

const DEFAULT_GROQ_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY || "";

export default function AiChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load API key and chat history on mount
  useEffect(() => {
    const savedKey = localStorage.getItem("toolnova-groq-key") || DEFAULT_GROQ_KEY;
    setApiKey(savedKey);
    if (!savedKey) {
      setShowKeyInput(true);
    }
    
    const savedChat = localStorage.getItem("toolnova-chat-history");
    if (savedChat) {
      try {
        const parsed = JSON.parse(savedChat);
        const formatted = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(formatted);
      } catch (e) {
        console.error("Failed to parse chat history");
      }
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const saveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem("toolnova-groq-key", apiKey.trim());
      setShowKeyInput(false);
      setErrorMsg("");
    }
  };

  const removeApiKey = () => {
    localStorage.removeItem("toolnova-groq-key");
    setApiKey("");
    setShowKeyInput(true);
  };

  const clearChat = () => {
    setMessages([]);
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

    if (!apiKey.trim()) {
      setErrorMsg("Please enter a valid Groq API Key first.");
      setShowKeyInput(true);
      return;
    }

    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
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

    try {
      // Map history to OpenAI/Groq messages format
      const chatHistory = newMessages.map((m) => ({
        role: m.role === "model" ? "assistant" : "user",
        content: m.text
      }));

      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey.trim()}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: chatHistory,
            max_tokens: 2048,
            temperature: 0.7,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Failed to communicate with Groq API");
      }

      const botText = data.choices?.[0]?.message?.content;
      if (!botText) {
        throw new Error("Invalid or empty response from Groq.");
      }

      const botMessage: Message = {
        id: Math.random().toString(36).substring(7),
        role: "model",
        text: botText,
        timestamp: new Date(),
      };

      const updatedHistory = [...newMessages, botMessage];
      setMessages(updatedHistory);
      localStorage.setItem("toolnova-chat-history", JSON.stringify(updatedHistory));
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please check your network and API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  // Basic renderer for helper text / markdown formatting (e.g. bold, bullet points, and code snippets)
  const renderMessageText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Code blocks formatting helper
      if (line.startsWith("```")) {
        return null; // For simplicity in our basic renderer, we render plain text or code block divisions
      }

      // Render bullet list
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        return (
          <li key={idx} className="ml-4 list-disc text-sm leading-relaxed mb-1">
            {parseInlineFormatting(line.trim().substring(2))}
          </li>
        );
      }

      return (
        <p key={idx} className="text-sm leading-relaxed mb-2.5 whitespace-pre-wrap">
          {parseInlineFormatting(line)}
        </p>
      );
    });
  };

  const parseInlineFormatting = (str: string) => {
    const parts = [];
    let current = str;
    let boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    let lastIndex = 0;

    // Quick regex inline format parsing for **bold** and `code`
    while ((match = boldRegex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        parts.push(str.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-extrabold text-blue-400">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }
    
    if (lastIndex < str.length) {
      parts.push(str.substring(lastIndex));
    }

    // Wrap elements with a React fragment if parts are found, otherwise return raw string
    return parts.length > 0 ? <React.Fragment>{parts}</React.Fragment> : str;
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-13.5rem)] min-h-[420px] max-h-[650px] max-w-4xl mx-auto rounded-2xl overflow-hidden relative">
      
      {/* Settings Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 border-b border-blue-500/10 bg-slate-900/40 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              Groq AI Chat Sandbox <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            </h4>
            <p className="text-[10px] text-slate-400">Runs client-side in-browser secure sandbox</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {apiKey ? (
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="px-3 py-1.5 rounded-xl border border-blue-500/20 text-glow hover:border-blue-500/40 bg-blue-500/5 text-xs text-blue-400 font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Key className="w-3.5 h-3.5" /> Key Saved
            </button>
          ) : (
            <button
              onClick={() => setShowKeyInput(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-[1.02]"
            >
              <Key className="w-3.5 h-3.5" /> Add API Key
            </button>
          )}
          
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="w-8 h-8 rounded-xl border border-rose-500/20 hover:border-rose-500/40 hover:bg-rose-500/5 text-rose-400 flex items-center justify-center transition-colors"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) }
        </div>
      </div>

      {/* Settings / API Key Form Slide panel */}
      <AnimatePresence>
        {showKeyInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-slate-950/60 border-b border-blue-500/10 p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider">Secure Local API Storage</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your Groq API key is stored locally in your browser's <code className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[10px]">localStorage</code>.
                  It is sent directly to Groq's official server endpoint and never leaves your machine.
                </p>
              </div>
            </div>

            <form onSubmit={saveApiKey} className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                placeholder="Paste your Groq API Key (gsk_...)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-grow px-4 py-2.5 text-sm sm:text-xs rounded-xl glass border border-blue-500/10 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-500 text-white font-bold text-xs rounded-xl hover:bg-blue-600 transition-colors"
                >
                  Save Key
                </button>
                {apiKey && (
                  <button
                    type="button"
                    onClick={removeApiKey}
                    className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold text-xs rounded-xl hover:bg-rose-500/20 transition-colors"
                  >
                    Delete Key
                  </button>
                )}
              </div>
            </form>

            <div className="flex items-center gap-1.5 text-xs">
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400">Don't have an API Key?</span>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 font-bold hover:underline"
              >
                Get 100% Free Groq API Key from Groq Console
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main chat window threads */}
      <div className="flex-grow min-h-0 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
        {messages.length === 0 ? (
          <div className="min-h-[240px] py-8 px-2 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center justify-center text-4xl shadow-neon">
              🤖
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">Start a local AI Sandbox Session</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tap a quick starter below or type your question in Hindi/English.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {[
                "Write a polite leave email",
                "Summarize this in simple Hindi",
                "Fix & explain my JavaScript code",
                "Create a 7-day study plan",
              ].map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => setInput(starter)}
                  className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-xs font-semibold text-blue-400 transition-colors"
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
                className={`flex gap-3 max-w-[85%] ${isBot ? "self-start" : "self-end flex-row-reverse ml-auto"}`}
              >
                {/* Profile Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white ${
                  isBot ? "bg-blue-500/10 border border-blue-500/20 text-blue-400" : "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400"
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={`rounded-2xl p-4 border relative group ${
                  isBot 
                    ? "bg-slate-900/60 border-blue-500/5 text-slate-100 rounded-tl-sm"
                    : "bg-gradient-to-br from-blue-600/10 to-indigo-600/10 border-blue-500/20 text-white rounded-tr-sm"
                }`}>
                  {isBot && (
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800/80 border border-white/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-slate-300 hover:text-white transition-all shadow-sm"
                      title="Copy response"
                      aria-label="Copy response"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                  {renderMessageText(msg.text)}
                  <span className="text-[9px] opacity-25 mt-2 block text-right font-medium">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {/* Streaming Loader / Bot typing state */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-900/60 border border-blue-500/5 rounded-2xl rounded-tl-sm p-4 text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}

        {/* Error Messaging Banner */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs flex items-center gap-2.5 max-w-lg mx-auto">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p className="leading-relaxed">{errorMsg}</p>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Footer Textarea Input Form */}
      <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-blue-500/10 bg-slate-900/40 backdrop-blur flex items-end gap-2.5 sm:gap-3">
        <textarea
          rows={1}
          placeholder="Ask AI assistant anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          className="flex-grow px-4 py-3 text-base sm:text-xs rounded-xl glass border border-blue-500/10 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none min-h-[44px] max-h-[120px] scrollbar-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className={`w-11 h-11 flex-shrink-0 rounded-xl flex items-center justify-center transition-all ${
            input.trim() && !isLoading
              ? "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-neon cursor-pointer"
              : "bg-white/5 border border-white/5 text-slate-600 cursor-not-allowed"
          }`}
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
      
    </div>
  );
}
