import { useEffect, useRef, useState } from 'react';
import { Crop, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { canvasToBlob, loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT_PRESETS: { label: string; ratio: number | null }[] = [
  { label: 'Free', ratio: null },
  { label: '1:1 Square', ratio: 1 },
  { label: '16:9 Wide', ratio: 16 / 9 },
  { label: '4:3 Standard', ratio: 4 / 3 },
  { label: '3:2 Photo', ratio: 3 / 2 },
  { label: '9:16 Story', ratio: 9 / 16 },
];

export default function ImageCropperTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 100, h: 100 });
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [error, setError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    initialCrop: CropRect;
  } | null>(null);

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
      const initW = Math.round(loaded.width * 0.75);
      const initH = Math.round(loaded.height * 0.75);
      setCrop({
        x: Math.round((loaded.width - initW) / 2),
        y: Math.round((loaded.height - initH) / 2),
        w: initW,
        h: initH,
      });
      setAspectRatio(null);
      setOutputBlob(null);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const applyAspectPreset = (ratio: number | null) => {
    setAspectRatio(ratio);
    if (!source || !ratio) return;
    let nextW = crop.w;
    let nextH = Math.round(nextW / ratio);
    if (nextH > source.height) {
      nextH = source.height;
      nextW = Math.round(nextH * ratio);
    }
    const nextX = Math.min(crop.x, Math.max(0, source.width - nextW));
    const nextY = Math.min(crop.y, Math.max(0, source.height - nextH));
    setCrop({ x: nextX, y: nextY, w: Math.max(10, nextW), h: Math.max(10, nextH) });
  };

  const handlePointerDown = (mode: 'move' | 'resize', clientX: number, clientY: number) => {
    dragStateRef.current = {
      mode,
      startX: clientX,
      startY: clientY,
      initialCrop: { ...crop },
    };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      const stage = stageRef.current;
      if (!drag || !stage || !source) return;

      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const scaleX = source.width / rect.width;
      const scaleY = source.height / rect.height;
      const dx = Math.round((e.clientX - drag.startX) * scaleX);
      const dy = Math.round((e.clientY - drag.startY) * scaleY);

      if (drag.mode === 'move') {
        const nextX = Math.max(0, Math.min(source.width - drag.initialCrop.w, drag.initialCrop.x + dx));
        const nextY = Math.max(0, Math.min(source.height - drag.initialCrop.h, drag.initialCrop.y + dy));
        setCrop({ ...drag.initialCrop, x: nextX, y: nextY });
      } else {
        let nextW = Math.max(20, Math.min(source.width - drag.initialCrop.x, drag.initialCrop.w + dx));
        let nextH = aspectRatio
          ? Math.round(nextW / aspectRatio)
          : Math.max(20, Math.min(source.height - drag.initialCrop.y, drag.initialCrop.h + dy));
        if (drag.initialCrop.y + nextH > source.height) {
          nextH = source.height - drag.initialCrop.y;
          if (aspectRatio) {
            nextW = Math.round(nextH * aspectRatio);
          }
        }
        setCrop({ ...drag.initialCrop, w: Math.max(20, nextW), h: Math.max(20, nextH) });
      }
    };

    const onUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [source, aspectRatio]);

  const performCrop = async () => {
    if (!source) return;
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = crop.w;
      canvas.height = crop.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, crop.w, crop.h);
      }
      ctx.drawImage(source.image, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : 0.92);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cropping failed.');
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
          title={`Drop an image for ${tool.name}`}
          subtitle="Interactive visual crop box with aspect presets"
          validateFile={(f) => validateImageMime(f)}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {ASPECT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyAspectPreset(preset.ratio)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    aspectRatio === preset.ratio
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Output format"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="image/png">Export PNG</option>
              <option value="image/jpeg">Export JPG</option>
              <option value="image/webp">Export WebP</option>
            </select>
          </div>

          {/* Interactive Stage */}
          <div className="flex justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4 overflow-hidden">
            <div ref={stageRef} className="relative inline-block select-none touch-none max-w-full">
              <img
                src={source.objectUrl}
                alt="Interactive crop canvas"
                draggable={false}
                className="block max-h-[420px] w-auto object-contain opacity-45"
              />
              {/* Crop Box */}
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  handlePointerDown('move', e.clientX, e.clientY);
                }}
                style={{
                  left: `${(crop.x / source.width) * 100}%`,
                  top: `${(crop.y / source.height) * 100}%`,
                  width: `${(crop.w / source.width) * 100}%`,
                  height: `${(crop.h / source.height) * 100}%`,
                }}
                className="absolute border-2 border-blue-500 bg-blue-500/10 cursor-move shadow-[0_0_0_9999px_rgba(15,23,42,0.35)]"
              >
                <div className="absolute left-1 top-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-white pointer-events-none">
                  {crop.w} × {crop.h}
                </div>
                <button
                  type="button"
                  aria-label="Resize crop selection"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handlePointerDown('resize', e.clientX, e.clientY);
                  }}
                  className="absolute -bottom-2 -right-2 h-5 w-5 rounded-full border-2 border-white bg-blue-600 cursor-nwse-resize shadow"
                />
              </div>
            </div>
          </div>

          {/* Numeric Coordinate Fine-tuning */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1">X Offset (px)</label>
              <input
                type="number"
                min={0}
                max={source.width - crop.w}
                value={crop.x}
                onChange={(e) =>
                  setCrop((c) => ({ ...c, x: Math.max(0, Math.min(source.width - c.w, Number(e.target.value) || 0)) }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1">Y Offset (px)</label>
              <input
                type="number"
                min={0}
                max={source.height - crop.h}
                value={crop.y}
                onChange={(e) =>
                  setCrop((c) => ({ ...c, y: Math.max(0, Math.min(source.height - c.h, Number(e.target.value) || 0)) }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1">Crop Width (px)</label>
              <input
                type="number"
                min={10}
                max={source.width - crop.x}
                value={crop.w}
                onChange={(e) =>
                  setCrop((c) => ({ ...c, w: Math.max(10, Math.min(source.width - c.x, Number(e.target.value) || 10)) }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1">Crop Height (px)</label>
              <input
                type="number"
                min={10}
                max={source.height - crop.y}
                value={crop.h}
                onChange={(e) =>
                  setCrop((c) => ({ ...c, h: Math.max(10, Math.min(source.height - c.y, Number(e.target.value) || 10)) }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={performCrop}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              <Crop className="w-4 h-4" aria-hidden="true" />
              Apply Crop
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, `${getBaseFilename(source.file.name)}-cropped.${ext}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Cropped ({formatBytes(outputBlob.size)})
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

          {outputUrl && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Cropped Result Preview</p>
              <img
                src={outputUrl}
                alt="Cropped output preview"
                className="max-h-64 w-full object-contain rounded bg-slate-100 dark:bg-slate-950"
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
