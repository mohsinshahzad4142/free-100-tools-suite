import { useState } from 'react';
import { degrees, PDFDocument } from 'pdf-lib';
import { Download, Loader2, RotateCcw, RotateCw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { downloadBlob, formatBytes, getBaseFilename, parsePageRanges } from '@/src/utils/formatters';

export default function PdfRotatePagesTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [targetMode, setTargetMode] = useState<'all' | 'range'>('all');
  const [rangeText, setRangeText] = useState<string>('1');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (files: File[]) => {
    setError(null);
    setOutputBlob(null);
    try {
      const f = files[0];
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setFile(f);
      setBytes(buf);
      setPageCount(doc.getPageCount());
      setRangeText(`1-${doc.getPageCount()}`);
    } catch {
      setError('Unable to read PDF file. Ensure it is valid and unencrypted.');
    }
  };

  const applyRotation = async () => {
    if (!bytes || !file) return;
    setProcessing(true);
    setError(null);

    try {
      const doc = await PDFDocument.load(bytes);
      let targetIndices: number[] = [];

      if (targetMode === 'all') {
        targetIndices = doc.getPageIndices();
      } else {
        const parsed = parsePageRanges(rangeText, pageCount);
        if (parsed.error) {
          setError(parsed.error);
          setProcessing(false);
          return;
        }
        targetIndices = parsed.indices;
      }

      for (const idx of targetIndices) {
        const page = doc.getPage(idx);
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      }

      const saved = await doc.save();
      setOutputBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rotate PDF pages.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setOutputBlob(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Rotate all pages or specific page ranges by 90°, 180°, or 270°"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900 dark:text-white truncate">{file.name}</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {pageCount} pages · {formatBytes(file.size)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Rotation Angle (Clockwise)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {([90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => {
                      setAngle(deg);
                      setOutputBlob(null);
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-mono font-medium transition-colors ${
                      angle === deg
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Pages to Rotate
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTargetMode('all');
                    setOutputBlob(null);
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    targetMode === 'all'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  All Pages
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTargetMode('range');
                    setOutputBlob(null);
                  }}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    targetMode === 'range'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Specific Pages
                </button>
              </div>
            </div>
          </div>

          {targetMode === 'range' && (
            <div>
              <label htmlFor="rotate-range" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Page Numbers / Ranges (1–{pageCount}, e.g. <code className="font-mono">1, 3-5</code>)
              </label>
              <input
                id="rotate-range"
                type="text"
                value={rangeText}
                onChange={(e) => {
                  setRangeText(e.target.value);
                  setOutputBlob(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={applyRotation}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {processing ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RotateCw className="w-4 h-4" aria-hidden="true" />}
              Rotate {angle}° &amp; Prepare PDF
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, `${getBaseFilename(file.name)}-rotated-${angle}.pdf`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Rotated PDF ({formatBytes(outputBlob.size)})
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
