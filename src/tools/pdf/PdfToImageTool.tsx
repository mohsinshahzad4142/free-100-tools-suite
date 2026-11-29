import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { pdfjsLib } from '@/src/utils/pdfWorker';
import { canvasToBlob } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

interface RenderedPage {
  pageNumber: number;
  url: string;
  blob: Blob;
  width: number;
  height: number;
}

export default function PdfToImageTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState<number>(1.5);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      pages.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [pages]);

  const renderPdf = async (targetFile: File, targetFmt: 'image/png' | 'image/jpeg', targetScale: number) => {
    setProcessing(true);
    setError(null);
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);

    try {
      const arrayBuf = await targetFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuf }).promise;
      const results: RenderedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        setProgress(`Rendering page ${i} of ${pdf.numPages}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: targetScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        const blob = await canvasToBlob(canvas, targetFmt, targetFmt === 'image/jpeg' ? 0.92 : undefined);
        results.push({
          pageNumber: i,
          url: URL.createObjectURL(blob),
          blob,
          width: canvas.width,
          height: canvas.height,
        });
      }

      setPages(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to render PDF pages.');
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  const handleSelect = (files: File[]) => {
    const f = files[0];
    setFile(f);
    void renderPdf(f, format, scale);
  };

  const downloadAllZip = async () => {
    if (!file || pages.length === 0) return;
    const zip = new JSZip();
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const base = getBaseFilename(file.name);
    pages.forEach((p) => {
      zip.file(`${base}-page-${String(p.pageNumber).padStart(2, '0')}.${ext}`, p.blob);
    });
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${base}-images.zip`);
  };

  const handleReset = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);
    setFile(null);
    setError(null);
  };

  const ext = format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Converts each PDF page into crisp PNG or JPG images"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4">
            <div>
              <label htmlFor="p2i-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Image Format
              </label>
              <select
                id="p2i-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Sharp text &amp; graphics)</option>
                <option value="image/jpeg">JPG (Smaller file size)</option>
              </select>
            </div>

            <div>
              <label htmlFor="p2i-scale" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Resolution Scale
              </label>
              <select
                id="p2i-scale"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value={1}>1.0× (72 DPI Standard)</option>
                <option value={1.5}>1.5× (108 DPI Clear)</option>
                <option value={2}>2.0× (144 DPI High-Res)</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                disabled={processing}
                onClick={() => void renderPdf(file, format, scale)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {processing ? progress || 'Rendering...' : 'Re-render Pages'}
              </button>
            </div>
          </div>

          {pages.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Rendered <strong className="font-mono tabular-nums text-slate-900 dark:text-white">{pages.length}</strong> pages from {file.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={downloadAllZip}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Download All as ZIP
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {pages.map((p) => (
                  <div key={p.pageNumber} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-3">
                    <img
                      src={p.url}
                      alt={`Page ${p.pageNumber}`}
                      className="w-full h-52 object-contain rounded bg-slate-100 dark:bg-slate-950"
                    />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        Page {p.pageNumber} · {formatBytes(p.blob.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadBlob(p.blob, `${getBaseFilename(file.name)}-p${p.pageNumber}.${ext}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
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
