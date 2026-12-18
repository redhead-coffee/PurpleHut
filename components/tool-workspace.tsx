"use client";

import { useState } from "react";
import Link from "next/link";
import Papa from "papaparse";
import PDFMerger from "@/components/tools/pdf/pdf-merger";
import ImageToPDF from "@/components/tools/documents/image-to-pdf";
import AIResumeAssistant from "@/components/tools/ai/ai-resume-assistant";
import { ArrowLeft, Copy, Download, FileUp, Sparkles, WandSparkles } from "lucide-react";
import { tools } from "@/lib/tools";

type Props = { slug: string };

function saveText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  URL.revokeObjectURL(url);
}

export default function ToolWorkspace({ slug }: Props) {
  const tool = tools.find(item => item.slug === slug);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [csvStats, setCsvStats] = useState<{ rows: number; columns: string[]; missing: number; duplicates: number } | null>(null);

  const run = async () => {
    setError(""); setOutput(""); setCsvStats(null);
    try {
      switch (slug) {
        case "json-formatter": {
          const parsed = JSON.parse(input);
          setOutput(JSON.stringify(parsed, null, 2));
          break;
        }
        case "base64": {
          const mode = (document.querySelector<HTMLSelectElement>("#base64-mode")?.value ?? "encode");
          setOutput(mode === "encode" ? btoa(unescape(encodeURIComponent(input))) : decodeURIComponent(escape(atob(input.trim()))));
          break;
        }
        case "uuid-generator": {
          const count = Math.min(100, Math.max(1, Number(input) || 1));
          setOutput(Array.from({ length: count }, () => crypto.randomUUID()).join("\n"));
          break;
        }
        case "timestamp": {
          const value = input.trim();
          const date = /^\d+$/.test(value) ? new Date(Number(value) * (value.length <= 10 ? 1000 : 1)) : new Date(value);
          if (Number.isNaN(date.getTime())) throw new Error("Enter a valid Unix timestamp or date string.");
          setOutput(`ISO: ${date.toISOString()}\nLocal: ${date.toString()}\nUnix (seconds): ${Math.floor(date.getTime() / 1000)}\nUnix (milliseconds): ${date.getTime()}`);
          break;
        }
        case "hash-generator": {
          const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
          setOutput(Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join(""));
          break;
        }
        default:
          throw new Error("This tool is not available in the starter build yet.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleCsv = async (file: File) => {
    setError(""); setCsvStats(null); setOutput("");
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    if (parsed.errors.length) setError(parsed.errors[0].message);
    const rows = parsed.data;
    const columns = parsed.meta.fields ?? [];
    const missing = rows.reduce((total, row) => total + columns.filter(col => row[col] == null || row[col].trim() === "").length, 0);
    const seen = new Set<string>();
    let duplicates = 0;
    for (const row of rows) {
      const key = JSON.stringify(row);
      if (seen.has(key)) duplicates++; else seen.add(key);
    }
    setCsvStats({ rows: rows.length, columns, missing, duplicates });
    setOutput(rows.slice(0, 5).map(row => JSON.stringify(row)).join("\n"));
  };

  if (!tool) return <main className="mx-auto max-w-3xl px-6 py-20"><p className="mb-4 text-slate-400">Tool not found.</p><Link href="/" className="text-violet-300">← Back to PurpleHut</Link></main>;

  const ready = tool.status === "ready";
  const isCsv = slug === "csv-analyzer";
  const isPdfMerger = slug === "pdf-tools";
  const isImageToPDF = slug === "image-to-pdf";
  const isAIResumeAssistant = slug === "ai-resume-assistant";
  const placeholder: Record<string, string> = {
    "json-formatter": '{ "project": "PurpleHut", "version": 1 }',
    "base64": "Type or paste text here...",
    "uuid-generator": "5",
    "timestamp": "1796428800",
    "hash-generator": "PurpleHut"
  };

return (
  <main className="mx-auto min-h-screen max-w-5xl px-5 py-8 sm:px-8">
    <Link
      href="/"
      className="mb-10 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
    >
      <ArrowLeft size={16} /> All tools
    </Link>

    <div className="mb-8">
      <div className="mb-2 text-xs uppercase tracking-[.2em] text-violet-300">
        {tool.category} / Utility
      </div>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {tool.name}
      </h1>
      <p className="mt-3 text-sm text-slate-400">{tool.description}</p>
    </div>

    {!ready && !isPdfMerger && !isImageToPDF && !isAIResumeAssistant ? (
      <div className="rounded-2xl border border-violet-400/20 bg-violet-500/5 p-8">
        <Sparkles className="mb-3 text-violet-300" />
        <h2 className="font-semibold">Coming in a future module</h2>
        <p className="mt-2 text-sm text-slate-400">
          This utility is in the PurpleHut roadmap. The registry and routing
          are already ready for it.
        </p>
      </div>
    ) : isPdfMerger ? (
      <PDFMerger />
    ) : isImageToPDF ? (
      <ImageToPDF />
    ) : isAIResumeAssistant ? (
      <AIResumeAssistant />
    ) : (
  <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Input</h2>
            <span className="text-[10px] text-emerald-400">
              LOCAL PROCESSING
            </span>
          </div>

          {isCsv ? (
            <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-400/30 bg-violet-500/[.04] p-6 text-center hover:bg-violet-500/[.08]">
              <FileUp size={28} className="mb-3 text-violet-300" />
              <span className="text-sm font-medium">Choose a CSV file</span>
              <span className="mt-1 text-xs text-slate-500">
                File is read in your browser
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && void handleCsv(e.target.files[0])
                }
              />
            </label>
          ) : (
            <>
              <div className="mb-3">
                {slug === "base64" && (
                  <select
                    id="base64-mode"
                    className="rounded-lg border border-white/10 bg-panel px-3 py-2 text-xs text-slate-200"
                  >
                    <option value="encode">Encode</option>
                    <option value="decode">Decode</option>
                  </select>
                )}
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder[slug] ?? "Enter input..."}
                className="min-h-56 w-full resize-y rounded-xl border border-white/10 bg-[#100d18] p-4 font-mono text-xs leading-6 text-slate-200 outline-none focus:border-violet-400/40"
              />
            </>
          )}

          {!isCsv && (
            <button
              onClick={() => void run()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-400"
            >
              <WandSparkles size={15} /> Run tool
            </button>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Output</h2>

            {output && (
              <div className="flex gap-2">
                <button
                  onClick={() => void navigator.clipboard.writeText(output)}
                  className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white"
                  title="Copy"
                >
                  <Copy size={15} />
                </button>

                <button
                  onClick={() => saveText(`${slug}-output.txt`, output)}
                  className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white"
                  title="Download"
                >
                  <Download size={15} />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-3 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          {csvStats && (
            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Rows", csvStats.rows],
                ["Columns", csvStats.columns.length],
                ["Missing cells", csvStats.missing],
                ["Duplicate rows", csvStats.duplicates],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-white/[.04] p-3">
                  <div className="text-lg font-semibold">{value}</div>
                  <div className="text-[10px] text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          )}

          {csvStats && (
            <div className="mb-3 text-xs text-slate-400">
              Columns: {csvStats.columns.join(", ") || "None detected"}
            </div>
          )}

          <pre className="min-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#100d18] p-4 font-mono text-xs leading-6 text-slate-300">
            {output || (
              <span className="text-slate-600">
                Your result will appear here...
              </span>
            )}
          </pre>
        </section>
      </div>
    )}

    {!isPdfMerger && (
      <p className="mt-6 text-xs text-slate-600">
        Privacy: this starter tool runs in your browser. It does not upload
        your input to a PurpleHut server.
      </p>
    )}
  </main>
);
}