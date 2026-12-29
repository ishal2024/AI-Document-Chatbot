import React, { useEffect, useState } from "react";
import { Download, FileText, Loader2, ZoomIn, ZoomOut } from "lucide-react";

async function readText(blob) {
  return blob.text();
}

export default function TextViewer({ fileUrl, fileName = "Document.txt", read = readText }) {
  const [attempt, setAttempt] = useState(0);
  const [size, setSize] = useState(15);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!fileUrl) return;
    const controller = new AbortController();
    let download;
    async function load() {
      try {
        const response = await fetch(fileUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("Fetch failed");
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        download = URL.createObjectURL(blob);
        const text = await read(blob);
        if (!controller.signal.aborted) {
          setResult({ fileUrl, read, download, text });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ fileUrl, read, download, error: true });
        }
      }
    }
    load();
    return () => {
      controller.abort();
      if (download) URL.revokeObjectURL(download);
    };
  }, [fileUrl, read, attempt]);

  const current = result?.fileUrl === fileUrl && result?.read === read ? result : null;
  const button = "rounded-lg p-2 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40";
  const docx = /\.docx$/i.test(fileName);

  return (
    <section aria-label="Document preview" className="flex h-full min-h-0 w-full flex-col bg-white text-slate-800">
      <header className="flex items-center gap-2 border-b border-violet-100 px-3 py-2">
        <FileText size={18} className="shrink-0 text-indigo-500" />
        <span title={fileName} className="min-w-0 flex-1 truncate text-sm font-semibold">{fileName}</span>
        <button type="button" className={button} aria-label="Decrease font size" disabled={size <= 11} onClick={() => setSize(s => s - 2)}>
          <ZoomOut size={16} />
        </button>
        <button type="button" className={button} aria-label="Increase font size" disabled={size >= 31} onClick={() => setSize(s => s + 2)}>
          <ZoomIn size={16} />
        </button>
        {fileUrl && (
          <a className={button} href={current?.download || fileUrl} download={fileName}
             target="_blank" rel="noopener noreferrer" aria-label="Download original">
            <Download size={16} />
          </a>
        )}
      </header>
      <div key={fileUrl} className="min-h-0 flex-1 overflow-auto bg-violet-50/60 p-3 sm:p-6">
        {!fileUrl ? <p>No document selected.</p> : !current ? (
          <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm">
            <Loader2 size={18} className="animate-spin text-indigo-500" /> Loading preview…
          </div>
        ) : current.error ? (
          <div role="alert" className="py-12 text-center text-sm">
            <p>Unable to preview this document.</p>
            <button type="button" className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-white"
              onClick={() => { setResult(null); setAttempt(n => n + 1); }}>Retry</button>
          </div>
        ) : (
          <article className="mx-auto max-w-4xl rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-8">
            {docx && <p className="mb-5 text-xs font-medium text-indigo-600">Text only · Original formatting and images omitted</p>}
            <pre style={{ fontSize: size, overflowWrap: "anywhere" }}
              className={docx ? "whitespace-pre-wrap font-sans leading-relaxed" : "whitespace-pre-wrap font-mono leading-relaxed"}>
              {current.text.trim() ? current.text : "No readable text found."}
            </pre>
          </article>
        )}
      </div>
    </section>
  );
}
