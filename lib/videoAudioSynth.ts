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
        const arr = await res.arrayBuffer();
        if (arr.byteLength < 100) return;
        const decoded = await audioCtx.decodeAudioData(arr.slice(0));
        map.set(scene.id, decoded);
      } catch {
        // Ignore broken voice clip gracefully
      }
    })
  );
  return map;
}

function createNoiseBuffer(audioCtx: AudioContext, durationSec = 0.5): AudioBuffer {
  const sampleRate = audioCtx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = audioCtx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleCutImpact(
  audioCtx: AudioContext,
  destNode: AudioNode,
  noiseBuffer: AudioBuffer,
  when: number
) {
  if (when < audioCtx.currentTime - 0.05) return;
  const t = Math.max(audioCtx.currentTime + 0.005, when);

  // Cinematic sub-bass drop impact
  const subOsc = audioCtx.createOscillator();
  const subGain = audioCtx.createGain();
  subOsc.type = "sine";
  subOsc.frequency.setValueAtTime(98, t);
  subOsc.frequency.exponentialRampToValueAtTime(32, t + 0.42);
  subGain.gain.setValueAtTime(0.001, t);
  subGain.gain.linearRampToValueAtTime(0.42, t + 0.015);
  subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
  subOsc.connect(subGain);
  subGain.connect(destNode);
  subOsc.start(t);
  subOsc.stop(t + 0.48);

  // Filtered whip whoosh burst across scene transition
  const noiseSrc = audioCtx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;
  const bp = audioCtx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.6;
  bp.frequency.setValueAtTime(650, t);
  bp.frequency.exponentialRampToValueAtTime(3400, t + 0.11);
  bp.frequency.exponentialRampToValueAtTime(480, t + 0.28);

  const nGain = audioCtx.createGain();
  nGain.gain.setValueAtTime(0.001, t);
  nGain.gain.linearRampToValueAtTime(0.26, t + 0.06);
  nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

  noiseSrc.connect(bp);
  bp.connect(nGain);
  nGain.connect(destNode);
  noiseSrc.start(t);
  noiseSrc.stop(t + 0.32);
}

export async function startAudioMixPlayback(
  options: AudioMixOptions
): Promise<SynthController | null> {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const {
    bpm,
    mood,
    scenes = [],
    enableMusic = true,
    enableVoiceover = true,
    routeToSpeakers = true,
    routeToStream = false,
    loop = true,
    startOffsetSec = 0,
  } = options;

  const audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      // Ignore autoplay lock if triggered off-gesture
    }
  }

  // Master Dynamics Compressor for punchy, distortion-free trailer loudness
  const masterCompressor = audioCtx.createDynamicsCompressor();
  masterCompressor.threshold.value = -14;
  masterCompressor.knee.value = 12;
  masterCompressor.ratio.value = 4;
  masterCompressor.attack.value = 0.008;
  masterCompressor.release.value = 0.18;

  const masterOut = audioCtx.createGain();
  masterOut.gain.value = 0.96;
  masterCompressor.connect(masterOut);

  const musicBus = audioCtx.createGain();
  musicBus.gain.value = 0.88;
  musicBus.connect(masterCompressor);

  const fxBus = audioCtx.createGain();
  fxBus.gain.value = 0.72;
  fxBus.connect(masterCompressor);

  const voiceBus = audioCtx.createGain();
  voiceBus.gain.value = 1.05;
  voiceBus.connect(masterCompressor);

  const streamDest = routeToStream ? audioCtx.createMediaStreamDestination() : null;
  if (routeToSpeakers) {
    masterOut.connect(audioCtx.destination);
  }
  if (streamDest) {
    masterOut.connect(streamDest);
  }

  const voiceBuffers =
    enableVoiceover && scenes.length > 0
      ? await decodeSceneVoiceBuffers(audioCtx, scenes)
      : new Map<string, AudioBuffer>();

  const noiseBuffer = createNoiseBuffer(audioCtx, 0.5);
  const chord = MOOD_FREQUENCIES[mood] || MOOD_FREQUENCIES["cyber-neon"];
  const safeBpm = Math.max(60, Math.min(180, bpm || 118));
  const beatMs = Math.round((60 / safeBpm) * 1000);
  const halfBeatSec = beatMs / 2000;

  let stopped = false;
  let beatTimer: number | null = null;
  let loopTimer: number | null = null;
  const activeVoiceSources = new Set<AudioBufferSourceNode>();
  let padTimer: number | null = null;

  const totalSceneDurationSec = Math.max(
    4,
    scenes.reduce((acc, s) => acc + Math.max(1.8, s.durationSec), 0)
  );

  // Schedule multi-layer groove: kick, snare/clap on 2&4, 16th hi-hat, sub-bass, and detuned pad
  let stepIndex = 0;

  const triggerDrumGroove = () => {
    if (stopped || !enableMusic || audioCtx.state === "closed") return;
    const now = audioCtx.currentTime;

    // 1. Punchy Kick (155 -> 38 Hz) on every beat
    const kickOsc = audioCtx.createOscillator();
    const kickGain = audioCtx.createGain();
    kickOsc.type = "sine";
    kickOsc.frequency.setValueAtTime(155, now);
    kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    kickGain.gain.setValueAtTime(0.46, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    kickOsc.connect(kickGain);
    kickGain.connect(musicBus);
    kickOsc.start(now);
    kickOsc.stop(now + 0.22);

    // 2. Snare / Clap on beats 2 & 4 (stepIndex % 2 === 1)
    if (stepIndex % 2 === 1) {
      const snareNoise = audioCtx.createBufferSource();
      snareNoise.buffer = noiseBuffer;
      const hp = audioCtx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1450;
      const sGain = audioCtx.createGain();
      sGain.gain.setValueAtTime(0.24, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      snareNoise.connect(hp);
      hp.connect(sGain);
      sGain.connect(musicBus);
      snareNoise.start(now);
      snareNoise.stop(now + 0.15);

      const snapOsc = audioCtx.createOscillator();
      const snapGain = audioCtx.createGain();
      snapOsc.type = "triangle";
      snapOsc.frequency.setValueAtTime(215, now);
      snapOsc.frequency.exponentialRampToValueAtTime(115, now + 0.08);
      snapGain.gain.setValueAtTime(0.18, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      snapOsc.connect(snapGain);
      snapGain.connect(musicBus);
      snapOsc.start(now);
      snapOsc.stop(now + 0.1);
    }

    // 3. Crisp 8th / off-beat Hi-Hat ticks
    for (let sub = 0; sub < 2; sub++) {
      const hatTime = now + sub * halfBeatSec;
      const hatSrc = audioCtx.createBufferSource();
      hatSrc.buffer = noiseBuffer;
      const hatFilter = audioCtx.createBiquadFilter();
      hatFilter.type = "highpass";
      hatFilter.frequency.value = 7600;
      const hatGain = audioCtx.createGain();
      hatGain.gain.setValueAtTime(sub === 0 ? 0.065 : 0.11, hatTime);
      hatGain.gain.exponentialRampToValueAtTime(0.001, hatTime + 0.045);
      hatSrc.connect(hatFilter);
      hatFilter.connect(hatGain);
      hatGain.connect(musicBus);
      hatSrc.start(hatTime);
      hatSrc.stop(hatTime + 0.055);
    }

    // 4. Rolling sub-bass pulse
    const rootFreq = chord[stepIndex % chord.length] / 2;
    const bassOsc = audioCtx.createOscillator();
    const bassFilter = audioCtx.createBiquadFilter();
    const bassGain = audioCtx.createGain();
    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(rootFreq, now);
    bassFilter.type = "lowpass";
    bassFilter.frequency.setValueAtTime(340, now);
    bassFilter.frequency.exponentialRampToValueAtTime(135, now + beatMs / 1250);
    bassGain.gain.setValueAtTime(0.24, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + beatMs / 1050);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(musicBus);
    bassOsc.start(now);
    bassOsc.stop(now + beatMs / 1000 + 0.02);

    // 5. Wide atmospheric detuned synth stab every 2 beats
    if (stepIndex % 2 === 0) {
      const noteFreq = chord[(stepIndex / 2) % chord.length] * 2;
      for (const detuneCents of [-9, 9]) {
        const padOsc = audioCtx.createOscillator();
        const padFilter = audioCtx.createBiquadFilter();
        const padGain = audioCtx.createGain();
        padOsc.type = "sawtooth";
        padOsc.frequency.setValueAtTime(noteFreq, now);
        padOsc.detune.value = detuneCents;
        padFilter.type = "lowpass";
        padFilter.frequency.setValueAtTime(1650, now);
        padFilter.frequency.exponentialRampToValueAtTime(540, now + (beatMs * 1.8) / 1000);
        padGain.gain.setValueAtTime(0.001, now);
        padGain.gain.linearRampToValueAtTime(0.065, now + 0.04);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + (beatMs * 1.85) / 1000);
        padOsc.connect(padFilter);
        padFilter.connect(padGain);
        padGain.connect(musicBus);
        padOsc.start(now);
        padOsc.stop(now + (beatMs * 1.9) / 1000);
      }
    }

    stepIndex++;
  };

  if (enableMusic) {
    triggerDrumGroove();
    beatTimer = window.setInterval(triggerDrumGroove, beatMs);
  }

  // Schedule scene transition impacts & synchronized AI voiceover with active sidechain ducking
  const scheduleTimelineCycle = (offsetSec: number) => {
    if (stopped || audioCtx.state === "closed") return;
    const baseTime = audioCtx.currentTime + 0.03;
    let cursor = 0;

    scenes.forEach((scene, idx) => {
      const dur = Math.max(1.8, scene.durationSec);
      const sceneStart = cursor;
      const sceneEnd = cursor + dur;
      cursor = sceneEnd;

      if (sceneEnd <= offsetSec) return;

      // Scene transition impact (skip scene 0 at t=0 unless starting mid-video, trigger on cuts 1..N)
      if (idx > 0 && sceneStart >= offsetSec) {
        const cutWhen = baseTime + (sceneStart - offsetSec);
        if (enableMusic) {
          scheduleCutImpact(audioCtx, fxBus, noiseBuffer, cutWhen);
        }
      }

      if (enableVoiceover) {
        const buf = voiceBuffers.get(scene.id);
        if (!buf) return;

        const playStartDelay = Math.max(0, sceneStart - offsetSec);
        const clipOffset = Math.max(0, offsetSec - sceneStart);
        if (clipOffset >= buf.duration - 0.05) return;

        const playDur = Math.min(buf.duration - clipOffset, sceneEnd - Math.max(sceneStart, offsetSec));
        if (playDur <= 0.08) return;

        const startAt = baseTime + playStartDelay;
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const clipGain = audioCtx.createGain();
        clipGain.gain.setValueAtTime(0.001, startAt);
        clipGain.gain.linearRampToValueAtTime(1.0, startAt + 0.025);
        clipGain.gain.setValueAtTime(1.0, startAt + Math.max(0.04, playDur - 0.06));
        clipGain.gain.linearRampToValueAtTime(0.001, startAt + playDur);

        src.connect(clipGain);
        clipGain.connect(voiceBus);

        // Sidechain duck music cleanly under each voiceover cue
        musicBus.gain.setValueAtTime(musicBus.gain.value, Math.max(audioCtx.currentTime, startAt - 0.04));
        musicBus.gain.linearRampToValueAtTime(0.24, startAt + 0.04);
        musicBus.gain.setValueAtTime(0.24, startAt + Math.max(0.05, playDur - 0.08));
        musicBus.gain.linearRampToValueAtTime(0.88, startAt + playDur + 0.25);

        activeVoiceSources.add(src);
        src.onended = () => {
          activeVoiceSources.delete(src);
        };
        src.start(startAt, clipOffset, playDur);
      }
    });

    if (loop && !stopped) {
      const remainingMs = Math.max(1200, (totalSceneDurationSec - offsetSec) * 1000);
      loopTimer = window.setTimeout(() => {
        if (!stopped) {
          scheduleTimelineCycle(0);
        }
      }, remainingMs);
    }
  };

  if (scenes.length > 0) {
    scheduleTimelineCycle(Math.max(0, startOffsetSec));
  }

  return {
    tracks: streamDest ? streamDest.stream.getAudioTracks() : [],
    voiceCount: voiceBuffers.size,
    stop: async () => {
      if (stopped) return;
      stopped = true;
      if (beatTimer !== null) {
        window.clearInterval(beatTimer);
        beatTimer = null;
      }
      if (loopTimer !== null) {
        window.clearTimeout(loopTimer);
        loopTimer = null;
      }
      if (padTimer !== null) {
        window.clearInterval(padTimer);
        padTimer = null;
      }
      activeVoiceSources.forEach((src) => {
        try {
          src.stop();
        } catch {
          // Ignore already stopped
        }
      });
      activeVoiceSources.clear();
      try {
        await audioCtx.close();
      } catch {
        // Ignore close errors
      }
    },
  };
}

export function startSynthSoundtrack(bpm: number, mood: MoodPreset): SynthController | null {
  if (typeof window === "undefined") return null;
  let inner: SynthController | null = null;
  let cancelled = false;

  void startAudioMixPlayback({
    bpm,
    mood,
    enableMusic: true,
    enableVoiceover: false,
    routeToSpeakers: false,
    routeToStream: true,
    loop: true,
  }).then((ctrl) => {
    if (cancelled) {
      void ctrl?.stop();
    } else {
      inner = ctrl;
    }
  });

  return {
    tracks: [],
    voiceCount: 0,
    stop: async () => {
      cancelled = true;
      if (inner) {
        await inner.stop();
      }
    },
  };
}
