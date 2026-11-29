import { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes } from '@/src/utils/formatters';

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

type PageSizeOption = 'fit' | 'a4' | 'letter';

export default function ImageToPdfTool({ tool }: { tool: ToolDefinition }) {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [margin, setMargin] = useState<number>(24);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  const handleAddFiles = async (files: File[]) => {
    setError(null);
    setPdfBlob(null);
    try {
      const next: QueuedImage[] = [];
      for (const f of files) {
        const loaded = await loadImageFile(f);
        next.push({
          id: `${f.name}-${Math.random().toString(36).slice(2, 8)}`,
          file: f,
          previewUrl: loaded.objectUrl,
          width: loaded.width,
          height: loaded.height,
        });
      }
      setImages((prev) => [...prev, ...next]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    setPdfBlob(null);
    setImages((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeImage = (id: string) => {
    setPdfBlob(null);
    setImages((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const buildPdf = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    setError(null);

    try {
      const doc = await PDFDocument.create();

      for (const item of images) {
        let embedded;
        if (item.file.type === 'image/jpeg') {
          const bytes = await item.file.arrayBuffer();
          embedded = await doc.embedJpg(bytes);
        } else if (item.file.type === 'image/png') {
          const bytes = await item.file.arrayBuffer();
          embedded = await doc.embedPng(bytes);
        } else {
          // Convert WebP/BMP/GIF/SVG to PNG via Canvas so pdf-lib can embed cleanly
          const loaded = await loadImageFile(item.file);
          const canvas = document.createElement('canvas');
          canvas.width = loaded.width;
          canvas.height = loaded.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas 2D context unavailable.');
          ctx.drawImage(loaded.image, 0, 0);
          URL.revokeObjectURL(loaded.objectUrl);
          const pngBlob = await canvasToBlob(canvas, 'image/png');
          const bytes = await pngBlob.arrayBuffer();
          embedded = await doc.embedPng(bytes);
        }

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'fit') {
          const page = doc.addPage([imgW + margin * 2, imgH + margin * 2]);
          page.drawImage(embedded, { x: margin, y: margin, width: imgW, height: imgH });
        } else {
          const [baseW, baseH] = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
          const isLandscape = imgW > imgH;
          const pageW = isLandscape ? baseH : baseW;
          const pageH = isLandscape ? baseW : baseH;
          const availW = pageW - margin * 2;
          const availH = pageH - margin * 2;
          const scale = Math.min(availW / imgW, availH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;
          const page = doc.addPage([pageW, pageH]);
          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const saved = await doc.save();
      setPdfBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    images.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setImages([]);
    setPdfBlob(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/*"
        multiple
        title={`Drop one or more images for ${tool.name}`}
        subtitle="Combine JPG, PNG, or WebP photos into a clean multi-page PDF"
        validateFile={(f) => validateImageMime(f)}
        onFilesSelected={handleAddFiles}
      />

      {images.length > 0 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4">
            <div>
              <label htmlFor="i2p-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Page Size
              </label>
              <select
                id="i2p-size"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as PageSizeOption);
                  setPdfBlob(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="a4">A4 (Auto Portrait / Landscape)</option>
                <option value="letter">US Letter (Auto Portrait / Landscape)</option>
                <option value="fit">Fit Page to Image Dimensions</option>
              </select>
            </div>

            <div>
              <label htmlFor="i2p-margin" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Page Margin (pt)
              </label>
              <select
                id="i2p-margin"
                value={margin}
                onChange={(e) => {
                  setMargin(Number(e.target.value));
                  setPdfBlob(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value={0}>No Margin (0 pt)</option>
                <option value={24}>Small Margin (24 pt)</option>
                <option value={48}>Standard Margin (48 pt)</option>
              </select>
            </div>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {images.map((item, idx) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-10 w-10 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {idx + 1}. {item.file.name}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.width} × {item.height} px · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    aria-label="Move up"
                    className="rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    aria-label="Move down"
                    className="rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(item.id)}
                    aria-label="Remove"
                    className="rounded-md p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={buildPdf}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Create PDF ({images.length} {images.length === 1 ? 'page' : 'pages'})
            </button>

            {pdfBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(pdfBlob, 'images-combined.pdf')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download PDF ({formatBytes(pdfBlob.size)})
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
