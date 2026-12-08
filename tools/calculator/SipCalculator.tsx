"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export default function SipCalculator() {
  const [monthlyInvest, setMonthlyInvest] = useState(500); // $ per month
  const [returnRate, setReturnRate] = useState(12); // % annual return
  const [years, setYears] = useState(10); // tenure years

  const P = monthlyInvest;
  const i = (returnRate / 12) / 100;
  const n = years * 12;

  // SIP Future Value formula
  const futureValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  const totalInvested = P * n;
  const wealthGained = futureValue - totalInvested;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">SIP Compounding Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compute future maturity values, total deposit parameters, and capital interest gains on systematic investment plans.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">
            Details
          </h4>

          <div className="space-y-4">
            {/* Monthly Installment Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Monthly Installment ($)</span>
                <span>${monthlyInvest.toLocaleString()} / mo</span>
              </div>
              <input
                type="range"
                min="50"
                max="5000"
                step="50"
                value={monthlyInvest}
                onChange={(e) => setMonthlyInvest(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Interest Rate Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Expected Return Rate (% per annum)</span>
                <span>{returnRate}%</span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                step="0.5"
                value={returnRate}
                onChange={(e) => setReturnRate(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Tenure Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Tenure Duration (Years)</span>
                <span>{years} Years</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                value={years}
                onChange={(e) => setYears(parseInt(e.target.value))}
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
              <span className="text-xs text-slate-400">Total Maturity Value</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                ${isNaN(futureValue) ? "0.00" : futureValue.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Total Invested Principal</span>
                <span className="font-bold font-mono">${totalInvested.toLocaleString()}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Total Wealth Gained</span>
                <span className="font-bold font-mono text-green-500">${isNaN(wealthGained) ? "0.00" : wealthGained.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated under monthly compounding values.
          </div>
        </div>
      </div>
    </div>
  );
}
