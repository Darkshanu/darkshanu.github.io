"use client";

import { useState, useRef } from "react";
import { Upload, Download, RotateCw, RefreshCw, FlipHorizontal, FlipVertical } from "lucide-react";

export default function ImageTransform() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [exportUrl, setExportUrl] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setImgUrl(url);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setExportUrl("");
  };

  const applyTransformations = () => {
    if (!imgUrl) return;

    const img = new Image();
    img.src = imgUrl;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Determine canvas dims based on rotation
      const is90or270 = rotation === 90 || rotation === 270;
      canvas.width = is90or270 ? img.height : img.width;
      canvas.height = is90or270 ? img.width : img.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();

      // Move center of canvas to origin
      ctx.translate(canvas.width / 2, canvas.height / 2);
      
      // Rotate
      ctx.rotate((rotation * Math.PI) / 180);

      // Flip scale
      const scaleX = flipH ? -1 : 1;
      const scaleY = flipV ? -1 : 1;
      ctx.scale(scaleX, scaleY);

      // Draw
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      const url = canvas.toDataURL("image/png");
      setExportUrl(url);
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Image Rotate & Flip Sandbox</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Rotate and flip images horizontal or vertical client-side inside your browser locally without server uploads.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col items-center justify-center min-h-[260px] relative">
          {imgUrl ? (
            <div className="w-full flex flex-col items-center gap-4 text-center">
              <img
                src={exportUrl || imgUrl}
                alt="Transform Preview"
                className="max-h-[160px] rounded-xl object-contain border border-blue-500/10 transition-transform duration-300"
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
              <p className="text-xs font-bold">Upload image to rotate or flip</p>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        {/* Adjusters Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 border-b border-blue-500/5 pb-2">Actions</h4>
            <div className="grid grid-cols-2 gap-3 text-xs font-bold">
              <button
                onClick={() => {
                  setRotation((prev) => (prev + 90) % 360);
                  setTimeout(applyTransformations, 100);
                }}
                disabled={!imgUrl}
                className="py-3 rounded-xl border border-blue-500/10 hover:bg-blue-500/5 flex items-center justify-center gap-1.5 disabled:opacity-40"
                data-hoverable
              >
                <RotateCw className="w-4 h-4" /> Rotate 90&deg;
              </button>
              <button
                onClick={() => {
                  setFlipH((prev) => !prev);
                  setTimeout(applyTransformations, 100);
                }}
                disabled={!imgUrl}
                className="py-3 rounded-xl border border-blue-500/10 hover:bg-blue-500/5 flex items-center justify-center gap-1.5 disabled:opacity-40"
                data-hoverable
              >
                <FlipHorizontal className="w-4 h-4" /> Flip Horizontal
              </button>
              <button
                onClick={() => {
                  setFlipV((prev) => !prev);
                  setTimeout(applyTransformations, 100);
                }}
                disabled={!imgUrl}
                className="col-span-2 py-3 rounded-xl border border-blue-500/10 hover:bg-blue-500/5 flex items-center justify-center gap-1.5 disabled:opacity-40"
                data-hoverable
              >
                <FlipVertical className="w-4 h-4" /> Flip Vertical
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-4">
            <canvas ref={canvasRef} className="hidden" />
            {exportUrl && (
              <a
                href={exportUrl}
                download={`transform-${selectedFile?.name || "image.png"}`}
                className="w-full py-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300"
                data-hoverable
              >
                <Download className="w-4 h-4" /> Save Result Image
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
