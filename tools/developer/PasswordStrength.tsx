"use client";

import { useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";

export default function PasswordStrength() {
  const [password, setPassword] = useState("a3K8_p@ssw0rd!77");

  const getPasswordScore = () => {
    if (!password) return { score: 0, label: "Empty", color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/20" };
    let score = 0;
    
    // Criteria
    if (password.length >= 8) score += 1;
    if (password.length >= 14) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    // Approximate complexity bits (length * log2(charset))
    let charset = 0;
    if (/[A-Z]/.test(password)) charset += 26;
    if (/[a-z]/.test(password)) charset += 26;
    if (/[0-9]/.test(password)) charset += 10;
    if (/[^A-Za-z0-9]/.test(password)) charset += 32;
    
    const entropy = charset > 0 ? Math.round(password.length * Math.log2(charset)) : 0;

    if (score <= 2 || entropy < 35) {
      return { score: 1, label: "Weak Key", color: "text-red-500", bg: "bg-red-500/10 border-red-500/20", entropy };
    }
    if (score <= 4 || entropy < 60) {
      return { score: 2, label: "Moderate Key", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20", entropy };
    }
    return { score: 3, label: "Highly Secure", color: "text-green-500", bg: "bg-green-500/10 border-green-500/20", entropy };
  };

  const strength = getPasswordScore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Password Strength Checker</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Analyze password complexity, calculate cryptographic entropy bits, and review strength classifications.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Enter Password</span>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Type password to evaluate..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 font-mono"
              data-hoverable
            />
          </div>
        </div>

        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Analysis Result</span>

            <div className={`p-4 rounded-xl border flex items-center justify-between ${strength.bg}`}>
              <div className="flex items-center gap-2">
                {strength.score === 3 ? (
                  <ShieldCheck className={`w-4 h-4 ${strength.color}`} />
                ) : (
                  <ShieldAlert className={`w-4 h-4 ${strength.color}`} />
                )}
                <span className="text-xs font-bold">Classification</span>
              </div>
              <span className={`text-xs font-bold ${strength.color}`}>{strength.label}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-center">
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-0.5">Entropy Bits</span>
                <span className="font-bold font-mono">{strength.entropy || 0} bits</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <span className="text-slate-400 block mb-0.5">Length</span>
                <span className="font-bold font-mono">{password.length} chars</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
