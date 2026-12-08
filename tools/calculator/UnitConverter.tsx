"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

type CategoryType = "length" | "weight" | "temp" | "speed";

const unitsMap: Record<CategoryType, string[]> = {
  length: ["Meter", "Kilometer", "Inch", "Foot", "Mile"],
  weight: ["Kilogram", "Gram", "Pound", "Ounce"],
  temp: ["Celsius", "Fahrenheit", "Kelvin"],
  speed: ["Meters/Sec", "Km/Hour", "Miles/Hour", "Knot"],
};

export default function UnitConverter() {
  const [category, setCategory] = useState<CategoryType>("length");
  const [val, setVal] = useState<number>(1);
  const [fromUnit, setFromUnit] = useState<string>("Meter");
  const [toUnit, setToUnit] = useState<string>("Kilometer");

  const convertUnits = () => {
    if (isNaN(val)) return 0;

    // Length calculations
    if (category === "length") {
      let meters = val;
      if (fromUnit === "Kilometer") meters = val * 1000;
      else if (fromUnit === "Inch") meters = val * 0.0254;
      else if (fromUnit === "Foot") meters = val * 0.3048;
      else if (fromUnit === "Mile") meters = val * 1609.34;

      if (toUnit === "Meter") return meters;
      if (toUnit === "Kilometer") return meters / 1000;
      if (toUnit === "Inch") return meters / 0.0254;
      if (toUnit === "Foot") return meters / 0.3048;
      if (toUnit === "Mile") return meters / 1609.34;
    }

    // Weight calculations
    if (category === "weight") {
      let kg = val;
      if (fromUnit === "Gram") kg = val / 1000;
      else if (fromUnit === "Pound") kg = val * 0.453592;
      else if (fromUnit === "Ounce") kg = val * 0.0283495;

      if (toUnit === "Kilogram") return kg;
      if (toUnit === "Gram") return kg * 1000;
      if (toUnit === "Pound") return kg / 0.453592;
      if (toUnit === "Ounce") return kg / 0.0283495;
    }

    // Temp calculations
    if (category === "temp") {
      let celsius = val;
      if (fromUnit === "Fahrenheit") celsius = (val - 32) * (5 / 9);
      else if (fromUnit === "Kelvin") celsius = val - 273.15;

      if (toUnit === "Celsius") return celsius;
      if (toUnit === "Fahrenheit") return celsius * (9 / 5) + 32;
      if (toUnit === "Kelvin") return celsius + 273.15;
    }

    // Speed calculations
    if (category === "speed") {
      let ms = val;
      if (fromUnit === "Km/Hour") ms = val / 3.6;
      else if (fromUnit === "Miles/Hour") ms = val * 0.44704;
      else if (fromUnit === "Knot") ms = val * 0.514444;

      if (toUnit === "Meters/Sec") return ms;
      if (toUnit === "Km/Hour") return ms * 3.6;
      if (toUnit === "Miles/Hour") return ms / 0.44704;
      if (toUnit === "Knot") return ms / 0.514444;
    }

    return 0;
  };

  const result = convertUnits();

  const handleCategoryChange = (cat: CategoryType) => {
    setCategory(cat);
    const list = unitsMap[cat];
    setFromUnit(list[0]);
    setToUnit(list[1]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Unit Metric Converter</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Convert length, weight, speed, and temperature dimensions client-side instantly.
        </p>
      </div>

      {/* Categories Horizontal */}
      <div className="flex gap-2 justify-center md:justify-start">
        {(["length", "weight", "temp", "speed"] as CategoryType[]).map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-semibold uppercase transition-all duration-300 ${
              category === cat
                ? "bg-blue-500 text-white shadow-md shadow-blue-500/10"
                : "glass hover:bg-black/5 dark:hover:bg-white/10 opacity-70 hover:opacity-100 border border-blue-500/5"
            }`}
            data-hoverable
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Origin Inputs */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">From Value</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Input Value</span>
              <input
                type="number"
                value={val}
                onChange={(e) => setVal(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Select Unit</span>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 bg-transparent text-[var(--color-text-primary)]"
                data-hoverable
              >
                {unitsMap[category].map((u) => (
                  <option key={u} value={u} className="bg-white dark:bg-slate-900 text-[var(--color-text-primary)]">{u}</option>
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
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-blue-500/10 text-[10px] font-bold bg-transparent text-[var(--color-text-primary)] focus:outline-none"
                data-hoverable
              >
                {unitsMap[category].map((u) => (
                  <option key={u} value={u} className="bg-white dark:bg-slate-900 text-[var(--color-text-primary)]">{u}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-400">Converted Value</span>
              <p className="text-4xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                {result.toFixed(4).replace(/\.?0+$/, "")}
              </p>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated client-side matching standard unit formats.
          </div>
        </div>
      </div>
    </div>
  );
}
