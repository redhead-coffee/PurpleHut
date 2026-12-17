
"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument, PageSizes } from "pdf-lib";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileImage,
  ImagePlus,
  Loader2,
  Trash2,
} from "lucide-react";

type ImageItem = {
  id: string;
  file: File;
  preview: string;
};

type PageSize = "A4" | "Letter";
type Orientation = "auto" | "portrait" | "landscape";

export default function ImageToPDF() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>("A4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState(24);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;

    setError("");
    setSuccess("");

    const selected = Array.from(fileList);
    const valid = selected.filter(
      (file) =>
        file.type === "image/jpeg" || file.type === "image/png"
    );

    if (valid.length !== selected.length) {
      setError("Only JPG, JPEG and PNG images are supported.");
    }

    const newImages = valid.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.push(preview);

      return {
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file,
        preview,
      };
    });

    setImages((current) => [...current, ...newImages]);
  }

  function removeImage(id: string) {
    const target = images.find((image) => image.id === id);

    if (target) {
      URL.revokeObjectURL(target.preview);
      previewUrls.current = previewUrls.current.filter(
        (url) => url !== target.preview
      );
    }

    setImages((current) => current.filter((image) => image.id !== id));
    setError("");
    setSuccess("");
  }

  function moveImage(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= images.length) return;

    setImages((current) => {
      const updated = [...current];
      [updated[index], updated[targetIndex]] = [
        updated[targetIndex],
        updated[index],
      ];
      return updated;
    });

    setSuccess("");
  }

  async function generatePDF() {
    if (images.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const pdf = await PDFDocument.create();

      const baseSize =
        pageSize === "A4" ? PageSizes.A4 : PageSizes.Letter;

      for (const image of images) {
        const bytes = await image.file.arrayBuffer();

        const embeddedImage =
          image.file.type === "image/png"
            ? await pdf.embedPng(bytes)
            : await pdf.embedJpg(bytes);

        const imageIsLandscape =
          embeddedImage.width >= embeddedImage.height;

        let width = baseSize[0];
        let height = baseSize[1];

        if (
          orientation === "landscape" ||
          (orientation === "auto" && imageIsLandscape)
        ) {
          [width, height] = [
            Math.max(...baseSize),
            Math.min(...baseSize),
          ];
        } else {
          [width, height] = [
            Math.min(...baseSize),
            Math.max(...baseSize),
          ];
        }

        const page = pdf.addPage([width, height]);

        const availableWidth = width - margin * 2;
        const availableHeight = height - margin * 2;

        const scale = Math.min(
          availableWidth / embeddedImage.width,
          availableHeight / embeddedImage.height
        );

        const imageWidth = embeddedImage.width * scale;
        const imageHeight = embeddedImage.height * scale;

        page.drawImage(embeddedImage, {
          x: (width - imageWidth) / 2,
          y: (height - imageHeight) / 2,
          width: imageWidth,
          height: imageHeight,
        });
      }

      const pdfBytes = await pdf.save();

      const buffer = new ArrayBuffer(pdfBytes.byteLength);
      new Uint8Array(buffer).set(pdfBytes);

      const blob = new Blob([buffer], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "purplehut-images.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setSuccess("Your PDF has been generated successfully.");
    } catch (err) {
      console.error("Image to PDF error:", err);
      setError(
        "Unable to generate the PDF. Please check your images and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Upload images</h2>
          <span className="text-xs text-slate-500">
            {images.length} selected
          </span>
        </div>

        <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-400/30 bg-violet-500/[.04] p-6 text-center transition hover:bg-violet-500/[.08]">
          <ImagePlus size={30} className="mb-3 text-violet-300" />
          <span className="text-sm font-medium">
            Select JPG or PNG images
          </span>
          <span className="mt-2 text-xs text-slate-500">
            Select multiple images to combine into one PDF
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            multiple
            className="hidden"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </section>

      {images.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Selected images</h2>
            <span className="text-xs text-slate-500">
              Order determines PDF page order
            </span>
          </div>

          <div className="space-y-3">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.025] p-3"
              >
                <img
                  src={image.preview}
                  alt={image.file.name}
                  className="h-16 w-16 rounded-lg border border-white/10 object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {image.file.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Page {index + 1} ·{" "}
                    {(image.file.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(index, -1)}
                    disabled={index === 0}
                    className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveImage(index, 1)}
                    disabled={index === images.length - 1}
                    className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="rounded-lg border border-white/10 p-2 text-red-400 hover:bg-red-400/10"
                    title="Remove image"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
        <h2 className="mb-4 text-sm font-semibold">PDF settings</h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-xs text-slate-400">
            Page size
            <select
              value={pageSize}
              onChange={(e) =>
                setPageSize(e.target.value as PageSize)
              }
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#100d18] px-3 py-2.5 text-sm text-slate-200"
            >
              <option value="A4">A4</option>
              <option value="Letter">US Letter</option>
            </select>
          </label>

          <label className="text-xs text-slate-400">
            Orientation
            <select
              value={orientation}
              onChange={(e) =>
                setOrientation(e.target.value as Orientation)
              }
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#100d18] px-3 py-2.5 text-sm text-slate-200"
            >
              <option value="auto">Auto detect</option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>

          <label className="text-xs text-slate-400">
            Page margin
            <select
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#100d18] px-3 py-2.5 text-sm text-slate-200"
            >
              <option value={12}>Small</option>
              <option value={24}>Medium</option>
              <option value={48}>Large</option>
            </select>
          </label>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"
        >
          {success}
        </div>
      )}

      <button
        type="button"
        onClick={() => void generatePDF()}
        disabled={loading || images.length === 0}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Generating PDF...
          </>
        ) : (
          <>
            <Download size={17} />
            Convert images to PDF
          </>
        )}
      </button>

      <p className="text-xs text-slate-500">
        <FileImage size={13} className="mr-1 inline" />
        Privacy: Images are processed locally in your browser and are not
        uploaded to the PurpleHut server.
      </p>
    </div>
  );
}
