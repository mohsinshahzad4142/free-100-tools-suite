import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob, downloadDataUrl } from '@/src/utils/formatters';

export default function QrCodeGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [content, setContent] = useState('https://tooldeck.app');
  const [size, setSize] = useState(320);
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [ecLevel, setEcLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [copiedSvg, setCopiedSvg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const renderQr = async () => {
      if (!content.trim()) {
        setPngUrl('');
        setSvgMarkup('');
        setError('Enter a URL or text payload to generate a QR code.');
        return;
      }
      setError(null);
      try {
        const opts = {
          width: size,
          margin: 2,
          errorCorrectionLevel: ecLevel,
          color: { dark: fgColor, light: bgColor },
        };
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(content, opts),
          QRCode.toString(content, { ...opts, type: 'svg' }),
        ]);
        if (!cancelled) {
          setPngUrl(dataUrl);
          setSvgMarkup(svg);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to encode QR payload (text may exceed capacity).');
        }
      }
    };

    void renderQr();
    return () => {
      cancelled = true;
    };
  }, [content, size, fgColor, bgColor, ecLevel]);

  const handleCopySvg = async () => {
    if (!svgMarkup) return;
    const ok = await copyToClipboard(svgMarkup);
    if (ok) {
      setCopiedSvg(true);
      setTimeout(() => setCopiedSvg(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <label htmlFor="qr-text" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              URL or Text Payload — {tool.name}
            </label>
            <textarea
              id="qr-text"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="https://example.com or any text"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="qr-size">Size (px)</label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{size} × {size}</span>
              </div>
              <input
                id="qr-size"
                type="range"
                min={128}
                max={1024}
                step={32}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label htmlFor="qr-ec" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Error Correction
              </label>
              <select
                id="qr-ec"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>

            <div>
              <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Foreground Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{fgColor.toUpperCase()}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Background Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{bgColor.toUpperCase()}</span>
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!pngUrl}
              onClick={() => downloadDataUrl(pngUrl, `qrcode-${size}px.png`)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download PNG
            </button>
            <button
              type="button"
              disabled={!svgMarkup}
              onClick={() => downloadBlob(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }), 'qrcode.svg')}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download SVG
            </button>
            <button
              type="button"
              disabled={!svgMarkup}
              onClick={handleCopySvg}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
            >
              {copiedSvg ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copiedSvg ? 'Copied SVG' : 'Copy SVG'}
            </button>
            <button
              type="button"
              onClick={() => {
                setContent('');
                setFgColor('#0f172a');
                setBgColor('#ffffff');
                setSize(320);
                setEcLevel('M');
              }}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
          {pngUrl ? (
            <img
              src={pngUrl}
              alt="Generated QR code preview"
              className="max-w-[240px] w-full aspect-square rounded-lg border border-slate-200 dark:border-slate-800"
            />
          ) : (
            <div className="h-52 w-52 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-center p-4">
              Enter content to preview QR code
            </div>
          )}
          <p className="mt-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {size} × {size} px · EC Level {ecLevel}
          </p>
        </div>
      </div>
    </div>
  );
}
