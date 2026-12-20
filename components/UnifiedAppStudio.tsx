"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Captions,
  Check,
  Copy,
  Download,
  ImagePlus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { askFreeChineseAi, ChatTurn, FreeAiModelId } from "@/lib/freeAiClient";
import {
  AspectKey,
  CinemaStyle,
  MoodPreset,
  VideoScene,
  enrichScenesWithRealVisuals,
  enrichScenesWithVoiceover,
  generateFreeStudioImageBlob,
  generateSrtSubtitles,
  generateStoryboardAuto,
} from "@/lib/videoAgentEngine";
import { ASPECT_MAP, drawSceneFrame } from "@/lib/videoCanvasRenderer";
import { startAudioMixPlayback, type SynthController } from "@/lib/videoAudioSynth";

type StudioMode = "auto" | "chat" | "code" | "image" | "video";

interface TextBlock {
  type: "text" | "code";
  lang?: string;
  content: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  kind: "text" | "image" | "video";
  content: string;
  thinking?: string;
  imageUrl?: string;
  imagePrompt?: string;
  scenes?: VideoScene[];
  aspect?: AspectKey;
  mood?: MoodPreset;
  error?: boolean;
  createdAt: number;
}

interface AndroidBridge {
  saveBase64File?: (dataUrl: string, filename: string, mimeType: string) => void;
  beginChunkedFile?: (id: string, filename: string, mimeType: string) => void;
  appendFileChunk?: (id: string, chunk: string) => void;
  finishChunkedFile?: (id: string) => void;
}

const MODE_PILLS: Array<{ id: StudioMode; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "chat", label: "Chat" },
  { id: "code", label: "Code" },
  { id: "image", label: "Image" },
  { id: "video", label: "Video" },
];

const STARTER_ACTIONS: Array<{
  title: string;
  subtitle: string;
  prompt: string;
  mode: StudioMode;
}> = [
  {
    title: "Ask Anything",
    subtitle: "Answers, Hinglish writing & deep reasoning",
    prompt: "Explain how AI agents work in simple Hinglish with a real-life example",
    mode: "auto",
  },
  {
    title: "Write & Debug Code",
    subtitle: "Python, React, Next.js, SQL & scripts",
    prompt: "Write a clean responsive React login card component using Tailwind CSS",
    mode: "code",
  },
  {
    title: "Create Studio Artwork",
    subtitle: "Photoreal scenes, posters & logos",
    prompt: "Create an ultra-detailed futuristic neon street in rain at midnight",
    mode: "image",
  },
  {
    title: "Generate 1-Prompt Video",
    subtitle: "Ultra-real AI scenes + voiceover + .WebM export",
    prompt: "Make a 15s ultra real cyberpunk samurai video with neon rain",
    mode: "video",
  },
];

function sanitizeEngineError(raw: unknown): string {
  const msg = raw instanceof Error ? raw.message : String(raw || "");
  if (!msg.trim()) {
    return "Workspace is busy right now. Please try again in a moment.";
  }
  const blocked =
    /(ovh|qwen|deepseek|kilo|llm7|pollinations|seedance|gpt-oss|nemotron|aihorde|wikimedia|wikipedia|flux|huggingface|hf\.space|edge-tts|kokoro|http|endpoints\.kepler)/i;
  if (blocked.test(msg)) {
    return "Neural engine is temporarily busy. Please tap Retry or send again.";
  }
  return msg;
}

