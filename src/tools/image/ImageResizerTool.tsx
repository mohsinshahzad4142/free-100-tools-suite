import { useEffect, useState } from 'react';
import { Download, Lock, Unlock, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

export default function ImageResizerTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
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

  const handleSelect = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0]);
      setSource(loaded);
      setWidth(loaded.width);
      setHeight(loaded.height);
      const mime =
        files[0].type === 'image/jpeg'
          ? 'image/jpeg'
          : files[0].type === 'image/webp'
          ? 'image/webp'
          : 'image/png';
      setFormat(mime);
      setOutputBlob(null);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const updateWidth = (nextW: number) => {
    const safeW = Math.max(1, Math.min(10000, Math.round(nextW) || 1));
    setWidth(safeW);
    if (lockAspect && source) {
      setHeight(Math.max(1, Math.round((safeW / source.width) * source.height)));
    }
  };

  const updateHeight = (nextH: number) => {
    const safeH = Math.max(1, Math.min(10000, Math.round(nextH) || 1));
    setHeight(safeH);
    if (lockAspect && source) {
      setWidth(Math.max(1, Math.round((safeH / source.height) * source.width)));
    }
  };

  const applyScalePreset = (pct: number) => {
    if (!source) return;
    setWidth(Math.max(1, Math.round(source.width * pct)));
    setHeight(Math.max(1, Math.round(source.height * pct)));
  };

  const processResize = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(source.image, 0, 0, width, height);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : 0.92);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setProcessing(false);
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

  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept="image/*"
          title={`Upload an image for ${tool.name}`}
          subtitle="Resize PNG, JPG, or WebP dimensions locally"
          validateFile={(f) => validateImageMime(f)}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>
              Original: <strong className="font-mono tabular-nums text-slate-900 dark:text-white">{source.width} × {source.height} px</strong> ({formatBytes(source.file.size)})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[0.25, 0.5, 0.75, 1, 1.5].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => applyScalePreset(pct)}
                  className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                >
                  {Math.round(pct * 100)}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="resize-w" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Width (px)
              </label>
              <input
                id="resize-w"
                type="number"
                min={1}
                max={10000}
                value={width}
                onChange={(e) => updateWidth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="resize-h" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Height (px)
              </label>
              <input
                id="resize-h"
                type="number"
                min={1}
                max={10000}
                value={height}
                onChange={(e) => updateHeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setLockAspect((prev) => !prev)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  lockAspect
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {lockAspect ? <Lock className="w-4 h-4" aria-hidden="true" /> : <Unlock className="w-4 h-4" aria-hidden="true" />}
                {lockAspect ? 'Aspect Locked' : 'Unlocked'}
              </button>
            </div>

            <div>
              <label htmlFor="resize-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Output Format
              </label>
              <select
                id="resize-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={processResize}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Resize Image
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}-${width}x${height}.${ext}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download ({formatBytes(outputBlob.size)})
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          {outputUrl && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Resized Output Preview ({width} × {height} px)
              </p>
              <img
                src={outputUrl}
                alt="Resized image output"
                className="max-h-72 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
              />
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
