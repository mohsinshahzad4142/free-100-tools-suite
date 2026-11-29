import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, X } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

function parseHexColor(val: string): [number, number, number] | null {
  const clean = val.trim().replace(/^#/, '');
  const full =
    clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : /^[0-9a-fA-F]{6}$/.test(clean)
        ? clean
        : null;
  if (!full) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export default function ColorContrastCheckerTool({ tool }: { tool: ToolDefinition }) {
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#f8fafc');
  const [copied, setCopied] = useState(false);

  const fgRgb = useMemo(() => parseHexColor(fg), [fg]);
  const bgRgb = useMemo(() => parseHexColor(bg), [bg]);

  const ratio = useMemo(() => {
    if (!fgRgb || !bgRgb) return null;
    const l1 = relativeLuminance(fgRgb);
    const l2 = relativeLuminance(bgRgb);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }, [fgRgb, bgRgb]);

  const checks = useMemo(() => {
    const r = ratio ?? 0;
    return [
      { label: 'WCAG AA Normal Text', threshold: '4.5:1', pass: r >= 4.5 },
      { label: 'WCAG AA Large Text / UI', threshold: '3.0:1', pass: r >= 3.0 },
      { label: 'WCAG AAA Normal Text', threshold: '7.0:1', pass: r >= 7.0 },
      { label: 'WCAG AAA Large Text', threshold: '4.5:1', pass: r >= 4.5 },
    ];
  }, [ratio]);

  const handleCopy = async () => {
    if (ratio === null) return;
    const summary = `Foreground: ${fg.toUpperCase()} | Background: ${bg.toUpperCase()} | WCAG Contrast Ratio: ${ratio.toFixed(2)}:1`;
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div>
          <label htmlFor="ccc-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Foreground / Text Color — {tool.name}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fgRgb ? fg : '#0f172a'}
              onChange={(e) => setFg(e.target.value)}
              aria-label="Foreground color picker"
              className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
            />
            <input
              id="ccc-fg"
              type="text"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono uppercase text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFg(bg);
            setBg(fg);
          }}
          aria-label="Swap foreground and background colors"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          Swap
        </button>

        <div>
          <label htmlFor="ccc-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Background Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgRgb ? bg : '#f8fafc'}
              onChange={(e) => setBg(e.target.value)}
              aria-label="Background color picker"
              className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
            />
            <input
              id="ccc-bg"
              type="text"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono uppercase text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Ratio & Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-2"
          style={{
            backgroundColor: bgRgb ? bg : '#f8fafc',
            color: fgRgb ? fg : '#0f172a',
          }}
        >
          <p className="text-xs font-mono uppercase opacity-75">Live Typography Preview</p>
          <p className="text-2xl font-bold">Large Bold Heading (24px)</p>
          <p className="text-sm leading-relaxed">
            Body copy at 14px–16px needs at least a 4.5:1 contrast ratio to satisfy WCAG 2.1 Level AA readability standards.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Contrast Ratio</span>
            <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
              {ratio !== null ? `${ratio.toFixed(2)}:1` : 'Invalid HEX'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {checks.map((c) => (
              <div
                key={c.label}
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{c.label}</p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Min {c.threshold}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    c.pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {c.pass ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <X className="w-3.5 h-3.5" aria-hidden="true" />}
                  {c.pass ? 'Pass' : 'Fail'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <button type="button" disabled={ratio === null} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Contrast Report' : 'Copy Contrast Result'}
        </button>
      </div>
    </div>
  );
}
