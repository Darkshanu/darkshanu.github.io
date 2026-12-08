"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export default function PercentageCalculator() {
  const [valX, setValX] = useState(20);
  const [valY, setValY] = useState(250);
  const [copied, setCopied] = useState(false);

  const result = (valX / 100) * valY;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Percentage Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Find what amount corresponds to X% of Y, or calculate percentage fractions quickly.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">
            Details
          </h4>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Percentage Share (X%)</span>
                <span>{valX}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={valX}
                onChange={(e) => setValX(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Total Value Base (Y)</span>
                <span>{valY.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10"
                max="10000"
                step="10"
                value={valY}
                onChange={(e) => setValY(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Analysis Result</span>

            <div className="space-y-2">
              <span className="text-xs text-slate-400">Calculated Percentage Value ({valX}% of {valY})</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                {result.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated under basic arithmetic ratios.
          </div>
        </div>
      </div>
    </div>
  );
}
