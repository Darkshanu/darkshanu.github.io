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
  CheckCircle2,
  Captions,
  Volume2,
  VolumeX,
  Copy,
  RefreshCw,
  Smartphone,
  Bot,
  Check,
  Send,
  Film,
  X,
} from "lucide-react";
import { APK_DOWNLOAD_URL } from "@/lib/siteConfig";
import {
  AspectKey,
  BackdropStyle,
  CameraMove,
  CinemaStyle,
  MoodPreset,
  QUICK_AGENT_PROMPTS,
  VideoFormat,
  VideoScene,
  enrichScenesWithRealVisuals,
  enrichScenesWithVoiceover,
  fetchSceneVisualBlobUrl,
  generateFreeStudioImageBlob,
  generateSrtSubtitles,
  generateStoryboardAuto,
  generateStoryboardFromPrompt,
} from "@/lib/videoAgentEngine";
import {
  generateWan22Video,
  type Wan2VideoResult,
} from "@/lib/wan2VideoEngine";
import {
  VIDEO_AGENT_QUICK_MISSIONS,
  VideoDirectorStep,
  VideoSeoKit,
  runVideoDirectorAgent,
} from "@/lib/videoDirectorAgent";
import { ASPECT_MAP, drawSceneFrame } from "@/lib/videoCanvasRenderer";
import { startAudioMixPlayback, type SynthController } from "@/lib/videoAudioSynth";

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
  const liveAudioRef = useRef<SynthController | null>(null);
  const timeCursorRef = useRef<number>(0);
  const bootQueryHandledRef = useRef<boolean>(false);

  // 1-Prompt Agent state
  const [agentPrompt, setAgentPrompt] = useState(DEFAULT_PROMPT);
  const [format, setFormat] = useState<VideoFormat>("reels-shorts");
  const [cinemaStyle, setCinemaStyle] = useState<CinemaStyle>("seedance-photoreal");
  const [targetDuration, setTargetDuration] = useState<15 | 30 | 45>(30);
  const [mood, setMood] = useState<MoodPreset>("cyber-neon");
  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [rerollingShotId, setRerollingShotId] = useState<string | null>(null);

  // AI Video Director Copilot state
  const [copilotCommand, setCopilotCommand] = useState("");
  const [copilotBusy, setCopilotBusy] = useState(false);
  const [copilotSteps, setCopilotSteps] = useState<VideoDirectorStep[]>([]);
  const [copilotReply, setCopilotReply] = useState<string | null>(null);
  const [copilotSeoKit, setCopilotSeoKit] = useState<VideoSeoKit | null>(null);
  const [seoCopied, setSeoCopied] = useState(false);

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
  const [imgTick, setImgTick] = useState(0);

  // Wan 2.2 real AI video (T2V / I2V .MP4) state
  const [wanBusy, setWanBusy] = useState(false);
  const [wanStatus, setWanStatus] = useState<string | null>(null);
  const [wanError, setWanError] = useState<string | null>(null);
  const [wanResult, setWanResult] = useState<Wan2VideoResult | null>(null);
  const [wanSourceBlob, setWanSourceBlob] = useState<Blob | null>(null);
  const [wanSourceName, setWanSourceName] = useState<string | null>(null);
  const wanResultRef = useRef<Wan2VideoResult | null>(null);

  useEffect(() => {
    wanResultRef.current = wanResult;
  }, [wanResult]);

  useEffect(() => {
    return () => {
      const prev = wanResultRef.current;
      if (prev?.videoUrl) URL.revokeObjectURL(prev.videoUrl);
      if (prev?.seedImageUrl) URL.revokeObjectURL(prev.seedImageUrl);
    };
  }, []);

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
        img.onload = () => setImgTick((t) => t + 1);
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
          return {
            scene: s,
            prevScene: i > 0 ? scenes[i - 1] : null,
            sceneIndex: i,
            localTime: Math.max(0, t - acc),
          };
        }
        acc += s.durationSec;
      }
      return { scene: scenes[0], prevScene: null, sceneIndex: 0, localTime: 0 };
    },
    [scenes]
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenSceneRef.current = null;
  }, []);

  // Synced neural voiceover + soundtrack live preview
  useEffect(() => {
    let cancelled = false;

    const cleanupAudio = async () => {
      stopSpeech();
      if (liveAudioRef.current) {
        const prev = liveAudioRef.current;
        liveAudioRef.current = null;
        await prev.stop();
      }
    };

    if (!isPlaying || !voicePreview || isExporting) {
      void cleanupAudio();
      return;
    }

    const startLive = async () => {
      await cleanupAudio();
      const ctrl = await startAudioMixPlayback({
        bpm,
        mood,
        scenes,
        enableMusic: enableSoundtrack,
        enableVoiceover: true,
        routeToSpeakers: true,
        routeToStream: false,
        loop: true,
        startOffsetSec: timeCursorRef.current,
      });
      if (cancelled) {
        if (ctrl) await ctrl.stop();
        return;
      }
      liveAudioRef.current = ctrl;
    };

    void startLive();

    return () => {
      cancelled = true;
      void cleanupAudio();
    };
  }, [bpm, enableSoundtrack, isExporting, isPlaying, mood, scenes, stopSpeech, voicePreview]);

  // Fallback SpeechSynthesis only for scenes without a generated voiceUrl
  useEffect(() => {
    if (!isPlaying || !voicePreview || isExporting) {
      stopSpeech();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const { scene } = resolveSceneAtTime(currentTime);
    if (scene && !scene.voiceUrl && lastSpokenSceneRef.current !== scene.id) {
      lastSpokenSceneRef.current = scene.id;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(scene.narration || scene.headline);
      utterance.rate = 1.06;
      window.speechSynthesis.speak(utterance);
    }
  }, [isPlaying, voicePreview, isExporting, currentTime, resolveSceneAtTime, stopSpeech]);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  // Live preview render loop (uses timeCursorRef so RAF never restarts on every frame)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderAt = (timeNow: number) => {
      const { scene, prevScene, sceneIndex, localTime } = resolveSceneAtTime(timeNow);
      drawSceneFrame({
        ctx,
        w: dims.w,
        h: dims.h,
        scene,
        prevScene,
        scenes,
        sceneIndex,
        localTime,
        globalTime: timeNow,
        bpm,
        imgCache: imgCacheRef.current,
      });
    };

    renderAt(timeCursorRef.current);

    if (!isPlaying || isExporting) {
      return;
    }

    let raf = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const nextTime = (timeCursorRef.current + dt) % Math.max(0.5, totalDuration);
      timeCursorRef.current = nextTime;
      setCurrentTime(nextTime);
      renderAt(nextTime);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, isExporting, totalDuration, dims, scenes, bpm, resolveSceneAtTime]);

  // Redraw immediately when scrubbing or when scene images decode while paused
  useEffect(() => {
    if (isPlaying || isExporting) return;
    timeCursorRef.current = currentTime;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { scene, prevScene, sceneIndex, localTime } = resolveSceneAtTime(currentTime);
    drawSceneFrame({
      ctx,
      w: dims.w,
      h: dims.h,
      scene,
      prevScene,
      scenes,
      sceneIndex,
      localTime,
      globalTime: currentTime,
      bpm,
      imgCache: imgCacheRef.current,
    });
  }, [currentTime, isPlaying, isExporting, dims, scenes, bpm, resolveSceneAtTime, imgTick]);

  const applyFormatSelection = (nextFormat: VideoFormat) => {
    setFormat(nextFormat);
    if (nextFormat === "reels-shorts") setAspect("9:16");
    else if (nextFormat === "explainer") setAspect("16:9");
    else setAspect("1:1");
  };

  const applyAspectSelection = (nextAspect: AspectKey) => {
    setAspect(nextAspect);
    if (nextAspect === "9:16") setFormat("reels-shorts");
    else if (nextAspect === "16:9") setFormat("explainer");
    else setFormat("promo");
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
      const { scenes: draftedScenes, engineUsed } = await generateStoryboardAuto({
        prompt: activePrompt,
        format: activeFormat,
        targetDurationSec: targetDuration,
        mood: activeMood,
        cinemaStyle: activeStyle,
      });

      setScenes(draftedScenes);
      setSelectedId(draftedScenes[0].id);
      timeCursorRef.current = 0;
      setCurrentTime(0);
      setIsPlaying(true);

      setAgentStatus("Step 2/2: Rendering AI visual scenes & neural voiceover live (shots pop in as ready)...");

      const [visualScenes, voicedScenes] = await Promise.all([
        activeStyle === "motion-minimal"
          ? Promise.resolve(draftedScenes)
          : enrichScenesWithRealVisuals({
              scenes: draftedScenes,
              topicPrompt: activePrompt,
              cinemaStyle: activeStyle,
              width: targetDims.w,
              height: targetDims.h,
              onProgress: (msg) => setAgentStatus(msg),
              onSceneReady: (idx, url) => {
                setScenes((prev) =>
                  prev.map((item, sIdx) => (sIdx === idx ? { ...item, imageUrl: url } : item))
                );
              },
            }),
        enrichScenesWithVoiceover(draftedScenes, activePrompt, (msg) => setAgentStatus(msg)),
      ]);

      const mergedScenes = visualScenes.map((sc, idx) => ({
        ...sc,
        voiceUrl: voicedScenes[idx]?.voiceUrl ?? null,
      }));

      setScenes(mergedScenes);
      setVoicePreview(true);

      const visualHits = mergedScenes.filter((s) => Boolean(s.imageUrl)).length;
      const voiceHits = mergedScenes.filter((s) => Boolean(s.voiceUrl)).length;
      setAgentStatus(
        `Ready! ${mergedScenes.length} shots · ${visualHits} scene visuals · ${voiceHits} voiceover clips (${engineUsed}) — hit Export .WebM!`
      );
    } finally {
      setAgentLoading(false);
    }
  };

  const runCopilotAgent = async (overrideCmd?: string) => {
    const cmd = (overrideCmd ?? copilotCommand).trim();
    if (!cmd || copilotBusy || agentLoading || isExporting) return;

    if (!overrideCmd) setCopilotCommand("");
    setCopilotBusy(true);
    setCopilotSteps([{ id: "boot", label: "Starting AI Video Director Agent...", status: "running" }]);

    try {
      const output = await runVideoDirectorAgent(
        {
          instruction: cmd,
          currentPrompt: agentPrompt,
          format,
          cinemaStyle,
          targetDuration,
          mood,
          bpm,
          scenes,
          selectedSceneId: selectedId,
        },
        (steps, statusText) => {
          setCopilotSteps(steps);
          setAgentStatus(statusText);
        }
      );

      setCopilotSteps(output.steps);
      setCopilotReply(output.reply);

      if (output.nextPrompt) setAgentPrompt(output.nextPrompt);
      if (output.nextFormat) applyFormatSelection(output.nextFormat);
      else if (output.nextAspect) applyAspectSelection(output.nextAspect);
      if (output.nextCinemaStyle) setCinemaStyle(output.nextCinemaStyle);
      if (output.nextTargetDuration) setTargetDuration(output.nextTargetDuration);
      if (output.nextMood) setMood(output.nextMood);
      if (typeof output.nextBpm === "number") setBpm(output.nextBpm);
      if (output.nextScenes && output.nextScenes.length > 0) {
        setScenes(output.nextScenes);
        if (output.intent === "create_video") {
          timeCursorRef.current = 0;
          setCurrentTime(0);
          setIsPlaying(true);
        }
      }
      if (output.nextSelectedId) setSelectedId(output.nextSelectedId);
      if (typeof output.enableVoicePreview === "boolean") {
        setVoicePreview(output.enableVoicePreview);
      }
      if (output.seoKit) {
        setCopilotSeoKit(output.seoKit);
        setSeoCopied(false);
      }
      setAgentStatus(output.reply.replace(/\*\*/g, ""));

      if (output.triggerExportWebm) {
        window.setTimeout(() => {
          void exportWebmVideo();
        }, 120);
      }
    } catch (err) {
      setCopilotReply(err instanceof Error ? err.message : "Agent action failed — please retry.");
    } finally {
      setCopilotBusy(false);
    }
  };

  const copySeoKit = async () => {
    if (!copilotSeoKit) return;
    try {
      await navigator.clipboard.writeText(copilotSeoKit.rawText);
      setSeoCopied(true);
      window.setTimeout(() => setSeoCopied(false), 1800);
    } catch {
      setExportStatus("Clipboard permission denied by browser.");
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
      voiceUrl: null,
    };
    setScenes((prev) => [...prev, newScene]);
    setSelectedId(newScene.id);
  };

  const handleImageUpload = (sceneId: string, file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateScene(sceneId, { imageUrl: url });
  };

  const handleWanSourceUpload = (file: File | null) => {
    if (!file) return;
    setWanSourceBlob(file);
    setWanSourceName(file.name);
    setWanError(null);
  };

  const runWan2Generation = async (override?: {
    prompt?: string;
    imageBlob?: Blob | null;
    sourceLabel?: string;
  }) => {
    const activePrompt = (override?.prompt ?? agentPrompt).trim();
    if (!activePrompt || wanBusy) return;

    const activeImage = override?.imageBlob !== undefined ? override.imageBlob : wanSourceBlob;
    const targetDims = ASPECT_MAP[aspect];

    setWanBusy(true);
    setWanError(null);
    setWanStatus(
      activeImage
        ? `Preparing ${override?.sourceLabel || wanSourceName || "image"} for Wan 2.2 14B Lightning (I2V)...`
        : "Connecting to Wan 2.2 TI2V-5B (T2V)..."
    );

    try {
      const result = await generateWan22Video({
        prompt: activePrompt,
        aspect,
        imageBlob: activeImage,
        fallbackImageGenerator: () =>
          generateFreeStudioImageBlob({
            prompt: activePrompt,
            width: targetDims.w,
            height: targetDims.h,
          }),
        onStatus: (msg) => setWanStatus(msg),
      });

      setWanResult((prev) => {
        if (prev?.videoUrl) URL.revokeObjectURL(prev.videoUrl);
        if (prev?.seedImageUrl) URL.revokeObjectURL(prev.seedImageUrl);
        return result;
      });
      setWanStatus(`Ready via ${result.engine} — ${(result.blob.size / 1024).toFixed(0)} KB .MP4!`);
    } catch (err) {
      setWanError(
        err instanceof Error
          ? err.message
          : "Wan 2.2 ZeroGPU workers are busy right now. Please retry in a moment."
      );
      setWanStatus(null);
    } finally {
      setWanBusy(false);
    }
  };

  const animateSelectedShotWithWan2 = async () => {
    if (!selectedScene || wanBusy) return;
    const shotPrompt = (selectedScene.visualPrompt || selectedScene.headline || agentPrompt).trim();
    let shotBlob: Blob | null = null;
    if (selectedScene.imageUrl) {
      try {
        const res = await fetch(selectedScene.imageUrl);
        if (res.ok) shotBlob = await res.blob();
      } catch {
        shotBlob = null;
      }
    }
    await runWan2Generation({
      prompt: shotPrompt,
      imageBlob: shotBlob,
      sourceLabel: selectedScene.badge,
    });
  };

  const downloadWan2Mp4 = () => {
    if (!wanResult) return;
    const a = document.createElement("a");
    a.href = wanResult.videoUrl;
    a.download = "darkshanu-wan2-video.mp4";
    a.click();
  };

  const downloadSrtFile = () => {
    const srt = generateSrtSubtitles(scenes);
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "darkshanu-video-captions.srt";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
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
    if (liveAudioRef.current) {
      await liveAudioRef.current.stop();
      liveAudioRef.current = null;
    }

    setIsExporting(true);
    setIsPlaying(false);
    setExportStatus("Rendering 30fps video + AI voiceover + soundtrack...");

    let synth: SynthController | null = null;
    try {
      const stream = canvas.captureStream(30);
      synth = await startAudioMixPlayback({
        bpm,
        mood,
        scenes,
        enableMusic: enableSoundtrack,
        enableVoiceover: true,
        routeToSpeakers: false,
        routeToStream: true,
        loop: false,
        startOffsetSec: 0,
      });
      synth?.tracks.forEach((tr) => stream.addTrack(tr));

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
        timeCursorRef.current = t;
        setCurrentTime(t);
        const { scene, prevScene, sceneIndex, localTime } = resolveSceneAtTime(t);
        drawSceneFrame({
          ctx,
          w: dims.w,
          h: dims.h,
          scene,
          prevScene,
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
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
      setExportStatus(`Exported ${(blob.size / 1024).toFixed(0)} KB .WebM video with audio & voiceover!`);
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : "Export failed.");
    } finally {
      if (synth) await synth.stop();
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (bootQueryHandledRef.current || typeof window === "undefined") return;
    bootQueryHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const qPrompt = params.get("prompt");
    const qFormat = params.get("format");
    const validFormat: VideoFormat | undefined =
      qFormat === "reels-shorts" || qFormat === "explainer" || qFormat === "promo"
        ? qFormat
        : undefined;
    if (qPrompt && params.get("autogen") === "1") {
      void runPromptDirector({ prompt: qPrompt, format: validFormat });
    } else if (qPrompt) {
      setAgentPrompt(qPrompt);
      if (validFormat) applyFormatSelection(validFormat);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. Unified 1-Prompt Free AI Video Agent */}
      <div className="glass p-5 rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-blue-950/35 via-black/40 to-cyan-950/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Wand2 className="w-4 h-4 text-cyan-400" />
            <span>Free AI Cinema & Reels Studio · Zero Login · Voiceover · Multi-Shot Export</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
              100% Free Automatic AI
            </span>
            <a
              href={APK_DOWNLOAD_URL}
              className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 inline-flex items-center gap-1.5 transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5" /> Android APK
            </a>
          </div>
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
            disabled={agentLoading || copilotBusy}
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
              disabled={agentLoading || copilotBusy}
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

        {/* Wan 2.2 Real AI Motion Video (.MP4) Generator */}
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-fuchsia-300">
                <Film className="w-3.5 h-3.5" />
                Wan 2.2 Real AI Video (.MP4)
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-200 border border-fuchsia-400/30">
                TI2V-5B T2V · 14B Lightning I2V
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="px-2.5 py-1.5 rounded-xl glass hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-cyan-200 inline-flex items-center gap-1.5 cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{wanSourceName ? "Change I2V Image" : "Optional I2V Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleWanSourceUpload(e.target.files?.[0] || null)}
                />
              </label>

              {wanSourceName && (
                <button
                  type="button"
                  onClick={() => {
                    setWanSourceBlob(null);
                    setWanSourceName(null);
                  }}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-red-500/20 text-[10px] font-semibold text-white/80 inline-flex items-center gap-1"
                  title="Clear I2V source image"
                >
                  <span className="max-w-[110px] truncate">{wanSourceName}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              <button
                type="button"
                onClick={() => void runWan2Generation()}
                disabled={wanBusy || !agentPrompt.trim()}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-cyan-500 hover:brightness-110 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow shadow-fuchsia-500/20"
              >
                {wanBusy ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Film className="w-3.5 h-3.5" />
                )}
                <span>{wanBusy ? "Generating .MP4..." : wanSourceBlob ? "Animate I2V (.MP4)" : "Generate Wan 2.2 (.MP4)"}</span>
              </button>
            </div>
          </div>

          {wanStatus && (
            <div className="text-[11px] text-fuchsia-200 flex items-center gap-1.5">
              {wanBusy ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              )}
              <span>{wanStatus}</span>
            </div>
          )}

          {wanError && (
            <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
              {wanError}
            </div>
          )}

          {wanResult && (
            <div className="rounded-2xl bg-black/55 border border-fuchsia-400/30 p-3 flex flex-col sm:flex-row gap-3 items-center">
              <video
                src={wanResult.videoUrl}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[260px] w-auto rounded-xl border border-white/10 bg-black"
              />
              <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
                <div className="text-xs font-extrabold text-white">{wanResult.engine}</div>
                <p className="text-[11px] text-white/60">
                  Real neural motion clip ({(wanResult.blob.size / 1024).toFixed(0)} KB · {wanResult.mimeType}) generated with zero watermark.
                </p>
                {wanResult.seedImageUrl && (
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <img
                      src={wanResult.seedImageUrl}
                      alt="Wan 2.2 seed keyframe"
                      className="w-10 h-10 rounded-lg object-cover border border-white/15"
                    />
                    <span className="text-[10px] text-white/50">Auto-generated keyframe used for I2V</span>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={downloadWan2Mp4}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .MP4
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWanResult((prev) => {
                        if (prev?.videoUrl) URL.revokeObjectURL(prev.videoUrl);
                        if (prev?.seedImageUrl) URL.revokeObjectURL(prev.seedImageUrl);
                        return null;
                      });
                      setWanStatus(null);
                    }}
                    className="px-3 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-white/75"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Autonomous AI Video Director Copilot */}
      <div className="glass p-4 sm:p-5 rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/35 via-slate-950/70 to-cyan-950/25 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-cyan-400 flex items-center justify-center text-white shadow shadow-cyan-500/20">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2">
                <span>AI Video Director Agent</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  Timeline Copilot
                </span>
              </div>
              <p className="text-[11px] text-white/55">
                Hinglish ya English me command do — script rewrite, climax twist shot, AI voiceover, camera pacing ya YouTube SEO kit instant ready!
              </p>
            </div>
          </div>
        </div>

        {/* 1-Tap Video Agent Power Actions */}
        <div className="flex flex-wrap gap-1.5">
          {VIDEO_AGENT_QUICK_MISSIONS.map((mission) => (
            <button
              key={mission.label}
              type="button"
              disabled={copilotBusy || agentLoading || isExporting}
              onClick={() => void runCopilotAgent(mission.command)}
              className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-indigo-500/20 border border-white/10 hover:border-cyan-400/40 text-[11px] font-bold text-cyan-200 transition-all disabled:opacity-45"
            >
              {mission.label}
            </button>
          ))}
        </div>

        {/* Natural Language Agent Command Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runCopilotAgent();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={copilotCommand}
            onChange={(e) => setCopilotCommand(e.target.value)}
            placeholder="Command AI Video Agent (e.g. 'Captions Hinglish me viral banao', '+ twist climax shot jodo', 'YouTube SEO kit banao')..."
            className="flex-1 rounded-2xl bg-black/50 border border-white/15 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={copilotBusy || agentLoading || isExporting || !copilotCommand.trim()}
            className="sm:w-40 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:brightness-110 disabled:opacity-45 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 shadow"
          >
            {copilotBusy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{copilotBusy ? "Working..." : "Run Agent"}</span>
          </button>
        </form>

        {/* Agent Step Pills & Reply */}
        {copilotSteps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {copilotSteps.map((s) => (
              <span
                key={s.id}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  s.status === "done"
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                    : s.status === "running"
                      ? "bg-cyan-500/20 border-cyan-400/45 text-cyan-200"
                      : "bg-red-500/15 border-red-500/30 text-red-300"
                }`}
              >
                {s.status === "done" ? "✓" : s.status === "running" ? "▸" : "!"} {s.label}
              </span>
            ))}
          </div>
        )}

        {copilotReply && (
          <div className="rounded-2xl bg-black/45 border border-white/10 px-3.5 py-2.5 text-xs text-slate-200">
            {copilotReply.replace(/\*\*/g, "")}
          </div>
        )}

        {copilotSeoKit && (
          <div className="rounded-2xl bg-black/55 border border-cyan-500/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                Viral YouTube Shorts & Instagram Reels Kit
              </span>
              <button
                type="button"
                onClick={copySeoKit}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[11px] font-bold inline-flex items-center gap-1"
              >
                {seoCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {seoCopied ? "Copied!" : "Copy Kit"}
              </button>
            </div>
            <div className="space-y-1 text-xs text-white/90">
              <div>
                <span className="text-white/50 font-semibold">Title: </span>
                <span className="font-bold text-white">{copilotSeoKit.title}</span>
              </div>
              <div>
                <span className="text-white/50 font-semibold">Opening Hook: </span>
                <span>{copilotSeoKit.hook}</span>
              </div>
              <div>
                <span className="text-white/50 font-semibold">Caption: </span>
                <span className="text-white/80">{copilotSeoKit.description}</span>
              </div>
              <div className="text-[11px] text-cyan-300 font-mono break-words pt-0.5">
                {copilotSeoKit.hashtags.join(" ")}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Studio Preview + Multi-Shot Editor */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Render Monitor */}
        <div className="lg:col-span-5 min-w-0 space-y-3">
          <div className="glass rounded-3xl border border-white/10 p-3 flex flex-col items-center bg-black/50">
            <div className="w-full flex items-center justify-between px-1 pb-2">
              <span className="text-[11px] font-bold text-white/60">CINEMA MONITOR · 30 FPS</span>
              <div className="flex gap-1">
                {(Object.keys(ASPECT_MAP) as AspectKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => applyAspectSelection(key)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                      aspect === key ? "bg-blue-600 text-white" : "glass text-white/60"
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full h-[360px] sm:h-[420px] flex items-center justify-center rounded-2xl border border-white/10 bg-black/80 overflow-hidden p-2">
              <canvas
                ref={canvasRef}
                width={dims.w}
                height={dims.h}
                style={{ aspectRatio: `${dims.w} / ${dims.h}` }}
                className="max-w-full max-h-full w-auto h-auto rounded-xl bg-black object-contain"
              />
            </div>

            <div className="w-full pt-3 space-y-2.5 px-1">
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.05}
                value={currentTime}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setIsPlaying(false);
                  timeCursorRef.current = v;
                  setCurrentTime(v);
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
                    title="Preview narration voice & music during playback"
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
        <div className="lg:col-span-7 min-w-0 space-y-5">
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
                  className={`flex-shrink-0 px-3 py-2 rounded-xl border text-left transition-all min-w-[172px] flex items-center gap-2.5 ${
                    selectedScene.id === s.id
                      ? "border-cyan-400 bg-cyan-500/15"
                      : "border-white/10 glass hover:border-white/25"
                  }`}
                >
                  {s.imageUrl ? (
                    <img
                      src={s.imageUrl}
                      alt={s.headline}
                      className="w-9 h-12 rounded-lg object-cover shrink-0 border border-white/15"
                    />
                  ) : (
                    <div className="w-9 h-12 rounded-lg shrink-0 bg-gradient-to-br from-slate-800 to-cyan-950/80 border border-white/10 flex items-center justify-center text-[9px] font-bold text-cyan-300/80">
                      AI
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-cyan-300 truncate max-w-[116px]">
                      {s.badge || `SHOT ${idx + 1}`} · {s.durationSec}s
                    </div>
                    <div className="text-xs font-bold text-white truncate max-w-[116px]">
                      {s.headline || "Untitled"}
                    </div>
                    <div className="text-[9px] text-emerald-300/85 truncate max-w-[116px]">
                      {s.imageUrl ? "Visual Ready" : "Synth Frame"}
                    </div>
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
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void animateSelectedShotWithWan2()}
                    disabled={wanBusy}
                    className="text-xs px-3 py-1 rounded-lg bg-fuchsia-500/20 text-fuchsia-200 hover:bg-fuchsia-500/30 border border-fuchsia-400/30 font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {wanBusy ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Film className="w-3.5 h-3.5" />
                    )}
                    {wanBusy ? "Animating..." : "Wan 2.2 .MP4"}
                  </button>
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
        </div>
      </div>
    </div>
  );
}