function detectIntent(prompt: string, selectedMode: StudioMode): Exclude<StudioMode, "auto"> {
  if (selectedMode !== "auto") return selectedMode;
  const p = prompt.toLowerCase();

  if (
    /\b(video|reel|reels|youtube\s+shorts?|shorts\s+video|trailer|animation\s+video|story\s+video|status\s+video)\b/.test(
      p
    ) ||
    /\b(make|create|generate|banao|bana)\b.*\b(short|shorts|video|reel|clip)\b/i.test(p) ||
    /(video\s*banao|reel\s*banao|short\s*banao|video\s*bana\s*do)/i.test(p)
  ) {
    return "video";
  }

  if (
    /\b(draw|generate\s+an?\s+image|create\s+an?\s+image|make\s+an?\s+image|wallpaper|poster|logo|avatar|illustration|portrait|artwork|thumbnail)\b/.test(
      p
    ) ||
    /(image\s*banao|photo\s*banao|tasveer|pic\s*banao)/i.test(p)
  ) {
    return "image";
  }

  if (
    /\b(code|script|function|component|react|next\.?js|python|javascript|typescript|html|css|sql|bug|error|debug|api|algorithm|dsa|regex|program)\b/.test(
      p
    )
  ) {
    return "code";
  }

  return "chat";
}

function chooseTextEngine(prompt: string, intent: "chat" | "code"): FreeAiModelId {
  if (intent === "code") return "qwen-coder";
  const p = prompt.toLowerCase();
  if (
    /\b(solve|math|proof|calculate|equation|why|compare|strategy|plan|reason|step by step|analyze)\b/.test(
      p
    )
  ) {
    return "deepseek-reasoning";
  }
  return "deepseek";
}

function parseCodeBlocks(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  const regex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    blocks.push({
      type: "code",
      lang: match[1] || "code",
      content: match[2].trimEnd(),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    blocks.push({ type: "text", content: text.slice(lastIndex) });
  }
  return blocks.length > 0 ? blocks : [{ type: "text", content: text }];
}

async function triggerBlobDownload(blob: Blob, filename: string) {
  const bridge = (window as unknown as { AndroidBlobSaver?: AndroidBridge }).AndroidBlobSaver;
  if (bridge?.beginChunkedFile && bridge.appendFileChunk && bridge.finishChunkedFile) {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(blob);
      });
      const commaIdx = dataUrl.indexOf(",");
      const pureBase64 = commaIdx >= 0 ? dataUrl.substring(commaIdx + 1) : dataUrl;
      const transferId = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const chunkSize = 180000;
      bridge.beginChunkedFile(transferId, filename, blob.type || "application/octet-stream");
      for (let i = 0; i < pureBase64.length; i += chunkSize) {
        bridge.appendFileChunk(transferId, pureBase64.slice(i, i + chunkSize));
      }
      bridge.finishChunkedFile(transferId);
      return;
    } catch {
      // Fall through to anchor download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function createCompatibleRecorder(stream: MediaStream): {
  recorder: MediaRecorder;
  ext: string;
  mimeType: string;
} {
  const candidates = [
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
    { mime: "video/mp4", ext: "mp4" },
  ];

  for (const cand of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === "function" &&
      MediaRecorder.isTypeSupported(cand.mime)
    ) {
      try {
        const rec = new MediaRecorder(stream, { mimeType: cand.mime });
        return { recorder: rec, ext: cand.ext, mimeType: cand.mime };
      } catch {
        // Try next codec
      }
    }
  }

  const fallbackRec = new MediaRecorder(stream);
  return {
    recorder: fallbackRec,
    ext: "webm",
    mimeType: fallbackRec.mimeType || "video/webm",
  };
}

