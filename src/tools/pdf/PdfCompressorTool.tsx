import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { pdfjsLib } from '@/src/utils/pdfWorker';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

type CompressMode = 'lossless' | 'rasterize';

export default function PdfCompressorTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<CompressMode>('lossless');
  const [jpegQuality, setJpegQuality] = useState<number>(65);
  const [scale, setScale] = useState<number>(1.2);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (files: File[]) => {
    setError(null);
    setFile(files[0]);
    setOutputBlob(null);
    setPageCount(0);
  };

  const compressPdf = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgressText('Reading PDF...');

    try {
      const arrayBuf = await file.arrayBuffer();

      if (mode === 'lossless') {
        const srcDoc = await PDFDocument.load(arrayBuf);
        setPageCount(srcDoc.getPageCount());
        // Rebuild clean document structure with compressed object streams
        const cleanDoc = await PDFDocument.create();
        const copied = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copied.forEach((p) => cleanDoc.addPage(p));
        const saved = await cleanDoc.save({ useObjectStreams: true });
        setOutputBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }));
      } else {
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuf });
        const pdf = await loadingTask.promise;
        setPageCount(pdf.numPages);

        const outDoc = await PDFDocument.create();
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          setProgressText(`Compressing page ${pageNum} of ${pdf.numPages}...`);
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas 2D context unavailable.');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;

          const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality / 100);
          const jpgBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
          const jpgImage = await outDoc.embedJpg(jpgBytes);
          const origViewport = page.getViewport({ scale: 1 });
          const pdfPage = outDoc.addPage([origViewport.width, origViewport.height]);
          pdfPage.drawImage(jpgImage, {
            x: 0,
            y: 0,
            width: origViewport.width,
            height: origViewport.height,
          });
        }
        const saved = await outDoc.save({ useObjectStreams: true });
        setOutputBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF optimization failed.');
    } finally {
      setProcessing(false);
      setProgressText('');
    }
  };

  const handleReset = () => {
    setFile(null);
    setOutputBlob(null);
    setPageCount(0);
    setError(null);
  };

  const deltaPct =
    file && outputBlob ? Math.round(((file.size - outputBlob.size) / file.size) * 100) : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Optimize PDF structure losslessly or re-compress scanned pages locally"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900 dark:text-white truncate">{file.name}</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              Original: {formatBytes(file.size)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('lossless')}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'lossless'
                  ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Structure Optimization (Lossless Text)
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Re-packs object streams and strips redundant document metadata while keeping vector text sharp.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('rasterize')}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === 'rasterize'
                  ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Scan &amp; Image Compression (Rasterize)
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Renders pages as compressed JPEGs for maximum size drop on image-heavy scans (flattens selectable text).
              </p>
            </button>
          </div>

          {mode === 'rasterize' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  <label htmlFor="pdf-jpg-q">Image Quality</label>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">{jpegQuality}%</span>
                </div>
                <input
                  id="pdf-jpg-q"
                  type="range"
                  min={25}
                  max={95}
                  value={jpegQuality}
                  onChange={(e) => setJpegQuality(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  <label htmlFor="pdf-dpi-scale">Render Scale</label>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">{scale}×</span>
                </div>
                <input
                  id="pdf-dpi-scale"
                  type="range"
                  min={0.75}
                  max={2.0}
                  step={0.25}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={compressPdf}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {processing ? progressText || 'Optimizing...' : 'Compress PDF'}
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, `${getBaseFilename(file.name)}-compressed.pdf`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Optimized PDF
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

          {outputBlob && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
                <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                  {formatBytes(file.size)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Optimized Size ({pageCount}p)</p>
                <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                  {formatBytes(outputBlob.size)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Size Change</p>
                <p className={`mt-1 font-mono tabular-nums text-base font-semibold ${deltaPct > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {deltaPct >= 0 ? `-${deltaPct}% saved` : `+${Math.abs(deltaPct)}% (already optimized)`}
                </p>
              </div>
            </div>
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
