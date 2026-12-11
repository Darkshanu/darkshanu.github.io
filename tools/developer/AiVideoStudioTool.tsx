"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Wand2,
  Play,
  Pause,
  Plus,
  Trash2,
  Download,
  ImagePlus,
  Music,
  Sparkles,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Captions,
  Volume2,
  VolumeX,
  Copy,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import {
  AspectKey,
  BackdropStyle,
  CameraMove,
  CinemaStyle,
  MoodPreset,
  QUICK_AGENT_PROMPTS,
  VideoFormat,
  VideoScene,
  fetchSceneVisualBlobUrl,
  generateSrtSubtitles,
  generateStoryboardAuto,
  generateStoryboardFromPrompt,
} from "@/lib/videoAgentEngine";
import { ASPECT_MAP, drawSceneFrame } from "@/lib/videoCanvasRenderer";
import { startSynthSoundtrack } from "@/lib/videoAudioSynth";

const OPEN_VIDEO_MODELS = [
  { id: "Wan-AI/Wan2.1-T2V-14B", label: "Alibaba Wan 2.1 Cinema (14B)" },
  { id: "Lightricks/LTX-Video", label: "LTX-Video Fast Diffusion" },
  { id: "THUDM/CogVideoX-5b", label: "CogVideoX-5B Cinema" },
];

const DEFAULT_PROMPT = "A futuristic samurai walking through neon rain in neo-Tokyo searching for lost memory";

const INITIAL_SCENES: VideoScene[] = generateStoryboardFromPrompt({
  prompt: DEFAULT_PROMPT,
  format: "reels-shorts",
  targetDurationSec: 30,
  mood: "cyber-neon",
  cinemaStyle: "seedance-photoreal",
});

