import { useEffect, useState } from 'react';
import { Download, RotateCcw, Sliders, Loader2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

export default function ImageCompressorTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [quality, setQuality] = useState<number>(78);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source.objectUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [source, outputUrl]);

  const compressImage = async (loaded: LoadedImage, q: number, mime: 'image/jpeg' | 'image/webp' | 'image/png') => {
    setProcessing(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : q / 100);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress image.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFileSelect = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0]);
      const defaultFmt: 'image/jpeg' | 'image/webp' | 'image/png' =
        files[0].type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      setSource(loaded);
      setFormat(defaultFmt);
      await compressImage(loaded, quality, defaultFmt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleReset = () => {
    if (source) URL.revokeObjectURL(source.objectUrl);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setSource(null);
    setOutputBlob(null);
    setOutputUrl(null);
    setError(null);
  };

  const savingsPct =
    source && outputBlob
      ? Math.round(((source.file.size - outputBlob.size) / source.file.size) * 100)
      : 0;

  const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept="image/*"
          title={`Drop an image to run ${tool.name}`}
          subtitle="Supports JPG, PNG, WebP, and BMP files"
          validateFile={(f) => validateImageMime(f)}
          onFilesSelected={handleFileSelect}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div>
              <label htmlFor="comp-format" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Output Format
              </label>
              <select
                id="comp-format"
                value={format}
                onChange={(e) => {
                  const nextFmt = e.target.value as 'image/jpeg' | 'image/webp' | 'image/png';
                  setFormat(nextFmt);
                  void compressImage(source, quality, nextFmt);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="image/jpeg">JPEG (Best for photos)</option>
                <option value="image/webp">WebP (Smallest modern web size)</option>
                <option value="image/png">PNG (Lossless re-encode)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="comp-quality" className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                  Compression Quality
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {format === 'image/png' ? 'Lossless' : `${quality}%`}
                </span>
              </div>
              <input
                id="comp-quality"
                type="range"
                min={10}
                max={100}
                step={1}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                onMouseUp={() => void compressImage(source, quality, format)}
                onTouchEnd={() => void compressImage(source, quality, format)}
                className="w-full accent-blue-600 cursor-pointer disabled:opacity-40"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Smaller file (10%)</span>
                <span>Higher fidelity (100%)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {formatBytes(source.file.size)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {source.width} × {source.height} px
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Compressed Size</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {processing ? 'Processing...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">{ext}</p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Size Delta</p>
              <p
                className={`mt-1 font-mono tabular-nums text-lg font-semibold ${
                  savingsPct > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {outputBlob
                  ? savingsPct >= 0
                    ? `-${savingsPct}% saved`
                    : `+${Math.abs(savingsPct)}% larger`
                  : '—'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {savingsPct < 0 ? 'Try lower quality or WebP' : 'Ready to download'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Original Preview</p>
              <img
                src={source.objectUrl}
                alt="Original uploaded preview"
                className="max-h-64 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
              />
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Compressed Preview</p>
              {outputUrl ? (
                <img
                  src={outputUrl}
                  alt="Compressed output preview"
                  className="max-h-64 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
                />
              ) : (
                <div className="flex h-48 items-center justify-center text-sm text-slate-500">
                  Generating preview...
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => void compressImage(source, quality, format)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Re-compress
            </button>

            <button
              type="button"
              disabled={!outputBlob || processing}
              onClick={() => {
                if (outputBlob) {
                  downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}-compressed.${ext}`);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download Compressed Image
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
