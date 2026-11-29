import { useEffect, useState } from 'react';
import { Download, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

export default function PngToJpgTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [quality, setQuality] = useState<number>(90);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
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

  const convertToJpg = async (loaded: LoadedImage, q: number, fill: string) => {
    setProcessing(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/jpeg', q / 100);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion to JPG failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSelect = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0]);
      setSource(loaded);
      await convertToJpg(loaded, quality, bgColor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read PNG file.');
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

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept="image/png,.png"
          title={`Drop a PNG file for ${tool.name}`}
          subtitle="Automatically fills transparent backgrounds with white (or custom fill) before saving JPG"
          validateFile={(f) => validateImageMime(f, ['image/png'])}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="png-jpg-q">JPG Quality</label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{quality}%</span>
              </div>
              <input
                id="png-jpg-q"
                type="range"
                min={20}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                onMouseUp={() => void convertToJpg(source, quality, bgColor)}
                onTouchEnd={() => void convertToJpg(source, quality, bgColor)}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label htmlFor="png-jpg-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Transparency Fill Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="png-jpg-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    const nextBg = e.target.value;
                    setBgColor(nextBg);
                    void convertToJpg(source, quality, nextBg);
                  }}
                  className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{bgColor.toUpperCase()}</span>
                <button
                  type="button"
                  onClick={() => {
                    setBgColor('#ffffff');
                    void convertToJpg(source, quality, '#ffffff');
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  White Default
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Original PNG</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {formatBytes(source.file.size)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Converted JPG</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {processing ? 'Converting...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
              </p>
            </div>
          </div>

          {outputUrl && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <img
                src={outputUrl}
                alt="Converted JPG preview"
                className="max-h-72 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => void convertToJpg(source, quality, bgColor)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Update Preview
            </button>

            <button
              type="button"
              disabled={!outputBlob || processing}
              onClick={() => {
                if (outputBlob) {
                  downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}.jpg`);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download JPG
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
