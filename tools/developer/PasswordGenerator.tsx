"use client";

import { useState } from "react";
import { Shield, Copy, Check, RefreshCw } from "lucide-react";

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [uppercase, setUppercase] = useState(true);
  const [password, setPassword] = useState("a3K8_p@ssw0rd!77");
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    let charset = "abcdefghijklmnopqrstuvwxyz";
    if (uppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (numbers) charset += "0123456789";
    if (symbols) charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let res = "";
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      res += charset[array[i] % charset.length];
    }
    setPassword(res);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Cryptographic Password Generator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate high-entropy random keys locally in your browser sandbox using global crypto APIs.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Output Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Your Secure Password</span>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm font-mono text-slate-200 select-all truncate break-all flex items-center justify-between">
              {password}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={generatePassword}
              className="flex-1 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
              data-hoverable
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-Generate
            </button>
            <button
              onClick={handleCopy}
              className="px-4 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Configurations Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> Security Parameters
          </h4>

          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Key Character Length</span>
                <span>{length} characters</span>
              </div>
              <input
                type="range"
                min="8"
                max="64"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between py-1 border-b border-blue-500/5 text-xs font-semibold">
              <span>Numbers (0-9)</span>
              <input
                type="checkbox"
                checked={numbers}
                onChange={(e) => setNumbers(e.target.checked)}
                className="w-4 h-4 rounded text-blue-500 focus:ring-blue-500"
                data-hoverable
              />
            </div>

            <div className="flex items-center justify-between py-1 border-b border-blue-500/5 text-xs font-semibold">
              <span>Special Symbols (!@#$...)</span>
              <input
                type="checkbox"
                checked={symbols}
                onChange={(e) => setSymbols(e.target.checked)}
                className="w-4 h-4 rounded text-blue-500 focus:ring-blue-500"
                data-hoverable
              />
            </div>

            <div className="flex items-center justify-between py-1 text-xs font-semibold">
              <span>Uppercase Letters (A-Z)</span>
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="w-4 h-4 rounded text-blue-500 focus:ring-blue-500"
                data-hoverable
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
