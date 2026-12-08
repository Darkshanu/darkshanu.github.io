"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export default function EmiCalculator() {
  const [loanAmt, setLoanAmt] = useState(100000);
  const [loanRate, setLoanRate] = useState(8.5);
  const [loanTenure, setLoanTenure] = useState(5);

  const monthlyRate = (loanRate / 12) / 100;
  const numMonths = loanTenure * 12;
  
  // EMI formula
  const emi = (loanAmt * monthlyRate * Math.pow(1 + monthlyRate, numMonths)) / (Math.pow(1 + monthlyRate, numMonths) - 1);
  const totalPayment = emi * numMonths;
  const totalInterest = totalPayment - loanAmt;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">EMI Loan Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compute Monthly Installments (EMI), total interest payable, and gross payback amount on your home/car loans.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">
            Loan Details
          </h4>

          <div className="space-y-4">
            {/* Amount Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Principal Amount ($)</span>
                <span>${loanAmt.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="5000"
                max="1000000"
                step="5000"
                value={loanAmt}
                onChange={(e) => setLoanAmt(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Interest Rate Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Interest Rate (% per annum)</span>
                <span>{loanRate}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="0.1"
                value={loanRate}
                onChange={(e) => setLoanRate(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Tenure Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Tenure Duration (Years)</span>
                <span>{loanTenure} Years</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={loanTenure}
                onChange={(e) => setLoanTenure(parseInt(e.target.value))}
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
              <span className="text-xs text-slate-400">Monthly Payment (EMI)</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                ${isNaN(emi) ? "0.00" : emi.toFixed(2)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Total Principal</span>
                <span className="font-bold font-mono">${loanAmt.toLocaleString()}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Total Interest</span>
                <span className="font-bold font-mono">${isNaN(totalInterest) ? "0.00" : totalInterest.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Total Payable: ${isNaN(totalPayment) ? "0.00" : totalPayment.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </div>
        </div>
      </div>
    </div>
  );
}
