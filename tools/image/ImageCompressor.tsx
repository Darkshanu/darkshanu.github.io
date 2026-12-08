"use client";

import { useState, useRef } from "react";
import { Upload, Download, RefreshCw, FileImage } from "lucide-react";
import { formatBytes } from "@/lib/utils";

export default function ImageCompressor() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [compressedUrl, setCompressedUrl] = useState<string>("");
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [quality, setQuality] = useState<number>(0.8);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [compressing, setCompressing] = useState<boolean>(false);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setOriginalUrl(url);
    setCompressedUrl("");
    setCompressedSize(0);

    const img = new Image();
    img.src = url;
    img.onload = () => {
      setOriginalWidth(img.width);
      setOriginalHeight(img.height);
      setWidth(img.width);
      setHeight(img.height);
    };
  };

  const handleCompress = () => {
    if (!originalUrl || !selectedFile) return;

    setCompressing(true);
    const img = new Image();
    img.src = originalUrl;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      canvas.width = width || img.width;
      canvas.height = height || img.height;
      
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Convert to blob with specified quality
      canvas.toBlob(
        (blob) => {
          if (blob) {
            setCompressedSize(blob.size);
            const compUrl = URL.createObjectURL(blob);
            setCompressedUrl(compUrl);
          }
          setCompressing(false);
        },
        "image/jpeg",
        quality
      );
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Client-Side Image Compressor</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compress and resize JPG, PNG, and WebP images locally inside your browser without uploading to any server.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload Sandbox */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col items-center justify-center min-h-[260px] relative">
          {originalUrl ? (
            <div className="w-full flex flex-col items-center gap-4">
              <img
                src={originalUrl}
                ref={imageRef}
                alt="Original Preview"
                className="max-h-[160px] rounded-xl object-contain border border-blue-500/10"
              />
              <div className="text-center">
                <p className="text-xs font-bold truncate max-w-[240px]">{selectedFile?.name}</p>
                <p className="text-[10px] text-slate-400">
                  Size: {selectedFile ? formatBytes(selectedFile.size) : ""} &bull; Res: {originalWidth}x{originalHeight}
                </p>
              </div>
              <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/15 cursor-pointer text-xs font-semibold">
                <RefreshCw className="w-3.5 h-3.5" /> Swap Image
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="w-full py-6 flex flex-col items-center gap-3 cursor-pointer text-center group">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/5 group-hover:bg-blue-500/10 flex items-center justify-center border border-blue-500/10 transition-colors">
                <Upload className="w-5 h-5 text-blue-500 animate-bounce" />
              </div>
              <div>
                <p className="text-xs font-bold">Upload image to compress</p>
                <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG, WebP up to 10MB</p>
              </div>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        {/* Configurations Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">Compression Settings</h4>
            
            {/* Range Quality */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Quality (Lossy JPEG)</span>
                <span>{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                disabled={!selectedFile}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Resize Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400">Width (px)</span>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value) || 0)}
                  disabled={!selectedFile}
                  className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400">Height (px)</span>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value) || 0)}
                  disabled={!selectedFile}
                  className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={handleCompress}
              disabled={!selectedFile || compressing}
              className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {compressing ? "Compressing..." : "Run Compression"}
            </button>

            {compressedUrl && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                <div className="flex items-center gap-2">
                  <FileImage className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="text-[10px] font-bold text-green-600 dark:text-green-400">Compression Complete</p>
                    <p className="text-[9px] text-slate-400">
                      Saved {Math.round(((selectedFile!.size - compressedSize) / selectedFile!.size) * 100)}% ({formatBytes(compressedSize)})
                    </p>
                  </div>
                </div>
                <a
                  href={compressedUrl}
                  download={`compressed-${selectedFile?.name}`}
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
