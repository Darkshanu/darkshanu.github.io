"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Captions,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Home,
  ImagePlus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wrench,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { ChatTurn } from "@/lib/freeAiClient";
import {
  AgentArtifact,
  AgentStep,
  AgentToolSuggestion,
  runSuperAgent,
} from "@/lib/superAgent";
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
import { generateWan22Video } from "@/lib/wan2VideoEngine";

type StudioMode = "agent" | "auto" | "chat" | "code" | "image" | "video" | "wan2";

interface TextBlock {
  type: "text" | "code";
  lang?: string;
  content: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  kind: "text" | "image" | "video" | "wan2";
  content: string;
  thinking?: string;
  steps?: AgentStep[];
  artifacts?: AgentArtifact[];
  suggestedTools?: AgentToolSuggestion[];
  imageUrl?: string;
  imagePrompt?: string;
  videoUrl?: string;
  videoBlob?: Blob;
  videoEngine?: string;
  seedImageUrl?: string;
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
  { id: "agent", label: "AI Agent" },
  { id: "auto", label: "Auto" },
  { id: "chat", label: "Chat" },
  { id: "code", label: "Code" },
  { id: "image", label: "Image" },
  { id: "video", label: "Video" },
  { id: "wan2", label: "Wan 2.2" },
];