export default function AiVideoStudioTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const lastSpokenSceneRef = useRef<string | null>(null);

  // 1-Prompt Agent state
  const [agentPrompt, setAgentPrompt] = useState(DEFAULT_PROMPT);
  const [format, setFormat] = useState<VideoFormat>("reels-shorts");
  const [cinemaStyle, setCinemaStyle] = useState<CinemaStyle>("seedance-photoreal");
  const [targetDuration, setTargetDuration] = useState<15 | 30 | 45>(30);
  const [mood, setMood] = useState<MoodPreset>("cyber-neon");
  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [rerollingShotId, setRerollingShotId] = useState<string | null>(null);

  // Timeline & Render state
  const [scenes, setScenes] = useState<VideoScene[]>(INITIAL_SCENES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SCENES[0].id);
  const [aspect, setAspect] = useState<AspectKey>("9:16");
  const [bpm, setBpm] = useState(124);
  const [enableSoundtrack, setEnableSoundtrack] = useState(true);
  const [voicePreview, setVoicePreview] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Optional Advanced Custom Engine Drawer (tucked away)
  const [showAdvancedDrawer, setShowAdvancedDrawer] = useState(false);
  const [llmEndpoint, setLlmEndpoint] = useState("https://api.groq.com/openai/v1/chat/completions");
  const [llmModel, setLlmModel] = useState("llama-3.3-70b-versatile");
  const [llmApiKey, setLlmApiKey] = useState("");
  const [aiPrompt, setAiPrompt] = useState(
    "Cinematic neon cyberpunk drone shot over Tokyo rain, 4k anamorphic"
  );
  const [aiModel, setAiModel] = useState(OPEN_VIDEO_MODELS[0].id);
  const [hfToken, setHfToken] = useState("");
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [aiVideoUrl, setAiVideoUrl] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const totalDuration = useMemo(
    () => scenes.reduce((acc, s) => acc + Math.max(1, s.durationSec), 0),
    [scenes]
  );

  const selectedScene = useMemo(
    () => scenes.find((s) => s.id === selectedId) || scenes[0],
    [scenes, selectedId]
  );

  const dims = ASPECT_MAP[aspect];

  // Preload scene visuals (blob URLs so canvas export stays taint-free)
  useEffect(() => {
    for (const s of scenes) {
      if (s.imageUrl && !imgCacheRef.current.has(s.imageUrl)) {
        const img = new Image();
        img.src = s.imageUrl;
        imgCacheRef.current.set(s.imageUrl, img);
      }
    }
  }, [scenes]);

  const resolveSceneAtTime = useCallback(
    (t: number) => {
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) {
        const s = scenes[i];
        if (t <= acc + s.durationSec || i === scenes.length - 1) {
          return { scene: s, sceneIndex: i, localTime: Math.max(0, t - acc) };
        }
        acc += s.durationSec;
      }
      return { scene: scenes[0], sceneIndex: 0, localTime: 0 };
    },
    [scenes]
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenSceneRef.current = null;
  }, []);

  // Optional live SpeechSynthesis preview
  useEffect(() => {
    if (!isPlaying || !voicePreview || isExporting) {
      stopSpeech();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const { scene } = resolveSceneAtTime(currentTime);
    if (scene && lastSpokenSceneRef.current !== scene.id) {
      lastSpokenSceneRef.current = scene.id;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(scene.narration || scene.headline);
      utterance.rate = 1.06;
      window.speechSynthesis.speak(utterance);
    }
  }, [isPlaying, voicePreview, isExporting, currentTime, resolveSceneAtTime, stopSpeech]);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  // Live preview render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    let tCursor = currentTime;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (isPlaying && !isExporting) {
        tCursor = (tCursor + dt) % Math.max(0.5, totalDuration);
        setCurrentTime(tCursor);
      }
      const timeNow = isPlaying ? tCursor : currentTime;
      const { scene, sceneIndex, localTime } = resolveSceneAtTime(timeNow);
      drawSceneFrame({
        ctx,
        w: dims.w,
        h: dims.h,
        scene,
        scenes,
        sceneIndex,
        localTime,
        globalTime: timeNow,
        bpm,
        imgCache: imgCacheRef.current,
      });
      if (isPlaying && !isExporting) {
        raf = requestAnimationFrame(tick);
      }
    };

    if (isPlaying && !isExporting) {
      raf = requestAnimationFrame(tick);
    } else {
      const { scene, sceneIndex, localTime } = resolveSceneAtTime(currentTime);
      drawSceneFrame({
        ctx,
        w: dims.w,
        h: dims.h,
        scene,
        scenes,
        sceneIndex,
        localTime,
        globalTime: currentTime,
        bpm,
        imgCache: imgCacheRef.current,
      });
    }

    return () => cancelAnimationFrame(raf);
  }, [isPlaying, isExporting, currentTime, totalDuration, dims, scenes, bpm, resolveSceneAtTime]);

  const applyFormatSelection = (nextFormat: VideoFormat) => {
    setFormat(nextFormat);
    if (nextFormat === "reels-shorts") setAspect("9:16");
    else if (nextFormat === "explainer") setAspect("16:9");
    else setAspect("1:1");
  };

  const runPromptDirector = async (override?: {
    prompt?: string;
    format?: VideoFormat;
    mood?: MoodPreset;
    cinemaStyle?: CinemaStyle;
  }) => {
    const activePrompt = (override?.prompt ?? agentPrompt).trim();
    if (!activePrompt) return;

    const activeFormat = override?.format ?? format;
    const activeMood = override?.mood ?? mood;
    const activeStyle = override?.cinemaStyle ?? cinemaStyle;
    const nextAspect: AspectKey =
      activeFormat === "reels-shorts" ? "9:16" : activeFormat === "explainer" ? "16:9" : "1:1";
    const targetDims = ASPECT_MAP[nextAspect];

    if (override?.prompt) setAgentPrompt(override.prompt);
    if (override?.format) applyFormatSelection(override.format);
    if (override?.mood) setMood(override.mood);
    if (override?.cinemaStyle) setCinemaStyle(override.cinemaStyle);

    stopSpeech();
    setAgentLoading(true);
    setAgentStatus("Step 1/2: Writing multi-shot cinema script & captions...");

    try {
      const { scenes: draftedScenes, engineUsed } = await generateStoryboardAuto(
        {
          prompt: activePrompt,
          format: activeFormat,
          targetDurationSec: targetDuration,
          mood: activeMood,
          cinemaStyle: activeStyle,
        },
        llmApiKey.trim()
          ? { endpointUrl: llmEndpoint, apiKey: llmApiKey, model: llmModel }
          : undefined
      );

      setScenes(draftedScenes);
      setSelectedId(draftedScenes[0].id);
      setCurrentTime(0);
      setIsPlaying(true);

      if (activeStyle === "motion-minimal") {
        setAgentStatus(
          `Ready! ${draftedScenes.length} motion shots (${targetDuration}s) crafted via ${engineUsed}.`
        );
        return;
      }

      setAgentStatus(`Step 2/2: Rendering AI cinema visuals (0/${draftedScenes.length} scenes)...`);

      // Hydrate 2 shots at a time so visuals appear smoothly without rate-limit spikes
      let hydrated = [...draftedScenes];
      let doneCount = 0;
      let visualHits = 0;

      for (let i = 0; i < draftedScenes.length; i += 2) {
        const batch = draftedScenes.slice(i, i + 2);
        const results = await Promise.all(
          batch.map((shot) =>
            fetchSceneVisualBlobUrl({
              visualPrompt: shot.visualPrompt,
              cinemaStyle: activeStyle,
              width: targetDims.w,
              height: targetDims.h,
            })
          )
        );
        results.forEach((blobUrl, offset) => {
          doneCount += 1;
          if (blobUrl) {
            visualHits += 1;
            hydrated[i + offset] = { ...hydrated[i + offset], imageUrl: blobUrl };
          }
        });
        setScenes([...hydrated]);
        setAgentStatus(
          `Step 2/2: Rendering AI cinema visuals (${doneCount}/${draftedScenes.length} scenes)...`
        );
      }

      setAgentStatus(
        visualHits > 0
          ? `Ready! ${hydrated.length} shots + ${visualHits} AI visuals + karaoke captions — hit Export .WebM!`
          : `Ready! ${hydrated.length} motion shots crafted via ${engineUsed} — hit Export .WebM!`
      );
    } finally {
      setAgentLoading(false);
    }
  };

  const rerollSelectedVisual = async () => {
    if (!selectedScene) return;
    setRerollingShotId(selectedScene.id);
    try {
      const styleToUse = cinemaStyle === "motion-minimal" ? "seedance-photoreal" : cinemaStyle;
      const blobUrl = await fetchSceneVisualBlobUrl({
        visualPrompt: selectedScene.visualPrompt || selectedScene.headline,
        cinemaStyle: styleToUse,
        width: dims.w,
        height: dims.h,
      });
      if (blobUrl) {
        updateScene(selectedScene.id, { imageUrl: blobUrl });
        setExportStatus("Generated fresh AI frame for selected shot!");
      } else {
        setExportStatus("Visual node busy right now — procedural motion frame stays active.");
      }
    } finally {
      setRerollingShotId(null);
    }
  };

  const updateScene = (id: string, patch: Partial<VideoScene>) => {
    setScenes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addScene = () => {
    const nextIdx = scenes.length + 1;
    const newScene: VideoScene = {
      id: `s-${Date.now()}`,
      badge: `SCENE 0${nextIdx}`,
      headline: `KEY MOMENT #${nextIdx}`,
      narration: "Customize your karaoke caption and AI scene visual prompt here.",
      visualPrompt: agentPrompt || "cinematic neon night skyline",
      durationSec: 4,
      backdrop: "aurora",
      camera: "zoom-in",
      primaryColor: "#3b82f6",
      accentColor: "#22d3ee",
      imageUrl: null,
    };
    setScenes((prev) => [...prev, newScene]);
    setSelectedId(newScene.id);
  };

  const handleImageUpload = (sceneId: string, file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateScene(sceneId, { imageUrl: url });
  };

  const downloadSrtFile = () => {
    const srt = generateSrtSubtitles(scenes);
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "darkshanu-video-captions.srt";
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus("Downloaded synchronized .SRT captions file!");
  };

  const copyScriptToClipboard = async () => {
    const scriptText = scenes
      .map((s, i) => `[${i + 1}] (${s.badge} · ${s.durationSec}s) ${s.headline}\nCaption: ${s.narration}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(scriptText);
      setExportStatus("Copied full multi-shot script to clipboard!");
    } catch {
      setExportStatus("Clipboard permission denied by browser.");
    }
  };

  const exportWebmVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      setExportStatus("MediaRecorder is not supported in this browser.");
      return;
    }

    stopSpeech();
    setIsExporting(true);
    setIsPlaying(false);
    setExportStatus("Rendering 30fps video + synth soundtrack in-browser...");

    let synth: ReturnType<typeof startSynthSoundtrack> = null;
    try {
      const stream = canvas.captureStream(30);
      if (enableSoundtrack) {
        synth = startSynthSoundtrack(bpm, mood);
        synth?.tracks.forEach((tr) => stream.addTrack(tr));
      }

      const mimeCandidates = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const ctx = canvas.getContext("2d")!;
      const fps = 30;
      const totalFrames = Math.ceil(totalDuration * fps);
      const donePromise = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start();
      for (let f = 0; f <= totalFrames; f++) {
        const t = f / fps;
        setCurrentTime(t);
        const { scene, sceneIndex, localTime } = resolveSceneAtTime(t);
        drawSceneFrame({
          ctx,
          w: dims.w,
          h: dims.h,
          scene,
          scenes,
          sceneIndex,
          localTime,
          globalTime: t,
          bpm,
          imgCache: imgCacheRef.current,
        });
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }
      recorder.stop();
      await donePromise;

      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "darkshanu-cinema-video.webm";
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Exported ${(blob.size / 1024).toFixed(0)} KB .WebM video successfully!`);
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : "Export failed.");
    } finally {
      if (synth) await synth.stop();
      setIsExporting(false);
    }
  };

  const generateOpenAiVideoClip = async () => {
    setAiError(null);
    const endpoint = customEndpoint.trim() || `https://api-inference.huggingface.co/models/${aiModel}`;
    if (!customEndpoint.trim() && !hfToken.trim()) {
      setAiError("Enter a custom inference URL or token to invoke direct video diffusion.");
      return;
    }
    setAiLoading(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (hfToken.trim()) headers.Authorization = `Bearer ${hfToken.trim()}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({ inputs: aiPrompt }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`API ${res.status}: ${msg.slice(0, 160)}`);
      }
      const blob = await res.blob();
      setAiVideoUrl(URL.createObjectURL(blob));
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "AI generation request failed.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Unified 1-Prompt Free AI Video Agent */}
      <div className="glass p-5 rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-blue-950/35 via-black/40 to-cyan-950/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Wand2 className="w-4 h-4 text-cyan-400" />
            <span>Free AI Cinema & Reels Studio · Zero Login · Zero Watermark · Multi-Shot Export</span>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
            100% Free Automatic AI
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <textarea
            rows={2}
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
            placeholder="Describe any video idea, story, or Reel (English or Hinglish)..."
            className="flex-1 rounded-2xl bg-black/50 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400"
          />
          <button
            onClick={() => runPromptDirector()}
            disabled={agentLoading}
            className="md:w-56 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:brightness-110 disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <Sparkles className="w-4 h-4" />
            {agentLoading ? "Creating Video..." : "Generate Free Video"}
          </button>
        </div>

        {/* Cinema Visual Engine + Format + Duration + Mood */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-white/50 font-semibold">Cinema Engine:</span>
            {([
              ["seedance-photoreal", "Seedance Photoreal"],
              ["donghua-anime", "Donghua 3D Anime"],
              ["cyber-neon", "Cyberpunk 2099"],
              ["motion-minimal", "Motion Vector"],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setCinemaStyle(val)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  cinemaStyle === val
                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950"
                    : "glass text-white/75 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-white/50 font-semibold">Format:</span>
            {([
              ["reels-shorts", "9:16 Reels"],
              ["explainer", "16:9 YouTube"],
              ["promo", "1:1 Promo"],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => applyFormatSelection(val)}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  format === val ? "bg-cyan-500 text-slate-950" : "glass text-white/75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-white/50 font-semibold">Length:</span>
            {([15, 30, 45] as const).map((sec) => (
              <button
                key={sec}
                onClick={() => setTargetDuration(sec)}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  targetDuration === sec ? "bg-blue-600 text-white" : "glass text-white/75"
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-white/50 font-semibold">Color Mood:</span>
            {([
              ["cyber-neon", "Neon"],
              ["high-energy", "Energy"],
              ["minimal-pro", "Minimal"],
              ["creator-warm", "Warm"],
            ] as const).map(([mVal, mLabel]) => (
              <button
                key={mVal}
                onClick={() => setMood(mVal)}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  mood === mVal ? "bg-purple-600 text-white" : "glass text-white/75"
                }`}
              >
                {mLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Quick-try example chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold text-white/45">Quick Try:</span>
          {QUICK_AGENT_PROMPTS.map((q) => (
            <button
              key={q.label}
              disabled={agentLoading}
              onClick={() =>
                runPromptDirector({
                  prompt: q.prompt,
                  format: q.format,
                  mood: q.mood,
                  cinemaStyle: q.cinemaStyle,
                })
              }
              className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-cyan-200 transition-colors disabled:opacity-50"
            >
              {q.label}
            </button>
          ))}
        </div>

        {agentStatus && (
          <div className="text-xs text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> {agentStatus}
          </div>
        )}
      </div>

      {/* 2. Studio Preview + Multi-Shot Editor */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Render Monitor */}
        <div className="lg:col-span-5 space-y-3">
          <div className="glass rounded-3xl border border-white/10 p-3 flex flex-col items-center bg-black/50">
            <div className="w-full flex items-center justify-between px-1 pb-2">
              <span className="text-[11px] font-bold text-white/60">CINEMA MONITOR · 30 FPS</span>
              <div className="flex gap-1">
                {(Object.keys(ASPECT_MAP) as AspectKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setAspect(key)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                      aspect === key ? "bg-blue-600 text-white" : "glass text-white/60"
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <canvas
              ref={canvasRef}
              width={dims.w}
              height={dims.h}
              className="max-h-[430px] w-auto rounded-2xl border border-white/10 bg-black"
            />

            <div className="w-full pt-3 space-y-2.5 px-1">
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.05}
                value={currentTime}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTime(Number(e.target.value));
                }}
                className="w-full accent-cyan-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsPlaying((p) => !p)}
                    disabled={isExporting}
                    className="px-3 py-2 rounded-xl glass text-xs font-bold flex items-center gap-1.5 hover:bg-white/10"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPlaying ? "Pause" : "Play"}
                  </button>
                  <button
                    onClick={() => setVoicePreview((v) => !v)}
                    title="Preview narration voice during playback"
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 ${
                      voicePreview ? "bg-emerald-600/80 text-white" : "glass text-white/70"
                    }`}
                  >
                    {voicePreview ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    Voice
                  </button>
                </div>

                <span className="text-xs font-mono text-white/60">
                  {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
                </span>

                <button
                  onClick={exportWebmVideo}
                  disabled={isExporting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isExporting ? "Rendering..." : "Export .WebM"}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={downloadSrtFile}
                  className="flex-1 py-1.5 px-3 rounded-xl glass hover:bg-white/10 text-[11px] font-semibold text-cyan-300 flex items-center justify-center gap-1.5"
                >
                  <Captions className="w-3.5 h-3.5" /> Download .SRT
                </button>
                <button
                  onClick={copyScriptToClipboard}
                  className="flex-1 py-1.5 px-3 rounded-xl glass hover:bg-white/10 text-[11px] font-semibold text-white/80 flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Script
                </button>
              </div>

              {exportStatus && (
                <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> {exportStatus}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Multi-Shot Timeline & Active Shot Inspector */}
        <div className="lg:col-span-7 space-y-5">
          {/* Timeline Strip */}
          <div className="glass p-4 rounded-2xl border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white/70">
                Storyboard Shots ({scenes.length} · {totalDuration}s)
              </span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableSoundtrack}
                    onChange={(e) => setEnableSoundtrack(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <Music className="w-3.5 h-3.5 text-cyan-400" /> Synth Audio ({bpm} BPM)
                </label>
                <button
                  onClick={addScene}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Shot
                </button>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {scenes.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`flex-shrink-0 px-3.5 py-2.5 rounded-xl border text-left transition-all min-w-[148px] ${
                    selectedScene.id === s.id
                      ? "border-cyan-400 bg-cyan-500/15"
                      : "border-white/10 glass hover:border-white/25"
                  }`}
                >
                  <div className="text-[10px] font-bold text-cyan-300 truncate max-w-[130px]">
                    {s.badge || `SHOT ${idx + 1}`} · {s.durationSec}s
                  </div>
                  <div className="text-xs font-bold text-white truncate max-w-[130px]">
                    {s.headline || "Untitled"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Shot Editor */}
          {selectedScene && (
            <div className="glass p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Edit Selected Shot</h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={rerollSelectedVisual}
                    disabled={rerollingShotId === selectedScene.id}
                    className="text-xs px-3 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        rerollingShotId === selectedScene.id ? "animate-spin" : ""
                      }`}
                    />
                    {rerollingShotId === selectedScene.id ? "Rendering Frame..." : "New AI Frame"}
                  </button>
                  {scenes.length > 1 && (
                    <button
                      onClick={() => {
                        const next = scenes.filter((s) => s.id !== selectedScene.id);
                        setScenes(next);
                        setSelectedId(next[0].id);
                      }}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={selectedScene.badge}
                  onChange={(e) => updateScene(selectedScene.id, { badge: e.target.value })}
                  placeholder="Badge"
                  className="rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-cyan-300 font-bold"
                />
                <input
                  type="text"
                  value={selectedScene.headline}
                  onChange={(e) => updateScene(selectedScene.id, { headline: e.target.value })}
                  placeholder="Kinetic Headline"
                  className="sm:col-span-2 rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white font-semibold"
                />
              </div>

              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={selectedScene.narration}
                  onChange={(e) => updateScene(selectedScene.id, { narration: e.target.value })}
                  placeholder="Karaoke caption / spoken line..."
                  className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={selectedScene.visualPrompt}
                  onChange={(e) => updateScene(selectedScene.id, { visualPrompt: e.target.value })}
                  placeholder="AI Scene Visual Prompt (used by New AI Frame)..."
                  className="w-full rounded-xl bg-black/35 border border-white/10 px-3.5 py-2 text-[11px] text-cyan-100/80"
                />
              </div>

              <div className="grid sm:grid-cols-4 gap-3">
                <select
                  value={selectedScene.backdrop}
                  onChange={(e) => updateScene(selectedScene.id, { backdrop: e.target.value as BackdropStyle })}
                  className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
                >
                  <option value="aurora">Aurora Glow</option>
                  <option value="cyber-grid">Cyber Grid</option>
                  <option value="liquid-neon">Liquid Neon</option>
                  <option value="geometric-pulse">Geometric Pulse</option>
                  <option value="noir-spotlight">Noir Spotlight</option>
                </select>
                <select
                  value={selectedScene.camera}
                  onChange={(e) => updateScene(selectedScene.id, { camera: e.target.value as CameraMove })}
                  className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
                >
                  <option value="zoom-in">Zoom In</option>
                  <option value="zoom-out">Zoom Out</option>
                  <option value="pan-left">Pan Left</option>
                  <option value="pan-right">Pan Right</option>
                  <option value="shake-impact">Impact Shake</option>
                  <option value="static">Static</option>
                </select>
                <label className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white flex items-center justify-between">
                  <span>Dur (s)</span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={selectedScene.durationSec}
                    onChange={(e) =>
                      updateScene(selectedScene.id, {
                        durationSec: Math.max(1, Number(e.target.value) || 3),
                      })
                    }
                    className="w-12 bg-transparent text-right font-bold focus:outline-none"
                  />
                </label>
                <label className="rounded-xl glass border border-white/10 px-3 py-2 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/10">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{selectedScene.imageUrl ? "Replace Img" : "Upload Img"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(selectedScene.id, e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-white/70">
                <label className="flex items-center gap-2">
                  Primary{" "}
                  <input
                    type="color"
                    value={selectedScene.primaryColor}
                    onChange={(e) => updateScene(selectedScene.id, { primaryColor: e.target.value })}
                    className="w-7 h-7 bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2">
                  Accent{" "}
                  <input
                    type="color"
                    value={selectedScene.accentColor}
                    onChange={(e) => updateScene(selectedScene.id, { accentColor: e.target.value })}
                    className="w-7 h-7 bg-transparent cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2 ml-auto">
                  BPM{" "}
                  <input
                    type="number"
                    min={60}
                    max={180}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value) || 124)}
                    className="w-16 rounded-lg bg-black/40 border border-white/10 px-2 py-1 text-white"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Collapsible Advanced Custom Engine Drawer (hidden by default) */}
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <button
              onClick={() => setShowAdvancedDrawer((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-[11px] font-semibold text-white/60 hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5" />
                Advanced: Custom GPU / Open-Weights Diffusion Node (Optional)
              </span>
              {showAdvancedDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showAdvancedDrawer && (
              <div className="px-5 pb-5 space-y-4 border-t border-white/10 pt-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-white/75">Custom Script LLM Endpoint</div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={llmEndpoint}
                      onChange={(e) => setLlmEndpoint(e.target.value)}
                      placeholder="OpenAI-compatible URL"
                      className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={llmModel}
                      onChange={(e) => setLlmModel(e.target.value)}
                      placeholder="Model ID"
                      className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="password"
                      value={llmApiKey}
                      onChange={(e) => setLlmApiKey(e.target.value)}
                      placeholder="Optional API Key"
                      className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="text-[11px] font-bold text-white/75">
                    Custom Video Diffusion Bridge (Wan 2.1 / LTX-Video / CogVideoX)
                  </div>
                  <textarea
                    rows={2}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-xs text-white"
                  />
                  <div className="grid sm:grid-cols-3 gap-2">
                    <select
                      value={aiModel}
                      onChange={(e) => setAiModel(e.target.value)}
                      className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
                    >
                      {OPEN_VIDEO_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="password"
                      value={hfToken}
                      onChange={(e) => setHfToken(e.target.value)}
                      placeholder="HF Token (hf_...)"
                      className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={customEndpoint}
                      onChange={(e) => setCustomEndpoint(e.target.value)}
                      placeholder="Colab / ComfyUI URL"
                      className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <button
                    onClick={generateOpenAiVideoClip}
                    disabled={aiLoading}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiLoading ? "Generating Clip..." : "Generate Diffusion Clip"}
                  </button>
                  {aiError && (
                    <div className="text-xs text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /> {aiError}
                    </div>
                  )}
                  {aiVideoUrl && (
                    <video src={aiVideoUrl} controls className="w-full rounded-xl border border-white/10 mt-2" />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
