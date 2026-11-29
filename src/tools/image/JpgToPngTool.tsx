import { useEffect, useState } from 'react';
import { Download, RotateCcw, Loader2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

export default function JpgToPngTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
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

  const convertToPng = async (files: File[]) => {
    setError(null);
    setProcessing(true);
    try {
      const loaded = await loadImageFile(files[0]);
      setSource(loaded);
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion to PNG failed.');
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

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept="image/jpeg,image/jpg,.jpg,.jpeg"
          title={`Drop a JPG / JPEG file for ${tool.name}`}
          subtitle="Converts JPEG images cleanly to lossless PNG format"
          validateFile={(f) => validateImageMime(f, ['image/jpeg'])}
          onFilesSelected={convertToPng}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Source JPG</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {formatBytes(source.file.size)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Converted PNG</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {processing ? 'Converting...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Dimensions</p>
              <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-white">
                {source.width} × {source.height} px
              </p>
            </div>
          </div>

          {outputUrl && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <img
                src={outputUrl}
                alt="Converted PNG preview"
                className="max-h-72 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!outputBlob || processing}
              onClick={() => {
                if (outputBlob) {
                  downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}.png`);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {processing ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Download className="w-4 h-4" aria-hidden="true" />}
              Download PNG
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Convert Another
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
