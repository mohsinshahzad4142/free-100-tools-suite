import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function CssBoxShadowGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(14);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-6);
  const [color, setColor] = useState('#0f172a');
  const [opacity, setOpacity] = useState(0.2);
  const [inset, setInset] = useState(false);
  const [copied, setCopied] = useState(false);

  const shadowValue = useMemo(() => {
    const rgba = hexToRgba(color, opacity);
    return `${inset ? 'inset ' : ''}${offsetX}px ${offsetY}px ${blur}px ${spread}px ${rgba}`;
  }, [inset, offsetX, offsetY, blur, spread, color, opacity]);

  const cssRule = `box-shadow: ${shadowValue};`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(cssRule);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-10 flex items-center justify-center min-h-[240px]">
          <div
            className="h-32 w-48 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center text-xs font-medium text-slate-600 dark:text-slate-300"
            style={{ boxShadow: shadowValue }}
          >
            Preview Card
          </div>
        </div>

        <div className="space-y-3.5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Shadow Controls — {tool.name}</p>
          {(
            [
              ['Horizontal Offset (X)', offsetX, setOffsetX, -50, 50, 1, 'px'],
              ['Vertical Offset (Y)', offsetY, setOffsetY, -50, 50, 1, 'px'],
              ['Blur Radius', blur, setBlur, 0, 100, 1, 'px'],
              ['Spread Radius', spread, setSpread, -30, 50, 1, 'px'],
              ['Opacity', opacity, setOpacity, 0.05, 1, 0.05, ''],
            ] as const
          ).map(([label, val, setter, min, max, step, unit]) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
                <span className="font-mono tabular-nums text-xs font-medium text-slate-900 dark:text-slate-100">
                  {val}{unit}
                </span>
              </div>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={val}
                aria-label={label}
                onChange={(e) => setter(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Shadow Color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={inset}
                onChange={(e) => setInset(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-blue-600"
              />
              Inset Shadow
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Generated CSS Rule</p>
        <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto">{cssRule}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied CSS' : 'Copy Box Shadow CSS'}
        </button>
        <button
          type="button"
          onClick={() => {
            setOffsetX(0);
            setOffsetY(14);
            setBlur(32);
            setSpread(-6);
            setColor('#0f172a');
            setOpacity(0.2);
            setInset(false);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
