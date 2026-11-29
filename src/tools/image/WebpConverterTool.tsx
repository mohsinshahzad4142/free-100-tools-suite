import { useEffect, useState } from 'react';
import { Download, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

interface WebpConverterToolProps {
  tool: ToolDefinition;
  allowedMimes?: string[];
  acceptAttr?: string;
  dropTitle?: string;
}

export default function WebpConverterTool({
  tool,
  allowedMimes,
  acceptAttr = 'image/*',
  dropTitle,
}: WebpConverterToolProps) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [quality, setQuality] = useState<number>(85);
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

  const convertToWebp = async (loaded: LoadedImage, q: number) => {
    setProcessing(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/webp', q / 100);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion to WebP failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSelect = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0]);
      setSource(loaded);
      await convertToWebp(loaded, quality);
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

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept={acceptAttr}
          title={dropTitle || `Drop an image for ${tool.name}`}
          subtitle="Encodes directly to modern WebP with alpha transparency support"
          validateFile={(f) => validateImageMime(f, allowedMimes)}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              <label htmlFor="webp-q">WebP Quality</label>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">{quality}%</span>
            </div>
            <input
              id="webp-q"
              type="range"
              min={15}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              onMouseUp={() => void convertToWebp(source, quality)}
              onTouchEnd={() => void convertToWebp(source, quality)}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {formatBytes(source.file.size)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">WebP Output</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {processing ? 'Encoding...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Reduction</p>
              <p className={`mt-1 font-mono tabular-nums text-base font-semibold ${savingsPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {outputBlob ? (savingsPct >= 0 ? `-${savingsPct}%` : `+${Math.abs(savingsPct)}%`) : '—'}
              </p>
            </div>
          </div>

          {outputUrl && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <img
                src={outputUrl}
                alt="Converted WebP preview"
                className="max-h-72 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => void convertToWebp(source, quality)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Re-encode
            </button>

            <button
              type="button"
              disabled={!outputBlob || processing}
              onClick={() => {
                if (outputBlob) {
                  downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}.webp`);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download WebP
            </button>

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
