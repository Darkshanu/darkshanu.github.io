"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Film,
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
} from "lucide-react";

type BackdropStyle = "aurora" | "cyber-grid" | "liquid-neon" | "noir-spotlight";
type CameraMove = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "shake-impact" | "static";
type AspectKey = "9:16" | "16:9" | "1:1";

interface VideoScene {
  id: string;
  headline: string;
  subline: string;
  durationSec: number;
  backdrop: BackdropStyle;
  camera: CameraMove;
  primaryColor: string;
  accentColor: string;
  imageUrl: string | null;
}

const ASPECT_MAP: Record<AspectKey, { w: number; h: number; label: string }> = {
  "9:16": { w: 540, h: 960, label: "9:16 Reels / Shorts" },
  "16:9": { w: 960, h: 540, label: "16:9 YouTube / Web" },
  "1:1": { w: 720, h: 720, label: "1:1 Square Social" },
};

const OPEN_VIDEO_MODELS = [
  { id: "Wan-AI/Wan2.1-T2V-14B", label: "Alibaba Wan 2.1 T2V (Open Weights)" },
  { id: "Lightricks/LTX-Video", label: "LTX-Video (Fast Diffusion)" },
  { id: "THUDM/CogVideoX-5b", label: "CogVideoX-5B (Zhipu Open)" },
];

const INITIAL_SCENES: VideoScene[] = [
  {
    id: "s1",
    headline: "CREATE CINEMA",
    subline: "Zero GPU Bill · 100% Free In-Browser",
    durationSec: 3,
    backdrop: "aurora",
    camera: "zoom-in",
    primaryColor: "#6366f1",
    accentColor: "#22d3ee",
    imageUrl: null,
  },
  {
    id: "s2",
    headline: "MULTI-SHOT TIMELINE",
    subline: "Reference Images · Camera Keyframes",
    durationSec: 3,
    backdrop: "cyber-grid",
    camera: "pan-left",
    primaryColor: "#ec4899",
    accentColor: "#38bdf8",
    imageUrl: null,
  },
  {
    id: "s3",
    headline: "EXPORT INSTANTLY",
    subline: "Built by @Darkshanu · Open Source",
    durationSec: 3,
    backdrop: "liquid-neon",
    camera: "shake-impact",
    primaryColor: "#10b981",
    accentColor: "#facc15",
    imageUrl: null,
  },
];

function drawSceneFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  localTime: number,
  globalTime: number,
  imgCache: Map<string, HTMLImageElement>
) {
  const progress = Math.min(1, Math.max(0, localTime / Math.max(0.2, scene.durationSec)));
  const easeOut = 1 - Math.pow(1 - progress, 3);

  // 1. Base Backdrop
  ctx.fillStyle = "#040712";
  ctx.fillRect(0, 0, w, h);

  if (scene.backdrop === "aurora") {
    const grad = ctx.createRadialGradient(
      w * (0.3 + 0.4 * Math.sin(globalTime * 0.9)),
      h * (0.35 + 0.25 * Math.cos(globalTime * 0.7)),
      w * 0.05,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.9
    );
    grad.addColorStop(0, scene.primaryColor + "cc");
    grad.addColorStop(0.45, scene.accentColor + "55");
    grad.addColorStop(1, "#030712");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.backdrop === "cyber-grid") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#050510");
    grad.addColorStop(0.55, scene.primaryColor + "33");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = scene.accentColor + "55";
    ctx.lineWidth = 1.5;
    const horizon = h * 0.52;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * (w * 0.04), horizon);
      ctx.lineTo(w * 0.5 + i * (w * 0.28), h);
      ctx.stroke();
    }
    const offset = (globalTime * 1.4) % 1;
    for (let r = 0; r < 10; r++) {
      const t = (r + offset) / 10;
      const y = horizon + Math.pow(t, 2) * (h - horizon);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (scene.backdrop === "liquid-neon") {
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.5 + 0.28 * Math.sin(globalTime * (0.8 + i * 0.3) + i * 2));
      const cy = h * (0.5 + 0.28 * Math.cos(globalTime * (0.6 + i * 0.25) + i));
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.55);
      g.addColorStop(0, (i % 2 === 0 ? scene.primaryColor : scene.accentColor) + "88");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    spot.addColorStop(0, scene.primaryColor + "77");
    spot.addColorStop(1, "#020308");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Camera Transform & Reference Image
  ctx.save();
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (scene.camera === "zoom-in") scale = 1 + easeOut * 0.14;
  else if (scene.camera === "zoom-out") scale = 1.16 - easeOut * 0.14;
  else if (scene.camera === "pan-left") {
    scale = 1.1;
    tx = (0.5 - easeOut) * w * 0.08;
  } else if (scene.camera === "pan-right") {
    scale = 1.1;
    tx = (easeOut - 0.5) * w * 0.08;
  } else if (scene.camera === "shake-impact" && localTime < 0.45) {
    const decay = 1 - localTime / 0.45;
    tx = Math.sin(localTime * 65) * 14 * decay;
    ty = Math.cos(localTime * 55) * 10 * decay;
    scale = 1.05 + decay * 0.08;
  }

  ctx.translate(w / 2 + tx, h / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  if (scene.imageUrl) {
    const img = imgCache.get(scene.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      ctx.globalAlpha = 0.72;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(3, 7, 18, 0.35)";
      ctx.fillRect(0, 0, w, h);
    }
  }

  // 3. Kinetic Typography Overlay
  const textFade = Math.min(1, localTime / 0.35);
  const ySlide = (1 - Math.min(1, Math.pow(localTime / 0.45, 0.6))) * 34;
  ctx.globalAlpha = textFade;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const titleSize = Math.round(w * 0.078);
  ctx.font = `800 ${titleSize}px Inter, system-ui, sans-serif`;
  ctx.shadowColor = scene.accentColor + "88";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(scene.headline || "MOTION STUDIO", w / 2, h * 0.46 + ySlide, w * 0.86);

  const subSize = Math.round(w * 0.032);
  ctx.shadowBlur = 0;
  ctx.font = `600 ${subSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = scene.accentColor;
  ctx.fillText(scene.subline || "", w / 2, h * 0.55 + ySlide * 1.2, w * 0.84);
  ctx.restore();

  // 4. Subtle Progress Bar HUD
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(w * 0.08, h - 24, w * 0.84, 3);
  ctx.fillStyle = scene.accentColor;
  ctx.fillRect(w * 0.08, h - 24, w * 0.84 * progress, 3);
}

export default function AiVideoStudioTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const [scenes, setScenes] = useState<VideoScene[]>(INITIAL_SCENES);
  const [selectedId, setSelectedId] = useState<string>("s1");
  const [aspect, setAspect] = useState<AspectKey>("9:16");
  const [bpm, setBpm] = useState(124);
  const [enableBeatAudio, setEnableBeatAudio] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Optional BYO AI Diffusion Clip Bridge
  const [aiPrompt, setAiPrompt] = useState("Cinematic neon cyberpunk drone shot over Tokyo rain, 4k anamorphic");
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

  // Preload uploaded reference images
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
      for (const s of scenes) {
        if (t <= acc + s.durationSec || s === scenes[scenes.length - 1]) {
          return { scene: s, localTime: Math.max(0, t - acc) };
        }
        acc += s.durationSec;
      }
      return { scene: scenes[0], localTime: 0 };
    },
    [scenes]
  );

  // Live preview animation loop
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
      const { scene, localTime } = resolveSceneAtTime(isPlaying ? tCursor : currentTime);
      drawSceneFrame(ctx, dims.w, dims.h, scene, localTime, isPlaying ? tCursor : currentTime, imgCacheRef.current);
      if (isPlaying && !isExporting) {
        raf = requestAnimationFrame(tick);
      }
    };

    if (isPlaying && !isExporting) {
      raf = requestAnimationFrame(tick);
    } else {
      const { scene, localTime } = resolveSceneAtTime(currentTime);
      drawSceneFrame(ctx, dims.w, dims.h, scene, localTime, currentTime, imgCacheRef.current);
    }

    return () => cancelAnimationFrame(raf);
  }, [isPlaying, isExporting, currentTime, totalDuration, dims, resolveSceneAtTime]);

  const updateScene = (id: string, patch: Partial<VideoScene>) => {
    setScenes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const addScene = () => {
    const nextIdx = scenes.length + 1;
    const newScene: VideoScene = {
      id: `s-${Date.now()}`,
      headline: `SCENE ${nextIdx}`,
      subline: "Custom Segment Motion",
      durationSec: 3,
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

  const exportWebmVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      setExportStatus("MediaRecorder is not supported in this browser.");
      return;
    }

    setIsExporting(true);
    setIsPlaying(false);
    setExportStatus("Rendering 30fps multi-shot video in-browser...");

    try {
      const stream = canvas.captureStream(30);
      let audioCtx: AudioContext | null = null;
      let beatTimer: number | null = null;

      if (enableBeatAudio && typeof AudioContext !== "undefined") {
        audioCtx = new AudioContext();
        const dest = audioCtx.createMediaStreamDestination();
        const playKick = () => {
          if (!audioCtx) return;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(130, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(42, audioCtx.currentTime + 0.14);
          gain.gain.setValueAtTime(0.28, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
          osc.connect(gain);
          gain.connect(dest);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.17);
        };
        playKick();
        beatTimer = window.setInterval(playKick, Math.round((60 / Math.max(60, bpm)) * 1000));
        dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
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
        const { scene, localTime } = resolveSceneAtTime(t);
        drawSceneFrame(ctx, dims.w, dims.h, scene, localTime, t, imgCacheRef.current);
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }
      recorder.stop();
      await donePromise;

      if (beatTimer !== null) clearInterval(beatTimer);
      if (audioCtx) await audioCtx.close();

      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "darkshanu-seedance-studio.webm";
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Exported ${(blob.size / 1024).toFixed(0)} KB .webm video!`);
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  const generateOpenAiVideoClip = async () => {
    setAiError(null);
    const endpoint = customEndpoint.trim() || `https://api-inference.huggingface.co/models/${aiModel}`;
    if (!customEndpoint.trim() && !hfToken.trim()) {
      setAiError("Paste a Hugging Face token (hf_...) or your local Colab / ComfyUI endpoint URL to generate an AI diffusion clip.");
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
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
          <Film className="w-4 h-4" />
          <span>Hybrid Seedance-Style Multi-Shot Video Studio · 100% Free Browser Render + Open-Weights AI Bridge</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(ASPECT_MAP) as AspectKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setAspect(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                aspect === key ? "bg-blue-600 text-white" : "glass hover:bg-white/10"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Canvas Monitor */}
        <div className="lg:col-span-5 space-y-3">
          <div className="glass rounded-3xl border border-white/10 p-3 flex flex-col items-center bg-black/50">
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
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={isExporting}
                  className="px-3.5 py-2 rounded-xl glass text-xs font-bold flex items-center gap-1.5 hover:bg-white/10"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? "Pause" : "Play"}
                </button>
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
              {exportStatus && (
                <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> {exportStatus}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Multi-Shot Timeline & Scene Inspector */}
        <div className="lg:col-span-7 space-y-5">
          {/* Timeline Strip */}
          <div className="glass p-4 rounded-2xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white/70">
                Multi-Shot Segments ({scenes.length})
              </span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableBeatAudio}
                    onChange={(e) => setEnableBeatAudio(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <Music className="w-3.5 h-3.5 text-cyan-400" /> {bpm} BPM Kick
                </label>
                <button
                  onClick={addScene}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Scene
                </button>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {scenes.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`flex-shrink-0 px-3.5 py-2.5 rounded-xl border text-left transition-all min-w-[140px] ${
                    selectedScene.id === s.id
                      ? "border-cyan-400 bg-cyan-500/15"
                      : "border-white/10 glass hover:border-white/25"
                  }`}
                >
                  <div className="text-[10px] font-bold text-cyan-300">
                    SHOT {idx + 1} · {s.durationSec}s
                  </div>
                  <div className="text-xs font-bold text-white truncate max-w-[130px]">
                    {s.headline || "Untitled"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Scene Editor */}
          {selectedScene && (
            <div className="glass p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Edit Selected Shot</h3>
                {scenes.length > 1 && (
                  <button
                    onClick={() => {
                      const next = scenes.filter((s) => s.id !== selectedScene.id);
                      setScenes(next);
                      setSelectedId(next[0].id);
                    }}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Shot
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={selectedScene.headline}
                  onChange={(e) => updateScene(selectedScene.id, { headline: e.target.value })}
                  placeholder="Main kinetic headline"
                  className="rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={selectedScene.subline}
                  onChange={(e) => updateScene(selectedScene.id, { subline: e.target.value })}
                  placeholder="Subtitle / caption"
                  className="rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div className="grid sm:grid-cols-4 gap-3">
                <select
                  value={selectedScene.backdrop}
                  onChange={(e) => updateScene(selectedScene.id, { backdrop: e.target.value as BackdropStyle })}
                  className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
                >
                  <option value="aurora">Aurora</option>
                  <option value="cyber-grid">Cyber Grid</option>
                  <option value="liquid-neon">Liquid Neon</option>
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
                    max={10}
                    value={selectedScene.durationSec}
                    onChange={(e) => updateScene(selectedScene.id, { durationSec: Math.max(1, Number(e.target.value) || 2) })}
                    className="w-12 bg-transparent text-right font-bold focus:outline-none"
                  />
                </label>
                <label className="rounded-xl glass border border-white/10 px-3 py-2 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/10">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{selectedScene.imageUrl ? "Change Img" : "Ref Image"}</span>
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
                  Primary <input type="color" value={selectedScene.primaryColor} onChange={(e) => updateScene(selectedScene.id, { primaryColor: e.target.value })} className="w-7 h-7 bg-transparent cursor-pointer" />
                </label>
                <label className="flex items-center gap-2">
                  Accent <input type="color" value={selectedScene.accentColor} onChange={(e) => updateScene(selectedScene.id, { accentColor: e.target.value })} className="w-7 h-7 bg-transparent cursor-pointer" />
                </label>
                <label className="flex items-center gap-2 ml-auto">
                  BPM <input type="number" min={60} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value) || 120)} className="w-16 rounded-lg bg-black/40 border border-white/10 px-2 py-1 text-white" />
                </label>
              </div>
            </div>
          )}

          {/* Optional Open-Weights AI Video Generator Bridge */}
          <div className="glass p-5 rounded-2xl border border-indigo-500/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
              <Cpu className="w-4 h-4" />
              <span>Optional Open-Weights AI Diffusion Clip (Wan 2.1 / LTX-Video / CogVideoX)</span>
            </div>
            <p className="text-[11px] text-white/55">
              Connect your own Hugging Face token or local Google Colab / ComfyUI API endpoint to generate AI diffusion clips (leaves browser only for your chosen endpoint).
            </p>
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
                  <option key={m.id} value={m.id}>{m.label}</option>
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
                placeholder="Or Colab/ComfyUI URL"
                className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              onClick={generateOpenAiVideoClip}
              disabled={aiLoading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? "Generating AI Clip..." : "Generate AI Diffusion Clip"}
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
      </div>
    </div>
  );
}