const STARTER_ACTIONS: Array<{
  title: string;
  subtitle: string;
  prompt: string;
  mode: StudioMode;
}> = [
  {
    title: "Dev Secrets & Security Pack",
    subtitle: "1-tap 16-char strong password + 2 UUID v4 + SHA-256 hash",
    prompt: "Generate a 16 char strong password, 2 UUID v4, and SHA-256 hash for darkshanu-api",
    mode: "agent",
  },
  {
    title: "Website SEO & Launch Pack",
    subtitle: "Meta title, OpenGraph tags, Google indexing slug & tips",
    prompt: "Generate SEO meta tags and slug for Darkshanu Free AI Studio tools website",
    mode: "agent",
  },
  {
    title: "Generate 1-Prompt Video",
    subtitle: "Ultra-real AI scenes + voiceover + .WebM export",
    prompt: "ek futuristic neon city me bike race ki 15s ultra real video banao",
    mode: "video",
  },
  {
    title: "Wan 2.2 Real AI Video",
    subtitle: "Direct neural motion video (.MP4) — zero watermark",
    prompt: "A futuristic cyberpunk samurai walking through neon rain in neo-Tokyo, smooth cinematic camera",
    mode: "wan2",
  },
  {
    title: "Write Code & Hinglish Answers",
    subtitle: "React/Python scripts, JSON fixing & step-by-step explanations",
    prompt: "Write a clean responsive React login card component using Tailwind CSS",
    mode: "code",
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
  const [mode, setMode] = useState<StudioMode>("agent");
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Thinking...");
  const [liveSteps, setLiveSteps] = useState<AgentStep[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isApkMode, setIsApkMode] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const bootQueryHandledRef = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, liveSteps]);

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

  const runPrompt = useCallback(
    async (overridePrompt?: string, overrideMode?: StudioMode) => {
      const promptText = (overridePrompt ?? input).trim();
      if (!promptText || busy) return;

      const chosenMode = overrideMode ?? mode;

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
      setLiveSteps([]);

      try {
        if (chosenMode === "wan2") {
          const isLandscape = /\b(16:9|landscape|youtube|widescreen|wide)\b/i.test(promptText);
          const isSquare = /\b(1:1|square|promo)\b/i.test(promptText);
          const wanAspect: AspectKey = isLandscape ? "16:9" : isSquare ? "1:1" : "9:16";
          const wanDims = ASPECT_MAP[wanAspect];

          setBusyLabel("Connecting to Wan 2.2 real AI video engine...");
          const wanRes = await generateWan22Video({
            prompt: promptText,
            aspect: wanAspect,
            fallbackImageGenerator: () =>
              generateFreeStudioImageBlob({
                prompt: promptText,
                width: wanDims.w,
                height: wanDims.h,
              }),
            onStatus: (msg) => setBusyLabel(msg),
          });

          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              kind: "wan2",
              content: `Your real AI motion video (.MP4) is ready via ${wanRes.engine}:`,
              videoUrl: wanRes.videoUrl,
              videoBlob: wanRes.blob,
              videoEngine: wanRes.engine,
              seedImageUrl: wanRes.seedImageUrl,
              aspect: wanAspect,
              createdAt: Date.now(),
            },
          ]);
          return;
        }

        const recentHistory: ChatTurn[] = messages
          .filter((m) => m.kind === "text" && !m.error)
          .slice(-6)
          .map((m) => ({
            role: m.role,
            content: m.content,
          }));

        setBusyLabel(
          chosenMode === "video"
            ? "Directing ultra-real cinema storyboard..."
            : chosenMode === "image"
              ? "Creating ultra-detailed studio artwork..."
              : "AI Agent executing workflow..."
        );

        const agentRes = await runSuperAgent({
          prompt: promptText,
          history: recentHistory,
          forceVideo: chosenMode === "video",
          forceImage: chosenMode === "image",
          forceCode: chosenMode === "code",
          onStepsUpdate: (nextSteps) => {
            setLiveSteps(nextSteps);
            const active = nextSteps.find((s) => s.status === "running");
            if (active) setBusyLabel(`${active.toolName}: ${active.label}`);
          },
        });

        if (agentRes.shouldGenerateImage) {
          const spec = agentRes.shouldGenerateImage;
          setBusyLabel("Rendering ultra-detailed studio artwork...");
          const seed = Math.floor(100000 + Math.random() * 899999);
          const blob = await generateFreeStudioImageBlob({
            prompt: spec.prompt,
            width: spec.width,
            height: spec.height,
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
              steps: agentRes.steps,
              artifacts: agentRes.artifacts,
              suggestedTools: agentRes.suggestedTools,
              imageUrl: objectUrl,
              imagePrompt: spec.prompt,
              createdAt: Date.now(),
            },
          ]);
        } else if (agentRes.shouldGenerateVideo) {
          const vid = agentRes.shouldGenerateVideo;
          setBusyLabel("Directing cinema storyboard...");
          const storyboard = await generateStoryboardAuto({
            prompt: vid.prompt,
            format: vid.aspect === "16:9" ? "explainer" : "reels-shorts",
            targetDurationSec: vid.targetDurationSec,
            mood: vid.mood,
            cinemaStyle: vid.cinemaStyle,
          });

          setBusyLabel("Rendering ultra-real AI cinema scenes & voiceover...");
          const dims = ASPECT_MAP[vid.aspect];
          const [visualScenes, voicedScenes] = await Promise.all([
            enrichScenesWithRealVisuals({
              scenes: storyboard.scenes,
              topicPrompt: vid.prompt,
              cinemaStyle: vid.cinemaStyle,
              width: dims.w,
              height: dims.h,
              onProgress: (msg) => setBusyLabel(msg),
            }),
            enrichScenesWithVoiceover(storyboard.scenes, vid.prompt, (msg) => setBusyLabel(msg)),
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
              content: `Your ${vid.aspect} ultra-real video with AI voiceover is ready:`,
              steps: agentRes.steps,
              artifacts: agentRes.artifacts,
              suggestedTools: agentRes.suggestedTools,
              scenes: finalScenes,
              aspect: vid.aspect,
              mood: vid.mood,
              createdAt: Date.now(),
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              kind: "text",
              content: agentRes.summary,
              thinking: agentRes.thinking,
              steps: agentRes.steps,
              artifacts: agentRes.artifacts,
              suggestedTools: agentRes.suggestedTools,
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
        setLiveSteps([]);
        setBusy(false);
      }
    },
    [busy, input, messages, mode]
  );

  useEffect(() => {
    if (bootQueryHandledRef.current || typeof window === "undefined") return;
    bootQueryHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    setIsApkMode(params.get("apk") === "1");
    const qPrompt = params.get("prompt");
    const qMode = params.get("mode") as StudioMode | null;
    if (qMode && MODE_PILLS.some((p) => p.id === qMode)) {
      setMode(qMode);
    }
    if (qPrompt) {
      void runPrompt(qPrompt, qMode && MODE_PILLS.some((p) => p.id === qMode) ? qMode : "agent");
    }
  }, [runPrompt]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#030712] text-slate-100 overflow-hidden">
      <header className="shrink-0 h-14 px-4 border-b border-white/10 bg-[#070b18]/90 backdrop-blur flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white leading-tight">
              Darkshanu AI Agent
            </div>
            <div className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              <span>30+ Tools · Voice &amp; Video · Free &amp; Unlimited</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isApkMode && (
            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">All Tools</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMessages([])}
            disabled={messages.length === 0 || busy}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
          >
            {messages.length > 0 ? <Trash2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>New</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-3 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="pt-5 pb-4 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-cyan-300">
                  <Sparkles className="w-3 h-3" />
                  <span>Autonomous Multi-Tool AI Agent</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Har kaam ek prompt me.
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                  Password/UUID/Hash, JSON fix, SEO tags, Coding, AI artwork, ya voiceover ke saath
                  video — bas likho, Agent khud sahi tools chalata hai.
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
                  className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-3 ${
                    m.role === "user"
                      ? "bg-gradient-to-br from-cyan-600 to-blue-600 text-white"
                      : m.error
                        ? "bg-red-500/10 border border-red-500/30 text-red-200"
                        : "bg-white/[0.04] border border-white/10 text-slate-100"
                  }`}
                >
                  {m.error && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-red-300">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Temporary Issue</span>
                    </div>
                  )}

                  {m.steps && m.steps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.steps.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[10px] font-semibold text-emerald-300"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{s.toolName}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {m.thinking && (
                    <details className="rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs text-slate-300">
                      <summary className="cursor-pointer font-semibold text-cyan-300">
                        View Reasoning Steps
                      </summary>
                      <p className="mt-2 whitespace-pre-wrap leading-relaxed opacity-85">
                        {m.thinking}
                      </p>
                    </details>
                  )}

                  {m.artifacts && m.artifacts.length > 0 && (
                    <div className="space-y-2.5">
                      {m.artifacts.map((art) => (
                        <div
                          key={art.id}
                          className="rounded-xl bg-[#020617] border border-cyan-500/25 overflow-hidden"
                        >
                          <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between text-[11px] text-cyan-300">
                            <span className="font-bold truncate">
                              [{art.badge}] {art.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy(art.content, art.id)}
                              className="flex items-center gap-1 text-slate-300 hover:text-white shrink-0 ml-2"
                            >
                              {copiedId === art.id ? (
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

                          {art.kind === "keyvalue" && art.pairs ? (
                            <div className="p-2.5 space-y-1.5">
                              {art.pairs.map((kv, idx) => (
                                <div
                                  key={`${art.id}-kv-${idx}`}
                                  className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[10px] text-slate-400 font-semibold">
                                      {kv.label}
                                    </div>
                                    <div className="font-mono text-cyan-100 break-all">
                                      {kv.value}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopy(kv.value, `${art.id}-${idx}`)}
                                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold shrink-0"
                                  >
                                    {copiedId === `${art.id}-${idx}` ? "Copied" : "Copy"}
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <pre className="p-3 text-xs overflow-x-auto font-mono text-cyan-100">
                              <code>{art.content}</code>
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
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

                  {m.kind === "wan2" && m.videoUrl && (
                    <div className="space-y-2.5">
                      <p className="text-xs text-slate-300">{m.content}</p>
                      <div className="rounded-2xl border border-fuchsia-400/30 bg-black/55 p-3 space-y-2.5">
                        <div className="flex justify-center">
                          <video
                            src={m.videoUrl}
                            controls
                            autoPlay
                            loop
                            playsInline
                            className="max-h-[340px] w-auto rounded-xl border border-white/10 bg-black"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1.5 text-fuchsia-300 font-semibold">
                            <Film className="w-3.5 h-3.5" />
                            <span>{m.videoEngine || "Wan 2.2"}</span>
                          </span>
                          {m.videoBlob && (
                            <button
                              type="button"
                              onClick={() =>
                                void triggerBlobDownload(
                                  m.videoBlob!,
                                  `darkshanu-wan2-${Date.now()}.mp4`
                                )
                              }
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download .MP4</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {m.suggestedTools && m.suggestedTools.length > 0 && (
                    <div className="pt-1 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Open Specialized Tool
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {m.suggestedTools.map((tool) => (
                          <Link
                            key={tool.id}
                            href={tool.href}
                            className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 flex items-center justify-between gap-2 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {tool.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {tool.category}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 shrink-0">
                              <Wrench className="w-3 h-3" />
                              <ArrowUpRight className="w-3 h-3" />
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {busy && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-white/[0.04] border border-white/10 text-xs text-cyan-300 space-y-2 max-w-[90%]">
                <div className="flex items-center gap-2 font-semibold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>{busyLabel}</span>
                </div>
                {liveSteps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {liveSteps.map((s) => (
                      <span
                        key={s.id}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          s.status === "done"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                            : s.status === "running"
                              ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                              : "bg-white/5 border-white/10 text-slate-400"
                        }`}
                      >
                        {s.status === "done" ? "✓" : s.status === "running" ? "▸" : "•"} {s.toolName}
                      </span>
                    ))}
                  </div>
                )}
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
              placeholder="Agent ko koi bhi kaam bol do (Password, SEO, JSON, Code, Image, Video)..."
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
