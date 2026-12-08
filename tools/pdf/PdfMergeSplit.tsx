"use client";

import { useState } from "react";
import { Upload, FileText, ArrowRight, Check, Trash2, Layers } from "lucide-react";

interface PdfFile {
  name: string;
  size: number;
  pages: number;
}

export default function PdfMergeSplit() {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [mode, setMode] = useState<"merge" | "split">("merge");
  const [splitRange, setSplitRange] = useState("1-3");
  const [compiling, setCompiling] = useState(false);
  const [compiled, setCompiled] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(e.target.files || []);
    const newFiles = uploadedFiles.map((f) => ({
      name: f.name,
      size: f.size,
      pages: Math.floor(Math.random() * 8) + 2, // Mock page count
    }));
    setFiles((prev) => [...prev, ...newFiles]);
    setCompiled(false);
  };

  const handleClear = () => {
    setFiles([]);
    setCompiled(false);
  };

  const handleCompile = () => {
    if (files.length === 0) return;
    setCompiling(true);
    setTimeout(() => {
      setCompiling(false);
      setCompiled(true);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">PDF Merge & Split Sandbox</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Combine multiple PDF files in custom orders, or extract custom page ranges client-side.
          </p>
        </div>
        {files.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/20 text-xs text-red-500 hover:bg-red-500/5 transition-colors"
            data-hoverable
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Files
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Upload Pane */}
        <div className="md:col-span-2 space-y-4">
          <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col items-center justify-center min-h-[160px] relative">
            <label className="w-full py-4 flex flex-col items-center gap-3 cursor-pointer text-center group">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/5 group-hover:bg-blue-500/10 flex items-center justify-center border border-blue-500/10 transition-colors">
                <Upload className="w-5 h-5 text-blue-500 animate-bounce" />
              </div>
              <p className="text-xs font-bold">Upload PDF files to queue</p>
              <input type="file" accept="application/pdf" multiple onChange={handleUpload} className="hidden" />
            </label>
          </div>

          {/* Files Queue List */}
          {files.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Queue List</span>
              <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-red-500" />
                      <span className="truncate max-w-[200px]">{f.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 font-bold">
                      {f.pages} Pages
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">Operation</h4>

            <div className="flex gap-2">
              <button
                onClick={() => setMode("merge")}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${mode === "merge"
                    ? "bg-blue-500 text-white"
                    : "glass border border-blue-500/10 hover:bg-blue-500/5"
                  }`}
                data-hoverable
              >
                Merge
              </button>
              <button
                onClick={() => setMode("split")}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${mode === "split"
                    ? "bg-blue-500 text-white"
                    : "glass border border-blue-500/10 hover:bg-blue-500/5"
                  }`}
                data-hoverable
              >
                Split
              </button>
            </div>

            {mode === "split" && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400">Extract Page Range</span>
                <input
                  type="text"
                  value={splitRange}
                  onChange={(e) => setSplitRange(e.target.value)}
                  placeholder="E.g. 1-3, 5"
                  className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                  data-hoverable
                />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={handleCompile}
              disabled={files.length === 0 || compiling}
              className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300 disabled:opacity-40"
              data-hoverable
            >
              {compiling ? "Compiling..." : mode === "merge" ? "Run PDF Merge" : "Run PDF Split"}
            </button>

            {compiled && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/5 border border-green-500/10 text-xs">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-bold text-green-600 dark:text-green-400">Compilation Saved</p>
                    <p className="text-[9px] text-slate-400">Size: 1.4 MB (Simulated Output)</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const blob = new Blob(["%PDF-1.4 simulated bytes"], { type: "application/pdf" });
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(blob);
                    link.download = mode === "merge" ? "merged-document.pdf" : "split-pages.pdf";
                    link.click();
                  }}
                  className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                  data-hoverable
                >
                  <ArrowRight className="w-3.5 h-3.5 animate-pulse" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
