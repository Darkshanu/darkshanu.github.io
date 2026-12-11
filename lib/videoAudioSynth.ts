import type { MoodPreset } from "./videoAgentEngine";

export interface SynthController {
  tracks: MediaStreamTrack[];
  stop: () => Promise<void>;
}

const MOOD_FREQUENCIES: Record<MoodPreset, number[]> = {
  "cyber-neon": [130.81, 155.56, 196.0, 233.08], // C minor 7
  "high-energy": [146.83, 174.61, 220.0, 261.63], // D minor 7
  "minimal-pro": [110.0, 130.81, 164.81, 196.0], // A minor 7
  "creator-warm": [130.81, 164.81, 196.0, 246.94], // C major 7
};

/**
 * Starts a procedural Web Audio soundtrack (ambient pad + bass + kick groove)
 * routed exclusively to a MediaStreamDestination for offline-free video export.
 */
export function startSynthSoundtrack(bpm: number, mood: MoodPreset): SynthController | null {
  if (typeof AudioContext === "undefined") return null;

  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  const chords = MOOD_FREQUENCIES[mood];

  // Subtle ambient chord pad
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

    // Kick drum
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

    // Sub bass pulse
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
