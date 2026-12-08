"use client";

import { useState } from "react";
import { Download, FileText, Settings } from "lucide-react";

export default function TextToPdf() {
  const [text, setText] = useState("Welcome to ToolNova Workspace Suite.\n\nThis is a client-side compiled PDF document generated locally without any server connection.\n\nDate: " + new Date().toLocaleDateString() + "\nAuthor: Guest Editor");
  const [title, setTitle] = useState("ToolNova Document");
  const [downloading, setDownloading] = useState(false);

  const generatePdf = () => {
    setDownloading(true);
    
    // Clean up text characters for PDF stream standard
    const cleanedText = text.replace(/[\(\)\\]/g, "\\$&"); // Escape parenthesis
    const lines = cleanedText.split("\n");

    // Construct stream content
    let textStream = "BT\n/F1 12 Tf\n14 TL\n50 720 Td\n";
    for (const line of lines) {
      textStream += `(${line}) Tj\nT*\n`;
    }
    textStream += "ET";

    const pdfContent = [
      "%PDF-1.4",
      "1 0 obj",
      "<< /Type /Catalog /Pages 2 0 R >>",
      "endobj",
      "2 0 obj",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "endobj",
      "3 0 obj",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
      "endobj",
      "4 0 obj",
      `<< /Length ${textStream.length} >>`,
      "stream",
      textStream,
      "endstream",
      "endobj",
      "5 0 obj",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
      "endobj",
      "xref",
      "0 6",
      "0000000000 65535 f",
      "0000000009 00000 n",
      "0000000056 00000 n",
      "0000000111 00000 n",
      "0000000224 00000 n",
      "0000000301 00000 n",
      "trailer",
      "<< /Size 6 /Root 1 0 R >>",
      "startxref",
      "378",
      "%%EOF"
    ].join("\n");

    const blob = new Blob([pdfContent], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${title.toLowerCase().replace(/\s+/g, "-") || "document"}.pdf`;
    link.click();
    
    setDownloading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Local Text-to-PDF Creator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Write or paste plain text messages and compile them directly into downloadable PDF files locally.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Editor Inputs */}
        <div className="md:col-span-2 space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Document Filename</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Project Specs"
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
              data-hoverable
            />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Page Content Editor</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="Type your PDF content here..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs font-mono focus:outline-none focus:border-blue-500 resize-none"
              data-hoverable
            />
          </div>
        </div>

        {/* Compile Side Settings */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5" /> Compiler Settings
            </h4>
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
                <span className="text-slate-400">Document Font</span>
                <span className="font-bold">Helvetica Standard</span>
              </div>
              <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
                <span className="text-slate-400">Font Size</span>
                <span className="font-bold">12 pt (14px Leading)</span>
              </div>
              <div className="flex items-center justify-between border-b border-blue-500/5 pb-2">
                <span className="text-slate-400">Margins (X, Y)</span>
                <span className="font-bold">50 pt, 50 pt</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Format Structure</span>
                <span className="font-bold">PDF-1.4 Spec</span>
              </div>
            </div>
          </div>

          <button
            onClick={generatePdf}
            disabled={downloading || !text}
            className="w-full py-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow disabled:opacity-40 transition-all duration-300"
            data-hoverable
          >
            <Download className="w-4 h-4" /> {downloading ? "Compiling..." : "Download PDF File"}
          </button>
        </div>
      </div>
    </div>
  );
}
