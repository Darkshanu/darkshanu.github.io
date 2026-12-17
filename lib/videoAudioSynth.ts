import type { MoodPreset, VideoScene } from "./videoAgentEngine";

export interface SynthController {
  tracks: MediaStreamTrack[];
  voiceCount: number;
  stop: () => Promise<void>;
}

export interface AudioMixOptions {
  bpm: number;
  mood: MoodPreset;
  scenes?: VideoScene[];
  enableMusic?: boolean;
  enableVoiceover?: boolean;
  routeToSpeakers?: boolean;
  routeToStream?: boolean;
  loop?: boolean;
  startOffsetSec?: number;
}

const MOOD_FREQUENCIES: Record<MoodPreset, number[]> = {
  "cyber-neon": [130.81, 155.56, 196.0, 233.08], // C minor 7
  "high-energy": [146.83, 174.61, 220.0, 261.63], // D minor 7
  "minimal-pro": [110.0, 130.81, 164.81, 196.0], // A minor 7
  "creator-warm": [130.81, 164.81, 196.0, 246.94], // C major 7
};

async function decodeSceneVoiceBuffers(
  audioCtx: AudioContext,
  scenes: VideoScene[]
): Promise<Map<string, AudioBuffer>> {
  const map = new Map<string, AudioBuffer>();
  await Promise.all(
    scenes.map(async (scene) => {
      if (!scene.voiceUrl) return;
      try {
        const res = await fetch(scene.voiceUrl);
        if (!res.ok) return;
        const raw = await res.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(raw.slice(0));
        map.set(scene.id, decoded);
      } catch {
        // Ignore un-decodable audio clip
      }
    })
  );
  return map;
}

/**
 * Studio audio engine: mixes AI voiceover clips (with auto-ducking & tempo fit)
 * + warm filtered cinematic music & transition whooshes for both live preview and WebM export.
 */
