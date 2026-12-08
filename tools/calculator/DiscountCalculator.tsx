"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export default function DiscountCalculator() {
  const [price, setPrice] = useState(120);
  const [discount, setDiscount] = useState(25);
  const [tax, setTax] = useState(8);

  const savings = (price * discount) / 100;
  const priceAfterDiscount = price - savings;
  const taxValue = (priceAfterDiscount * tax) / 100;
  const finalPrice = priceAfterDiscount + taxValue;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Discount Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Determine total savings, price after discounts, and final invoices including sales tax percentages.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">
            Details
          </h4>

          <div className="space-y-4">
            {/* Price Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Original Price ($)</span>
                <span>${price.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="5"
                max="2000"
                step="5"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Discount Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Discount Percent (%)</span>
                <span>{discount}% Off</span>
              </div>
              <input
                type="range"
                min="1"
                max="90"
                value={discount}
                onChange={(e) => setDiscount(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Tax Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Sales Tax Rate (%)</span>
                <span>{tax}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                value={tax}
                onChange={(e) => setTax(parseInt(e.target.value))}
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
              <span className="text-xs text-slate-400">Final Price (Incl. Tax)</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                ${finalPrice.toFixed(2)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Total Discount Savings</span>
                <span className="font-bold font-mono text-green-500">${savings.toFixed(2)}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-1">Sales Tax Value</span>
                <span className="font-bold font-mono">${taxValue.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Price before tax: ${priceAfterDiscount.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
