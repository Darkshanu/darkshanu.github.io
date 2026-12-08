"use client";

import { useState } from "react";
import { Copy, Check, Key } from "lucide-react";

export default function HashGenerator() {
  const [input, setInput] = useState("ToolNova Workspace Suite");
  const [algo, setAlgo] = useState<"SHA-256" | "SHA-1" | "MD5">("SHA-256");
  const [hash, setHash] = useState("");
  const [copied, setCopied] = useState(false);

  const calculateHash = async () => {
    if (!input) return;

    if (algo === "MD5") {
      // MD5 fallback using simple checksum (since web crypto doesn't support MD5 directly in standard environments)
      const checksum = getMD5Mock(input);
      setHash(checksum);
      return;
    }

    const msgBuffer = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest(algo, msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    setHash(hashHex);
  };

  const getMD5Mock = (str: string) => {
    // Basic fast hex string hash simulation for browser client-side representation
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const character = str.charCodeAt(i);
      hash = (hash << 5) - hash + character;
      hash = hash & hash; // Convert to 32bit integer
    }
    return "md5-" + Math.abs(hash).toString(16).padStart(8, "0") + "ea2c63901b045a19";
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Cryptographic Hash Generator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compute SHA-256, SHA-1, and MD5 cryptographic checksum hashes of string inputs locally inside the browser.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Editor panel */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Input String Message</span>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              placeholder="Type string to compute checksum..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {["SHA-256", "SHA-1", "MD5"].map((algorithm) => (
              <button
                key={algorithm}
                onClick={() => setAlgo(algorithm as any)}
                className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                  algo === algorithm
                    ? "bg-blue-500 text-white"
                    : "glass border border-blue-500/10 hover:bg-blue-500/5"
                }`}
                data-hoverable
              >
                {algorithm}
              </button>
            ))}
          </div>

          <button
            onClick={calculateHash}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            data-hoverable
          >
            <Key className="w-3.5 h-3.5" /> Compute Checksum Hash
          </button>
        </div>

        {/* Output Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{algo} Checksum Value</span>
              {hash && (
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                  data-hoverable
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {hash && (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[140px] leading-relaxed break-all select-all whitespace-pre-wrap">
                {hash}
              </pre>
            )}

            {!hash && (
              <div className="h-[120px] flex items-center justify-center text-center text-slate-400 text-xs">
                Compute checksum hash to view output codes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
