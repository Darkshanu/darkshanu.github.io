"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

const rates: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 155.5,
  CAD: 1.36,
  AUD: 1.51,
};

export default function CurrencyConverter() {
  const [val, setVal] = useState<number>(100);
  const [fromCurr, setFromCurr] = useState<string>("USD");
  const [toCurr, setToCurr] = useState<string>("EUR");

  const convertCurrency = () => {
    if (isNaN(val)) return 0;
    
    // Convert to USD base first
    const fromRate = rates[fromCurr];
    const toRate = rates[toCurr];
    
    const usdVal = val / fromRate;
    return usdVal * toRate;
  };

  const result = convertCurrency();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Currency Exchange Simulator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Simulate global currency conversions locally using preloaded static exchange rates.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Origin Inputs */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">From Value</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Input Amount</span>
              <input
                type="number"
                value={val}
                onChange={(e) => setVal(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Select Currency</span>
              <select
                value={fromCurr}
                onChange={(e) => setFromCurr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 bg-transparent text-[var(--color-text-primary)]"
                data-hoverable
              >
                {Object.keys(rates).map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-slate-900 text-[var(--color-text-primary)]">{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">To Result</h4>
              <select
                value={toCurr}
                onChange={(e) => setToCurr(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-blue-500/10 text-[10px] font-bold bg-transparent text-[var(--color-text-primary)] focus:outline-none"
                data-hoverable
              >
                {Object.keys(rates).map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-slate-900 text-[var(--color-text-primary)]">{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-400">Exchanged Value</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                {result.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated offline using simulated demo indexes.
          </div>
        </div>
      </div>
    </div>
  );
}
