"use client";

import { useState } from "react";
import { Calculator, HelpCircle } from "lucide-react";

export default function BmiCalculator() {
  const [weight, setWeight] = useState(70); // kg
  const [height, setHeight] = useState(175); // cm
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");

  const heightInMeters = height / 100;
  const bmi = unit === "metric"
    ? weight / (heightInMeters * heightInMeters)
    : (weight * 703) / (height * height);

  const getBmiCategory = (bmiValue: number) => {
    if (bmiValue < 18.5) return { label: "Underweight", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" };
    if (bmiValue < 25) return { label: "Normal Weight", color: "text-green-500", bg: "bg-green-500/10 border-green-500/20" };
    if (bmiValue < 30) return { label: "Overweight", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" };
    return { label: "Obese", color: "text-red-500", bg: "bg-red-500/10 border-red-500/20" };
  };

  const category = getBmiCategory(bmi);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">BMI Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Calculate your Body Mass Index (BMI) using metric or imperial ratios, and check your health classification.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-5">
          <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" /> Dimensions
            </h4>
            <div className="flex gap-1.5 text-[10px] font-bold">
              <button
                onClick={() => { setUnit("metric"); setWeight(70); setHeight(175); }}
                className={`px-2.5 py-1.5 rounded-lg border ${unit === "metric" ? "bg-blue-500 text-white border-blue-500" : "border-blue-500/10 hover:bg-blue-500/5"}`}
                data-hoverable
              >
                Metric
              </button>
              <button
                onClick={() => { setUnit("imperial"); setWeight(154); setHeight(69); }}
                className={`px-2.5 py-1.5 rounded-lg border ${unit === "imperial" ? "bg-blue-500 text-white border-blue-500" : "border-blue-500/10 hover:bg-blue-500/5"}`}
                data-hoverable
              >
                Imperial
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {/* Weight Adjustment */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Weight ({unit === "metric" ? "kg" : "lbs"})</span>
                <span>{weight} {unit === "metric" ? "kg" : "lbs"}</span>
              </div>
              <input
                type="range"
                min={unit === "metric" ? 30 : 66}
                max={unit === "metric" ? 150 : 330}
                value={weight}
                onChange={(e) => setWeight(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Height Adjustment */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Height ({unit === "metric" ? "cm" : "inches"})</span>
                <span>{height} {unit === "metric" ? "cm" : "in"}</span>
              </div>
              <input
                type="range"
                min={unit === "metric" ? 100 : 39}
                max={unit === "metric" ? 220 : 86}
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Results Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Analysis Result</span>
            
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                {bmi.toFixed(1)}
              </span>
              <span className="text-xs text-slate-400">BMI score</span>
            </div>

            <div className={`p-4 rounded-xl border flex items-center justify-between ${category.bg}`}>
              <div className="flex items-center gap-2">
                <HelpCircle className={`w-4 h-4 ${category.color}`} />
                <span className="text-xs font-bold">Health classification</span>
              </div>
              <span className={`text-xs font-bold ${category.color}`}>{category.label}</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Healthy range: 18.5 &mdash; 24.9 BMI units
          </div>
        </div>
      </div>
    </div>
  );
}
