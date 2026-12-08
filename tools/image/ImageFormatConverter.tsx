"use client";

import { useState } from "react";
import { Upload, Download, RefreshCw, FileImage } from "lucide-react";

export default function ImageFormatConverter() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [exportUrl, setExportUrl] = useState<string>("");
  const [converting, setConverting] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setImgUrl(URL.createObjectURL(file));
    setExportUrl("");
  };

  const handleConvert = () => {
    if (!imgUrl) return;

    setConverting(true);
    const img = new Image();
    img.src = imgUrl;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx?.drawImage(img, 0, 0);

      // Define target mime type
      const mimeMap = {
        png: "image/png",
        jpeg: "image/jpeg",
        webp: "image/webp",
      };

      const dataUrl = canvas.toDataURL(mimeMap[format]);
      setExportUrl(dataUrl);
      setConverting(false);
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">In-Browser Format Converter</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Convert images between PNG, JPEG, and WebP formats instantly without uploading files to external servers.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload Pane */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col items-center justify-center min-h-[260px] relative">
          {imgUrl ? (
            <div className="w-full flex flex-col items-center gap-4 text-center">
              <img
                src={imgUrl}
                alt="Original Preview"
                className="max-h-[160px] rounded-xl object-contain border border-blue-500/10"
              />
              <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/15 cursor-pointer text-xs font-semibold">
                <RefreshCw className="w-3.5 h-3.5" /> Swap Image
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="flex flex-col items-center gap-3 cursor-pointer text-center group">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/5 group-hover:bg-blue-500/10 flex items-center justify-center border border-blue-500/10 transition-colors">
                <Upload className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-xs font-bold">Upload image to convert</p>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">Target Format</h4>
            <div className="grid grid-cols-3 gap-2">
              {["png", "jpeg", "webp"].map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormat(fmt as any)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-colors uppercase ${
                    format === fmt
                      ? "bg-blue-500 text-white"
                      : "glass border border-blue-500/10 hover:bg-blue-500/5"
                  }`}
                  data-hoverable
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={handleConvert}
              disabled={!imgUrl || converting}
              className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300 disabled:opacity-40"
              data-hoverable
            >
              {converting ? "Converting..." : "Run Conversion"}
            </button>

            {exportUrl && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                <div className="flex items-center gap-2">
                  <FileImage className="w-5 h-5 text-green-500 animate-pulse" />
                  <div>
                    <p className="text-[10px] font-bold text-green-600 dark:text-green-400">Conversion Complete</p>
                    <p className="text-[9px] text-slate-400">Format: {format.toUpperCase()}</p>
                  </div>
                </div>
                <a
                  href={exportUrl}
                  download={`converted-${selectedFile?.name.split(".")[0] || "image"}.${format}`}
                  className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
