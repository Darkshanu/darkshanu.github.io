"use client";

import { useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

export default function ColorGradient() {
  const [color1, setColor1] = useState("#0052d4");
  const [color2, setColor2] = useState("#4364f7");
  const [color3, setColor3] = useState("#6fb1fc");
  const [angle, setAngle] = useState(135);
  const [copied, setCopied] = useState(false);

  const cssGradient = `linear-gradient(${angle}deg, ${color1}, ${color2}, ${color3})`;

  const handleCopy = () => {
    navigator.clipboard.writeText(`background: ${cssGradient};`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRandomize = () => {
    const randomHex = () =>
      "#" +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0");
    setColor1(randomHex());
    setColor2(randomHex());
    setColor3(randomHex());
    setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Gradient & Color Designer</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create gorgeous custom linear gradients, pick matching colors, and grab raw CSS copy codes.
          </p>
        </div>
        <button
          onClick={handleRandomize}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/20 text-xs hover:bg-blue-500/5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Randomize
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Live Preview Pane */}
        <div
          className="h-[240px] rounded-3xl relative flex items-end p-6 shadow-inner border border-blue-500/10"
          style={{ background: cssGradient }}
        >
          <div className="glass p-3 rounded-xl flex items-center justify-between w-full">
            <span className="text-[10px] font-mono select-all truncate max-w-[200px]">{cssGradient}</span>
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">Adjust Colors & Angles</h4>
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color1}
                onChange={(e) => setColor1(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
              />
              <div className="flex-1">
                <p className="text-xs font-bold">Color Node A</p>
                <input
                  type="text"
                  value={color1}
                  onChange={(e) => setColor1(e.target.value)}
                  className="w-full text-xs font-mono bg-transparent border-none focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color2}
                onChange={(e) => setColor2(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
              />
              <div className="flex-1">
                <p className="text-xs font-bold">Color Node B</p>
                <input
                  type="text"
                  value={color2}
                  onChange={(e) => setColor2(e.target.value)}
                  className="w-full text-xs font-mono bg-transparent border-none focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color3}
                onChange={(e) => setColor3(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
              />
              <div className="flex-1">
                <p className="text-xs font-bold">Color Node C</p>
                <input
                  type="text"
                  value={color3}
                  onChange={(e) => setColor3(e.target.value)}
                  className="w-full text-xs font-mono bg-transparent border-none focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Gradient Direction</span>
                <span>{angle}&deg;</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