function InlineVideoCard({
  scenes,
  aspect,
  mood,
}: {
  scenes: VideoScene[];
  aspect: AspectKey;
  mood: MoodPreset;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const cursorRef = useRef<number>(0);
  const liveAudioRef = useRef<SynthController | null>(null);
  const lastSpokenFallbackIdRef = useRef<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const dims = ASPECT_MAP[aspect];
  const totalDuration = scenes.reduce((acc, s) => acc + Math.max(1, s.durationSec), 0);
  const voicedCount = scenes.filter((s) => Boolean(s.voiceUrl)).length;

  useEffect(() => {
    for (const s of scenes) {
      if (s.imageUrl && !imgCacheRef.current.has(s.imageUrl)) {
        const img = new Image();
        img.src = s.imageUrl;
        imgCacheRef.current.set(s.imageUrl, img);
      }
    }
  }, [scenes]);

  const resolveAt = useCallback(
    (t: number) => {
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        if (t <= acc + sc.durationSec || i === scenes.length - 1) {
          return {
            scene: sc,
            prevScene: i > 0 ? scenes[i - 1] : null,
            idx: i,
            local: Math.max(0, t - acc),
          };
        }
        acc += sc.durationSec;
      }
      return { scene: scenes[0], prevScene: null, idx: 0, local: 0 };
    },
    [scenes]
  );

  // Live synced voiceover + ducked soundtrack preview
  useEffect(() => {
    let cancelled = false;

    const stopLiveAudio = async () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      lastSpokenFallbackIdRef.current = null;
      if (liveAudioRef.current) {
        const prev = liveAudioRef.current;
        liveAudioRef.current = null;
        await prev.stop();
      }
    };

    if (!isPlaying || !soundOn || exporting) {
      void stopLiveAudio();
      return;
    }

    const startAudio = async () => {
      await stopLiveAudio();
      const ctrl = await startAudioMixPlayback({
        bpm: 124,
        mood,
        scenes,
        enableMusic: true,
        enableVoiceover: true,
        routeToSpeakers: true,
        routeToStream: false,
        loop: true,
        startOffsetSec: cursorRef.current,
      });
      if (cancelled) {
        if (ctrl) await ctrl.stop();
        return;
      }
      liveAudioRef.current = ctrl;
    };

    void startAudio();

    return () => {
      cancelled = true;
      void stopLiveAudio();
    };
  }, [exporting, isPlaying, mood, scenes, soundOn]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      if (isPlaying && !exporting) {
        cursorRef.current = (cursorRef.current + dt) % Math.max(1, totalDuration);
        setCurrentTime(cursorRef.current);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const r = resolveAt(cursorRef.current);
          drawSceneFrame({
            ctx,
            w: dims.w,
            h: dims.h,
            scene: r.scene,
            prevScene: r.prevScene,
            scenes,
            sceneIndex: r.idx,
            localTime: r.local,
            globalTime: cursorRef.current,
            bpm: 124,
            imgCache: imgCacheRef.current,
          });

          // Browser SpeechSynthesis fallback only if this scene has no pre-generated voiceUrl
          if (
            isPlaying &&
            soundOn &&
            !exporting &&
            !r.scene.voiceUrl &&
            lastSpokenFallbackIdRef.current !== r.scene.id &&
            typeof window !== "undefined" &&
            "speechSynthesis" in window
          ) {
            lastSpokenFallbackIdRef.current = r.scene.id;
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(r.scene.narration || r.scene.headline);
            utt.rate = 1.05;
            window.speechSynthesis.speak(utt);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dims.h, dims.w, exporting, isPlaying, resolveAt, scenes, soundOn, totalDuration]);

  const handleDownloadWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || exporting) return;
    if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
      setStatusMsg("Video export is not supported on this device browser.");
      return;
    }

    if (liveAudioRef.current) {
      await liveAudioRef.current.stop();
      liveAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setExporting(true);
    setStatusMsg("Rendering video + AI voiceover...");

    let synth: SynthController | null = null;
    try {
      const stream = canvas.captureStream(24);
      let activeSetup: { recorder: MediaRecorder; ext: string; mimeType: string };

      try {
        synth = await startAudioMixPlayback({
          bpm: 124,
          mood,
          scenes,
          enableMusic: true,
          enableVoiceover: true,
          routeToSpeakers: false,
          routeToStream: true,
          loop: false,
          startOffsetSec: 0,
        });
        if (synth) {
          synth.tracks.forEach((tr) => stream.addTrack(tr));
        }
        activeSetup = createCompatibleRecorder(stream);
      } catch {
        if (synth) {
          await synth.stop();
          synth = null;
        }
        activeSetup = createCompatibleRecorder(canvas.captureStream(24));
      }

      const { recorder, ext, mimeType } = activeSetup;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start(250);

      const ctx = canvas.getContext("2d");
      const fps = 24;
      const totalFrames = Math.ceil(totalDuration * fps);
      for (let f = 0; f <= totalFrames; f++) {
        const t = Math.min(totalDuration, f / fps);
        cursorRef.current = t;
        setCurrentTime(t);
        if (ctx) {
          const r = resolveAt(t);
          drawSceneFrame({
            ctx,
            w: dims.w,
            h: dims.h,
            scene: r.scene,
            prevScene: r.prevScene,
            scenes,
            sceneIndex: r.idx,
            localTime: r.local,
            globalTime: t,
            bpm: 124,
            imgCache: imgCacheRef.current,
          });
        }
        await new Promise((r) => window.setTimeout(r, 1000 / fps));
      }

      if (recorder.state !== "inactive") {
        recorder.stop();
      }
      await done;

      if (chunks.length === 0) {
        throw new Error("Empty recording buffer");
      }

      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      await triggerBlobDownload(blob, `darkshanu-ai-video-${Date.now()}.${ext}`);
      setStatusMsg(
        voicedCount > 0 ? "Video + voiceover saved to Downloads!" : "Video saved to Downloads!"
      );
    } catch {
      setStatusMsg("Could not finalize export. Try .SRT or tap Download Video again.");
    } finally {
      if (synth) {
        try {
          await synth.stop();
        } catch {
          // Ignore audio stop errors
        }
      }
      setExporting(false);
    }
  };

  const handleDownloadSrt = async () => {
    const srt = generateSrtSubtitles(scenes);
    await triggerBlobDownload(
      new Blob([srt], { type: "text/plain;charset=utf-8" }),
      "darkshanu-captions.srt"
    );
    setStatusMsg("Captions (.SRT) saved!");
  };

  return (
    <div className="mt-3 rounded-2xl border border-white/10 bg-black/50 p-3 space-y-3">
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={dims.w}
          height={dims.h}
          className="max-h-[340px] w-auto rounded-xl border border-white/10 bg-slate-950"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {scenes.length} Scenes · {Math.round(currentTime)}s / {Math.round(totalDuration)}s
          {voicedCount > 0 ? ` · AI Voice (${voicedCount}/${scenes.length})` : ""}
        </span>
        {statusMsg && <span className="text-cyan-300 font-medium">{statusMsg}</span>}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setIsPlaying((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? "Pause" : "Play"}</span>
        </button>

        <button
          type="button"
          onClick={() => setSoundOn((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
            soundOn
              ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200"
              : "bg-white/10 hover:bg-white/15 text-slate-300"
          }`}
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundOn ? "Voice On" : "Muted"}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleDownloadWebm()}
          disabled={exporting}
          className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
        >
          {exporting ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Exporting...</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>Download Video</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleDownloadSrt()}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5"
        >
          <Captions className="w-3.5 h-3.5" />
          <span>.SRT</span>
        </button>
      </div>
    </div>
  );
}

export default function UnifiedAppStudio() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<StudioMode>("auto");
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Thinking...");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked on restricted context
    }
  };

  const handleSaveImage = async (imageUrl: string, timestamp: number) => {
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      await triggerBlobDownload(blob, `darkshanu-ai-art-${timestamp}.png`);
    } catch {
      // Ignore blob download failure
    }
  };

  const runPrompt = async (overridePrompt?: string, overrideMode?: StudioMode) => {
    const promptText = (overridePrompt ?? input).trim();
    if (!promptText || busy) return;

    const chosenMode = overrideMode ?? mode;
    const intent = detectIntent(promptText, chosenMode);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      kind: "text",
      content: promptText,
      createdAt: Date.now(),
    };

    if (!overridePrompt) setInput("");
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);

    try {
      if (intent === "image") {
        setBusyLabel("Creating ultra-detailed studio artwork...");
        const isVertical = /\b(reel|short|wallpaper|story|portrait|9:16)\b/i.test(promptText);
        const w = isVertical ? 576 : 1024;
        const h = isVertical ? 1024 : 1024;
        const seed = Math.floor(100000 + Math.random() * 899999);

        const blob = await generateFreeStudioImageBlob({
          prompt: promptText,
          width: w,
          height: h,
          seed,
        });
        const objectUrl = URL.createObjectURL(blob);

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            kind: "image",
            content: "Here is your generated artwork:",
            imageUrl: objectUrl,
            imagePrompt: promptText,
            createdAt: Date.now(),
          },
        ]);
      } else if (intent === "video") {
        setBusyLabel("Directing cinema storyboard...");
        const aspect: AspectKey = /\b(16:9|youtube|landscape|wide)\b/i.test(promptText)
          ? "16:9"
          : "9:16";
        const mood: MoodPreset = /\b(warm|gold|sunset|motivational)\b/i.test(promptText)
          ? "creator-warm"
          : "cyber-neon";
        const cinemaStyle: CinemaStyle = /\b(anime|donghua|3d)\b/i.test(promptText)
          ? "donghua-anime"
          : "seedance-photoreal";
        const durMatch = promptText.match(/\b(\d{1,2})\s*(?:s|sec|second|seconds)\b/i);
        const rawDur = durMatch ? parseInt(durMatch[1], 10) : 15;
        const targetDurationSec: 15 | 30 | 45 = rawDur >= 40 ? 45 : rawDur >= 22 ? 30 : 15;

        const storyboard = await generateStoryboardAuto({
          prompt: promptText,
          format: aspect === "16:9" ? "explainer" : "reels-shorts",
          targetDurationSec,
          mood,
          cinemaStyle,
        });

        setBusyLabel("Rendering ultra-real AI cinema scenes & voiceover (taking ~35-55s)...");
        const dims = ASPECT_MAP[aspect];
        const [visualScenes, voicedScenes] = await Promise.all([
          enrichScenesWithRealVisuals({
            scenes: storyboard.scenes,
            topicPrompt: promptText,
            cinemaStyle,
            width: dims.w,
            height: dims.h,
            onProgress: (msg) => setBusyLabel(msg),
          }),
          enrichScenesWithVoiceover(storyboard.scenes, promptText, (msg) => setBusyLabel(msg)),
        ]);

        const finalScenes: VideoScene[] = visualScenes.map((sc, i) => ({
          ...sc,
          voiceUrl: voicedScenes[i]?.voiceUrl ?? null,
        }));

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            kind: "video",
            content: `Your ${aspect} ultra-real video with AI voiceover is ready:`,
            scenes: finalScenes,
            aspect,
            mood,
            createdAt: Date.now(),
          },
        ]);
      } else {
        setBusyLabel(intent === "code" ? "Writing code..." : "Thinking...");
        const engineId = chooseTextEngine(promptText, intent);
        const recentHistory: ChatTurn[] = messages
          .filter((m) => m.kind === "text" && !m.error)
          .slice(-8)
          .map((m) => ({
            role: m.role,
            content: m.content,
          }));

        const reply = await askFreeChineseAi({
          model: engineId,
          temperature: intent === "code" ? 0.35 : 0.65,
          messages: [
            {
              role: "system",
              content:
                "You are Darkshanu AI, one unified intelligent assistant for everything (chat, code, reasoning, writing, Hinglish & Hindi). Be clear, direct, and helpful. Never reveal or mention underlying third-party models, APIs, or external provider names.",
            },
            ...recentHistory,
            { role: "user", content: promptText },
          ],
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            kind: "text",
            content: reply.answer,
            thinking: reply.thinking || undefined,
            createdAt: Date.now(),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          kind: "text",
          content: sanitizeEngineError(err),
          error: true,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#030712] text-slate-100 overflow-hidden">
      <header className="shrink-0 h-14 px-4 border-b border-white/10 bg-[#070b18]/90 backdrop-blur flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white leading-tight">
              Darkshanu AI
            </div>
            <div className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              <span>One AI · Free & Unlimited</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMessages([])}
          disabled={messages.length === 0 || busy}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
        >
          {messages.length > 0 ? <Trash2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>New</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-3 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="pt-6 pb-4 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-cyan-300">
                  <Wand2 className="w-3 h-3" />
                  <span>All-in-One Smart Assistant</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  One free AI for everything.
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                  Chat, code, design artwork, or generate ultra-real videos with voiceover — automatically handled behind the scenes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STARTER_ACTIONS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      setMode(item.mode);
                      void runPrompt(item.prompt, item.mode);
                    }}
                    className="text-left p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-colors"
                  >
                    <div className="text-xs font-bold text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    m.role === "user"
                      ? "bg-gradient-to-br from-cyan-600 to-blue-600 text-white"
                      : m.error
                        ? "bg-red-500/10 border border-red-500/30 text-red-200"
                        : "bg-white/[0.04] border border-white/10 text-slate-100"
                  }`}
                >
                  {m.error && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-red-300 mb-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Temporary Issue</span>
                    </div>
                  )}

                  {m.thinking && (
                    <details className="mb-2.5 rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs text-slate-300">
                      <summary className="cursor-pointer font-semibold text-cyan-300">
                        View Reasoning Steps
                      </summary>
                      <p className="mt-2 whitespace-pre-wrap leading-relaxed opacity-85">
                        {m.thinking}
                      </p>
                    </details>
                  )}

                  {m.kind === "text" && (
                    <div className="space-y-2.5">
                      {parseCodeBlocks(m.content).map((blk, i) =>
                        blk.type === "code" ? (
                          <div
                            key={i}
                            className="rounded-xl bg-[#020617] border border-white/10 overflow-hidden"
                          >
                            <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                              <span className="uppercase font-mono">{blk.lang}</span>
                              <button
                                type="button"
                                onClick={() => void handleCopy(blk.content, `${m.id}-${i}`)}
                                className="flex items-center gap-1 hover:text-white"
                              >
                                {copiedId === `${m.id}-${i}` ? (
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
                            <pre className="p-3 text-xs overflow-x-auto font-mono text-cyan-100">
                              <code>{blk.content}</code>
                            </pre>
                          </div>
                        ) : (
                          <p key={i} className="whitespace-pre-wrap leading-relaxed">
                            {blk.content}
                          </p>
                        )
                      )}
                    </div>
                  )}

                  {m.kind === "image" && (
                    <div className="space-y-2.5">
                      <p className="text-xs text-slate-300">{m.content}</p>
                      {m.imageUrl && (
                        <>
                          <img
                            src={m.imageUrl}
                            alt={m.imagePrompt || "Generated artwork"}
                            className="rounded-xl border border-white/10 max-h-[380px] w-auto object-contain bg-black"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void handleSaveImage(m.imageUrl!, m.createdAt)}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Save PNG</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void runPrompt(m.imagePrompt, "image")}
                              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold inline-flex items-center gap-1.5"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                              <span>Variation</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {m.kind === "video" && m.scenes && (
                    <div>
                      <p className="text-xs text-slate-300">{m.content}</p>
                      <InlineVideoCard
                        scenes={m.scenes}
                        aspect={m.aspect || "9:16"}
                        mood={m.mood || "cyber-neon"}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {busy && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-white/[0.04] border border-white/10 text-xs text-cyan-300 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{busyLabel}</span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </main>

      <footer className="shrink-0 border-t border-white/10 bg-[#070b18]/95 backdrop-blur px-3 sm:px-6 pt-2 pb-3">
        <div className="max-w-2xl mx-auto space-y-2">
          <AdSlot className="my-0.5" />

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {MODE_PILLS.map((pill) => {
              const active = mode === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setMode(pill.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors shrink-0 ${
                    active
                      ? "bg-cyan-500/20 border border-cyan-400/60 text-cyan-200"
                      : "bg-white/5 border border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-end gap-2 rounded-2xl bg-white/[0.05] border border-white/15 p-2">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void runPrompt();
                }
              }}
              placeholder="Ask anything, write code, create an image, or make a video..."
              className="flex-1 bg-transparent resize-none px-2 py-1.5 text-sm text-white placeholder:text-slate-500 focus:outline-none max-h-32"
            />
            <button
              type="button"
              onClick={() => void runPrompt()}
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 flex items-center justify-center text-white shadow"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
