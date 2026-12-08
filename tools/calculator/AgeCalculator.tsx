"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

export default function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("1998-04-15");
  const [age, setAge] = useState({ years: 0, months: 0, days: 0 });
  const [calculated, setCalculated] = useState(false);

  const calculateAge = () => {
    if (!birthDate) return;
    
    const today = new Date();
    const birth = new Date(birthDate);

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (months < 0 || (months === 0 && days < 0)) {
      years--;
      months += 12;
    }

    if (days < 0) {
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
      months--;
    }

    setAge({ years, months, days });
    setCalculated(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Age Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Determine your exact age in years, months, and days, and check how many milestones you have traversed.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400">Select Date of Birth</span>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>
          </div>

          <button
            onClick={calculateAge}
            className="w-full py-3.5 mt-6 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            data-hoverable
          >
            Calculate Age
          </button>
        </div>

        {/* Results Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Analysis Result</span>

            {calculated ? (
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                  <p className="text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400">{age.years}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Years</p>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                  <p className="text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400">{age.months}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Months</p>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                  <p className="text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400">{age.days}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Days</p>
                </div>
              </div>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-center text-slate-400 text-xs">
                Enter your date of birth to calculate.
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-400 text-center border-t border-blue-500/5 pt-4 font-medium">
            Calculated relative to local system calendar date.
          </div>
        </div>
      </div>
    </div>
  );
}
