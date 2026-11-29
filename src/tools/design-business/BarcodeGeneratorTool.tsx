import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { downloadBlob, downloadDataUrl } from '@/src/utils/formatters';
import { encodeBarcode, type BarcodeFormat } from '@/src/utils/barcodeEncoder';

const FORMAT_SAMPLES: Record<BarcodeFormat, string> = {
  CODE128: 'TOOLDECK-2026',
  EAN13: '590123412345',
  UPCA: '03600029145',
};

export default function BarcodeGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState(FORMAT_SAMPLES.CODE128);
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(88);
  const [showText, setShowText] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const encoded = useMemo<
    { ok: true; bits: string; displayText: string } | { ok: false; error: string }
  >(() => {
    try {
      const res = encodeBarcode(format, value);
      return { ok: true, bits: res.bits, displayText: res.displayText };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Unable to encode barcode.' };
    }
  }, [format, value]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !encoded.ok) return;
    const quietZone = 12 * barWidth;
    const width = encoded.bits.length * barWidth + quietZone * 2;
    const textHeight = showText ? 24 : 8;
    const height = barHeight + 16 + textHeight;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < encoded.bits.length; i++) {
      if (encoded.bits[i] === '1') {
        ctx.fillRect(quietZone + i * barWidth, 10, barWidth, barHeight);
      }
    }

    if (showText) {
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(encoded.displayText, width / 2, barHeight + 28);
    }
  }, [encoded, barWidth, barHeight, showText]);

  const svgMarkup = useMemo(() => {
    if (!encoded.ok) return '';
    const quietZone = 12 * barWidth;
    const width = encoded.bits.length * barWidth + quietZone * 2;
    const textHeight = showText ? 24 : 8;
    const height = barHeight + 16 + textHeight;

    // Coalesce consecutive '1' bits into single rect elements for compact SVG
    const rects: string[] = [];
    let runStart = -1;
    for (let i = 0; i <= encoded.bits.length; i++) {
      const bit = encoded.bits[i];
      if (bit === '1' && runStart === -1) {
        runStart = i;
      } else if (bit !== '1' && runStart !== -1) {
        const x = quietZone + runStart * barWidth;
        const w = (i - runStart) * barWidth;
        rects.push(`<rect x="${x}" y="10" width="${w}" height="${barHeight}" fill="#0f172a"/>`);
        runStart = -1;
      }
    }

    const escapedText = encoded.displayText.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const textEl = showText
      ? `<text x="${width / 2}" y="${barHeight + 28}" text-anchor="middle" font-family="monospace" font-size="14" font-weight="bold" fill="#0f172a">${escapedText}</text>`
      : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#ffffff"/>${rects.join('')}${textEl}</svg>`;
  }, [encoded, barWidth, barHeight, showText]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
          <label htmlFor="bc-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Symbology — {tool.name}
          </label>
          <select
            id="bc-fmt"
            value={format}
            onChange={(e) => {
              const next = e.target.value as BarcodeFormat;
              setFormat(next);
              setValue(FORMAT_SAMPLES[next]);
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="CODE128">Code 128B (Alphanumeric)</option>
            <option value="EAN13">EAN-13 (12 or 13 digits)</option>
            <option value="UPCA">UPC-A (11 or 12 digits)</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="bc-val" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Barcode Data</label>
          <input
            id="bc-val"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center pb-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            Show Human-Readable Text
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-600 dark:text-slate-400">Bar Module Width</span>
            <span className="font-mono tabular-nums">{barWidth}px</span>
          </div>
          <input type="range" min={1} max={4} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-600 dark:text-slate-400">Bar Height</span>
            <span className="font-mono tabular-nums">{barHeight}px</span>
          </div>
          <input type="range" min={48} max={140} step={4} value={barHeight} onChange={(e) => setBarHeight(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
      </div>

      {encoded.ok ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-6 flex flex-col items-center justify-center overflow-x-auto">
          <canvas ref={canvasRef} className="max-w-full h-auto" aria-label={`Generated ${format} barcode for ${encoded.displayText}`} />
        </div>
      ) : (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{encoded.error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!encoded.ok}
          onClick={() => {
            if (canvasRef.current && encoded.ok) {
              downloadDataUrl(canvasRef.current.toDataURL('image/png'), `barcode-${format.toLowerCase()}.png`);
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download PNG
        </button>
        <button
          type="button"
          disabled={!svgMarkup}
          onClick={() => downloadBlob(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }), `barcode-${format.toLowerCase()}.svg`)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download SVG
        </button>
        <button
          type="button"
          onClick={() => setValue(FORMAT_SAMPLES[format])}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Sample
        </button>
      </div>
    </div>
  );
}
