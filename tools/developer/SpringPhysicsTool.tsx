"use client";

import React, { useMemo, useState } from "react";
import { Copy, Check, Play, RotateCcw, Sparkles } from "lucide-react";

function solveSpringRK4(stiffness: number, damping: number, mass: number, fps = 60) {
  const substeps = 4;
  const dt = 1 / (fps * substeps);
  const maxFrames = fps * 4;
  let pos = 0;
  let vel = 0;
  const frames: number[] = [0];
  let settledStreak = 0;
  let settlingFrame = maxFrames;

  const accel = (x: number, v: number) => (-stiffness * (x - 1) - damping * v) / mass;

  for (let f = 1; f <= maxFrames; f++) {
    for (let s = 0; s < substeps; s++) {
      const k1x = vel;
      const k1v = accel(pos, vel);
      const k2x = vel + 0.5 * dt * k1v;
      const k2v = accel(pos + 0.5 * dt * k1x, k2x);
      const k3x = vel + 0.5 * dt * k2v;
      const k3v = accel(pos + 0.5 * dt * k2x, k3x);
      const k4x = vel + dt * k3v;
      const k4v = accel(pos + dt * k3x, k4x);

      pos += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      vel += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    }
    frames.push(Number(pos.toFixed(4)));
    if (Math.abs(pos - 1) < 0.001 && Math.abs(vel) < 0.005) {
      settledStreak++;
      if (settledStreak >= 6) {
        settlingFrame = f;
        break;
      }
    } else {
      settledStreak = 0;
    }
  }

  frames[frames.length - 1] = 1;
  const step = Math.max(1, Math.floor(frames.length / 22));
  const stops = frames.filter((_, idx) => idx % step === 0);
  if (stops[stops.length - 1] !== 1) stops.push(1);

  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const regime = zeta < 0.98 ? "Underdamped (Bouncy)" : zeta <= 1.02 ? "Critically Damped" : "Overdamped (Smooth)";
  const overshoot = Math.max(0, (Math.max(...frames) - 1) * 100);
  const durationMs = Math.round((settlingFrame / fps) * 1000);

  return {
    frames,
    durationMs,
    overshootPct: Number(overshoot.toFixed(2)),
    dampingRatio: Number(zeta.toFixed(3)),
    regime,
    cssLinear: `linear(${stops.join(", ")})`,
    cssTransition: `transform ${durationMs}ms linear(${stops.join(", ")})`,
  };
}

export default function SpringPhysicsTool() {
  const [stiffness, setStiffness] = useState(220);
  const [damping, setDamping] = useState(16);
  const [mass, setMass] = useState(1.0);
  const [playKey, setPlayKey] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const solved = useMemo(
    () => solveSpringRK4(stiffness, damping, mass),
    [stiffness, damping, mass]
  );

  const framerSnippet = `transition={{ type: "spring", stiffness: ${stiffness}, damping: ${damping}, mass: ${mass} }}`;

  const copyText = async (label: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-blue-400 font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>Powered by Darkshanu/motion-graphics-skills RK4 ODE Solver</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setStiffness(220);
              setDamping(16);
              setMass(1.0);
              setPlayKey((k) => k + 1);
            }}
            className="px-3 py-1.5 rounded-lg glass text-xs flex items-center gap-1.5 hover:bg-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            onClick={() => setPlayKey((k) => k + 1)}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" /> Replay Spring
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid sm:grid-cols-3 gap-4">
        <label className="glass p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="opacity-70">Stiffness (k)</span>
            <span className="font-mono font-bold text-blue-400">{stiffness}</span>
          </div>
          <input
            type="range"
            min={40}
            max={600}
            step={5}
            value={stiffness}
            onChange={(e) => {
              setStiffness(Number(e.target.value));
              setPlayKey((k) => k + 1);
            }}
            className="w-full accent-blue-500"
          />
        </label>

        <label className="glass p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="opacity-70">Damping (c)</span>
            <span className="font-mono font-bold text-cyan-400">{damping}</span>
          </div>
          <input
            type="range"
            min={2}
            max={60}
            step={1}
            value={damping}
            onChange={(e) => {
              setDamping(Number(e.target.value));
              setPlayKey((k) => k + 1);
            }}
            className="w-full accent-cyan-500"
          />
        </label>

        <label className="glass p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="opacity-70">Mass (m)</span>
            <span className="font-mono font-bold text-indigo-400">{mass.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={5}
            step={0.1}
            value={mass}
            onChange={(e) => {
              setMass(Number(e.target.value));
              setPlayKey((k) => k + 1);
            }}
            className="w-full accent-indigo-500"
          />
        </label>
      </div>

      {/* Live Preview + SVG Curve */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="text-xs font-semibold opacity-70">Live CSS linear() Motion Preview</div>
          <div className="h-20 rounded-xl bg-black/40 border border-white/5 relative flex items-center px-4 overflow-hidden">
            <div
              key={playKey}
              style={{
                animation: `mgSpringSlide ${solved.durationMs}ms ${solved.cssLinear} forwards`,
              }}
              className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30"
            />
            <style>{`
              @keyframes mgSpringSlide {
                from { transform: translateX(0px) scale(0.85); }
                to { transform: translateX(210px) scale(1); }
              }
            `}</style>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] opacity-50 uppercase">Duration</div>
              <div className="text-sm font-bold text-white">{solved.durationMs} ms</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] opacity-50 uppercase">Overshoot</div>
              <div className="text-sm font-bold text-cyan-400">{solved.overshootPct}%</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] opacity-50 uppercase">Zeta</div>
              <div className="text-sm font-bold text-indigo-400">{solved.dampingRatio}</div>
            </div>
          </div>
          <div className="text-xs text-center text-white/60">Regime: <strong className="text-white">{solved.regime}</strong></div>
        </div>

        <div className="glass p-5 rounded-2xl border border-white/10 space-y-3">
          <div className="text-xs font-semibold opacity-70">RK4 Response Curve ({solved.frames.length} frames @ 60fps)</div>
          <svg viewBox="0 0 320 120" className="w-full h-36 rounded-xl bg-black/40 border border-white/5">
            <line x1="0" y1="30" x2="320" y2="30" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              points={solved.frames
                .map((v, i) => {
                  const x = (i / Math.max(1, solved.frames.length - 1)) * 310 + 5;
                  const y = 108 - v * 78;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ")}
            />
          </svg>
        </div>
      </div>

      {/* Exports */}
      <div className="space-y-3">
        {[
          { label: "CSS Transition (Zero-JS)", value: solved.cssTransition },
          { label: "Framer Motion Config", value: framerSnippet },
        ].map((item) => (
          <div key={item.label} className="glass p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{item.label}</div>
              <code className="text-xs text-white/80 block truncate mt-1">{item.value}</code>
            </div>
            <button
              onClick={() => copyText(item.label, item.value)}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center gap-1.5 flex-shrink-0"
            >
              {copied === item.label ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === item.label ? "Copied" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
