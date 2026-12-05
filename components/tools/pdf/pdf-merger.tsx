
"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  FileUp,
  FileText,
  X,
  ArrowUp,
  ArrowDown,
  Download,
  Combine,
  LoaderCircle,
} from "lucide-react";

type PDFFile = {
  id: string;
  file: File;
};

export default function PDFMerger() {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function addFiles(selectedFiles: FileList | null) {
    if (!selectedFiles) return;

    const selected = Array.from(selectedFiles);
    const valid = selected.filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (valid.length !== selected.length) {
      setError("Only PDF files are supported.");
    } else {
      setError("");
    }

    const newFiles = valid.map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file,
    }));
    
    setFiles((current) => [...current, ...newFiles]);
    setSuccess("");
  }

  function removeFile(id: string) {
    setFiles((current) => current.filter((item) => item.id !== id));
    setSuccess("");
  }

  function moveFile(index: number, direction: -1 | 1) {
    const target = index + direction;

    if (target < 0 || target >= files.length) return;

    const updated = [...files];
    [updated[index], updated[target]] = [
      updated[target],
      updated[index],
    ];

    setFiles(updated);
    setSuccess("");
  }

  async function mergePDFs() {
    if (files.length < 2) {
      setError("Please select at least two PDF files.");
      return;
    }

    setProcessing(true);
    setError("");
    setSuccess("");

    try {
      const mergedPDF = await PDFDocument.create();

      for (const item of files) {
        const bytes = await item.file.arrayBuffer();
        const sourcePDF = await PDFDocument.load(bytes);

        const pages = await mergedPDF.copyPages(
          sourcePDF,
          sourcePDF.getPageIndices()
        );

        pages.forEach((page) => mergedPDF.addPage(page));
      }

      const mergedBytes = await mergedPDF.save();

    const pdfBuffer = new ArrayBuffer(mergedBytes.byteLength);
    new Uint8Array(pdfBuffer).set(mergedBytes);

    const blob = new Blob([pdfBuffer], {
      type: "application/pdf",
    });

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = "purplehut-merged.pdf";
      anchor.click();

      URL.revokeObjectURL(url);

      setSuccess("Your PDFs have been merged successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? `Unable to merge PDFs: ${err.message}`
          : "Something went wrong while merging the PDFs."
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-white/[.025] p-6">
        <label className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-400/30 bg-violet-500/[.04] p-6 text-center transition hover:bg-violet-500/[.08]">
          <FileUp size={32} className="mb-3 text-violet-300" />

          <span className="font-semibold">
            Select PDF files
          </span>

          <span className="mt-2 text-xs text-slate-500">
            Choose two or more PDF documents
          </span>

          <input
            type="file"
            accept=".pdf,application/pdf"
            multiple
            className="hidden"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </section>

      {files.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Selected documents</h2>
            <span className="text-xs text-slate-500">
              {files.length} files
            </span>
          </div>

          <div className="space-y-2">
            {files.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3"
              >
                <FileText className="shrink-0 text-violet-300" size={20} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {item.file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveFile(index, -1)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp size={15} />
                  </button>

                  <button
                    type="button"
                    disabled={index === files.length - 1}
                    onClick={() => moveFile(index, 1)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeFile(item.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-300"
                    title="Remove file"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void mergePDFs()}
            disabled={processing || files.length < 2}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {processing ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Merging PDFs...
              </>
            ) : (
              <>
                <Combine size={17} />
                Merge PDFs
              </>
            )}
          </button>
        </section>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-300"
        >
          <div className="flex items-center gap-2">
            <Download size={17} />
            {success}
          </div>
        </div>
      )}

      <p className="text-xs leading-5 text-slate-500">
        Privacy: PDF files are processed locally in your browser.
        They are not uploaded to the PurpleHut server.
      </p>
    </div>
  );
}