export async function startAudioMixPlayback(
  options: AudioMixOptions
): Promise<SynthController | null> {
  if (typeof AudioContext === "undefined") return null;

  const audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      // Autoplay restriction may keep suspended until explicit user interaction
    }
  }

  const dest = options.routeToStream !== false ? audioCtx.createMediaStreamDestination() : null;
  const master = audioCtx.createDynamicsCompressor();
  master.threshold.setValueAtTime(-14, audioCtx.currentTime);
  master.knee.setValueAtTime(16, audioCtx.currentTime);
  master.ratio.setValueAtTime(4, audioCtx.currentTime);
  master.attack.setValueAtTime(0.004, audioCtx.currentTime);
  master.release.setValueAtTime(0.18, audioCtx.currentTime);

  if (dest) master.connect(dest);
  if (options.routeToSpeakers) master.connect(audioCtx.destination);

  const musicBus = audioCtx.createGain();
  musicBus.gain.value = options.enableMusic !== false ? 0.85 : 0;
  musicBus.connect(master);

  const voiceBus = audioCtx.createGain();
  voiceBus.gain.value = 1.05;
  voiceBus.connect(master);

  const scenes = options.scenes || [];
  const enableVoice = options.enableVoiceover !== false && scenes.length > 0;
  const voiceBuffers = enableVoice
    ? await decodeSceneVoiceBuffers(audioCtx, scenes)
    : new Map<string, AudioBuffer>();

  const chords = MOOD_FREQUENCIES[options.mood];
  const padOscs: OscillatorNode[] = [];
  const activeVoiceSources: AudioBufferSourceNode[] = [];
  const activeTimers: number[] = [];
  let stopped = false;

  // Warm low-pass ambient chord pad
  if (options.enableMusic !== false) {
    const padFilter = audioCtx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 680;
    const padGain = audioCtx.createGain();
    padGain.gain.value = 0.055;
    padFilter.connect(padGain);
    padGain.connect(musicBus);

    chords.slice(0, 3).forEach((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq * 2;
      osc.connect(padFilter);
      osc.start();
      padOscs.push(osc);
    });
  }

  let stepIndex = 0;
  const triggerStep = () => {
    if (stopped || options.enableMusic === false) return;
    const now = audioCtx.currentTime;

    // Punchy sub kick
    const kickOsc = audioCtx.createOscillator();
    const kickGain = audioCtx.createGain();
    kickOsc.type = "sine";
    kickOsc.frequency.setValueAtTime(140, now);
    kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    kickGain.gain.setValueAtTime(0.24, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    kickOsc.connect(kickGain);
    kickGain.connect(musicBus);
    kickOsc.start(now);
    kickOsc.stop(now + 0.18);

    // Filtered bass pulse
    const bassFilter = audioCtx.createBiquadFilter();
    bassFilter.type = "lowpass";
    bassFilter.frequency.setValueAtTime(480, now);
    const bassOsc = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(chords[stepIndex % chords.length] / 2, now);
    bassGain.gain.setValueAtTime(0.08, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(musicBus);
    bassOsc.start(now);
    bassOsc.stop(now + 0.25);

    // Subtle crisp off-beat shimmer pulse
    const hatOsc = audioCtx.createOscillator();
    const hatGain = audioCtx.createGain();
    const beatDur = 60 / Math.max(60, options.bpm);
    const offTime = now + beatDur * 0.5;
    hatOsc.type = "square";
    hatOsc.frequency.setValueAtTime(6400, offTime);
    hatGain.gain.setValueAtTime(0.012, offTime);
    hatGain.gain.exponentialRampToValueAtTime(0.0005, offTime + 0.045);
    hatOsc.connect(hatGain);
    hatGain.connect(musicBus);
    hatOsc.start(offTime);
    hatOsc.stop(offTime + 0.05);

    stepIndex += 1;
  };

  triggerStep();
  const intervalMs = Math.round((60 / Math.max(60, options.bpm)) * 1000);
  const beatTimer = window.setInterval(triggerStep, intervalMs);
  activeTimers.push(beatTimer);

  const scheduleVoiceCycle = (cycleOffsetSec: number) => {
    if (stopped || voiceBuffers.size === 0 || scenes.length === 0) return;

    const baseCtxTime = audioCtx.currentTime + 0.06;
    let sceneCursorSec = 0;

    scenes.forEach((scene) => {
      const dur = Math.max(1, scene.durationSec);
      const sceneStart = sceneCursorSec;
      const sceneEnd = sceneCursorSec + dur;
      sceneCursorSec = sceneEnd;

      if (sceneEnd <= cycleOffsetSec) return;

      const buf = voiceBuffers.get(scene.id);
      if (!buf) return;

      const clipOffset = Math.max(0, cycleOffsetSec - sceneStart);
      if (clipOffset >= buf.duration - 0.1) return;

      const delaySec = Math.max(0, sceneStart - cycleOffsetSec);
      const playAt = baseCtxTime + delaySec;

      const maxAllowed = Math.max(1.2, dur - 0.12);
      const rate = buf.duration > maxAllowed
        ? Math.min(1.24, Math.max(0.95, buf.duration / maxAllowed))
        : 1.0;

      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.setValueAtTime(rate, playAt);
      src.connect(voiceBus);

      const expectedPlayDur = Math.min(maxAllowed, (buf.duration - clipOffset) / rate);
      if (options.enableMusic !== false) {
        musicBus.gain.setValueAtTime(0.85, Math.max(audioCtx.currentTime, playAt - 0.05));
        musicBus.gain.linearRampToValueAtTime(0.28, playAt + 0.08);
        musicBus.gain.setValueAtTime(0.28, playAt + Math.max(0.1, expectedPlayDur - 0.12));
        musicBus.gain.linearRampToValueAtTime(0.85, playAt + expectedPlayDur + 0.12);
      }

      src.start(playAt, clipOffset);
      activeVoiceSources.push(src);
    });

    const totalCycleSec = Math.max(1, sceneCursorSec);
    if (options.loop) {
      const remainingMs = Math.max(400, (totalCycleSec - cycleOffsetSec) * 1000);
      const loopTimer = window.setTimeout(() => {
        if (!stopped) scheduleVoiceCycle(0);
      }, remainingMs);
      activeTimers.push(loopTimer);
    }
  };

  if (voiceBuffers.size > 0) {
    scheduleVoiceCycle(Math.max(0, options.startOffsetSec ?? 0));
  }

  return {
    tracks: dest ? dest.stream.getAudioTracks() : [],
    voiceCount: voiceBuffers.size,
    stop: async () => {
      stopped = true;
      activeTimers.forEach((id) => {
        window.clearInterval(id);
        window.clearTimeout(id);
      });
      padOscs.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // Ignore already stopped oscillators
        }
      });
      activeVoiceSources.forEach((src) => {
        try {
          src.stop();
        } catch {
          // Ignore already stopped voice buffers
        }
      });
      try {
        await audioCtx.close();
      } catch {
        // Ignore close errors
      }
    },
  };
}

/**
 * Legacy synchronous soundtrack helper preserved for compatibility.
 */
export function startSynthSoundtrack(bpm: number, mood: MoodPreset): SynthController | null {
  if (typeof AudioContext === "undefined") return null;

  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  const chords = MOOD_FREQUENCIES[mood];

  const padGain = audioCtx.createGain();
  padGain.gain.value = 0.045;
  padGain.connect(dest);

  const padOscs = chords.slice(0, 3).map((freq) => {
    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq * 2;
    osc.connect(padGain);
    osc.start();
    return osc;
  });

  let stepIndex = 0;
  const triggerStep = () => {
    const now = audioCtx.currentTime;

    const kickOsc = audioCtx.createOscillator();
    const kickGain = audioCtx.createGain();
    kickOsc.type = "sine";
    kickOsc.frequency.setValueAtTime(135, now);
    kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    kickGain.gain.setValueAtTime(0.24, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    kickOsc.connect(kickGain);
    kickGain.connect(dest);
    kickOsc.start(now);
    kickOsc.stop(now + 0.17);

    const bassOsc = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(chords[stepIndex % chords.length] / 2, now);
    bassGain.gain.setValueAtTime(0.06, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    bassOsc.connect(bassGain);
    bassGain.connect(dest);
    bassOsc.start(now);
    bassOsc.stop(now + 0.25);

    stepIndex += 1;
  };

  triggerStep();
  const intervalMs = Math.round((60 / Math.max(60, bpm)) * 1000);
  const timerId = window.setInterval(triggerStep, intervalMs);

  return {
    tracks: dest.stream.getAudioTracks(),
    voiceCount: 0,
    stop: async () => {
      window.clearInterval(timerId);
      padOscs.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // Ignore already stopped oscillators
        }
      });
      await audioCtx.close();
    },
  };
}
