"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export default function GstCalculator() {
  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState(18);
  const [type, setType] = useState<"add" | "remove">("add");

  const gstValue = type === "add"
    ? (amount * rate) / 100
    : amount - (amount * (100 / (100 + rate)));

  const netAmount = type === "add" ? amount : amount - gstValue;
  const grossAmount = type === "add" ? amount + gstValue : amount;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">GST & Sales Tax Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compute net price, gross invoices, and tax values by adding or removing GST slabs.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" /> Parameters
            </h4>
            <div className="flex gap-1.5 text-[10px] font-bold">
              <button
                onClick={() => setType("add")}
                className={`px-2.5 py-1.5 rounded-lg border ${type === "add" ? "bg-blue-500 text-white border-blue-500" : "border-blue-500/10 hover:bg-blue-500/5"}`}
                data-hoverable
              >
                Add Tax
              </button>
              <button
                onClick={() => setType("remove")}
                className={`px-2.5 py-1.5 rounded-lg border ${type === "remove" ? "bg-blue-500 text-white border-blue-500" : "border-blue-500/10 hover:bg-blue-500/5"}`}
                data-hoverable
              >
                Remove Tax
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Base Amount ($)</span>
                <span>${amount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10"
                max="50000"
                step="50"
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400">Select Tax Slab Rate (%)</span>
              <div className="grid grid-cols-4 gap-2">
                {[5, 12, 18, 28].map((percentage) => (
                  <button
                    key={percentage}
                    onClick={() => setRate(percentage)}
                    className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                      rate === percentage
                        ? "bg-blue-500 text-white animate-pulse"
                        : "glass border border-blue-500/10 hover:bg-blue-500/5"
                    }`}
                    data-hoverable
                  >
                    {percentage}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Analysis Result</span>

            <div className="space-y-2">
              <span className="text-xs text-slate-400">Tax Component (GST)</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                ${gstValue.toFixed(2)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Net Price (Excl. Tax)</span>
                <span className="font-bold font-mono">${netAmount.toFixed(2)}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Gross Price (Incl. Tax)</span>
                <span className="font-bold font-mono">${grossAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated under standard tax guidelines.
          </div>
        </div>
      </div>
    </div>
  );
}
