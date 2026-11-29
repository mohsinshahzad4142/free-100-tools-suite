import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export default function ColorPickerConverterTool({ tool }: { tool: ToolDefinition }) {
  const [hex, setHex] = useState('#2563eb');
  const [hexInput, setHexInput] = useState('#2563eb');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);

  const hexCss = hex.toUpperCase();
  const rgbCss = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslCss = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const swatches = useMemo(() => {
    return [95, 80, 65, 50, 35, 20].map((lightness) => {
      const c = hslToRgb(hsl.h, hsl.s, lightness);
      return rgbToHex(c.r, c.g, c.b);
    });
  }, [hsl.h, hsl.s]);

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const valid = normalizeHex(val);
    if (valid) setHex(valid);
  };

  const handleRgbChange = (channel: 'r' | 'g' | 'b', val: string) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    const next = { ...rgb, [channel]: Math.max(0, Math.min(255, num)) };
    const nextHex = rgbToHex(next.r, next.g, next.b);
    setHex(nextHex);
    setHexInput(nextHex);
  };

  const handleHslChange = (channel: 'h' | 's' | 'l', val: string) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    const next = { ...hsl, [channel]: num };
    const nextRgb = hslToRgb(next.h, next.s, next.l);
    const nextHex = rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b);
    setHex(nextHex);
    setHexInput(nextHex);
  };

  const doCopy = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5 items-stretch">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col justify-between gap-3">
          <div
            className="h-32 w-full rounded-lg border border-black/10 dark:border-white/10"
            style={{ backgroundColor: hex }}
            aria-label={`Selected color ${hexCss}`}
          />
          <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <span>Pick Color — {tool.name}</span>
            <input
              type="color"
              value={hex}
              onChange={(e) => {
                setHex(e.target.value);
                setHexInput(e.target.value);
              }}
              aria-label="Color picker swatch"
              className="h-8 w-12 cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-transparent p-0.5"
            />
          </label>
        </div>

        <div className="space-y-4">
          {/* HEX */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="cpc-hex" className="text-xs font-medium text-slate-600 dark:text-slate-400">HEX</label>
              <button type="button" onClick={() => doCopy('hex', hexCss)} className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                {copiedKey === 'hex' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                {copiedKey === 'hex' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <input id="cpc-hex" type="text" value={hexInput} onChange={(e) => handleHexChange(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm font-mono uppercase text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
          </div>

          {/* RGB */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">RGB ({rgbCss})</span>
              <button type="button" onClick={() => doCopy('rgb', rgbCss)} className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                {copiedKey === 'rgb' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                {copiedKey === 'rgb' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['r', 'g', 'b'] as const).map((ch) => (
                <div key={ch}>
                  <label htmlFor={`cpc-${ch}`} className="block text-[11px] uppercase text-slate-500 dark:text-slate-400 mb-1">{ch}</label>
                  <input id={`cpc-${ch}`} type="number" min={0} max={255} value={rgb[ch]} onChange={(e) => handleRgbChange(ch, e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
                </div>
              ))}
            </div>
          </div>

          {/* HSL */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">HSL ({hslCss})</span>
              <button type="button" onClick={() => doCopy('hsl', hslCss)} className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                {copiedKey === 'hsl' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                {copiedKey === 'hsl' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([['h', 360], ['s', 100], ['l', 100]] as const).map(([ch, max]) => (
                <div key={ch}>
                  <label htmlFor={`cpc-hsl-${ch}`} className="block text-[11px] uppercase text-slate-500 dark:text-slate-400 mb-1">{ch}</label>
                  <input id={`cpc-hsl-${ch}`} type="number" min={0} max={max} value={hsl[ch]} onChange={(e) => handleHslChange(ch, e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generated Tints & Shades */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Lightness Scale (click swatch to load)</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setHex(s);
                setHexInput(s);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-left hover:border-blue-500 transition-colors"
            >
              <div className="h-9 rounded-md border border-black/10" style={{ backgroundColor: s }} />
              <p className="mt-1 font-mono text-[11px] uppercase text-slate-700 dark:text-slate-300">{s}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => {
            setHex('#2563eb');
            setHexInput('#2563eb');
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Default
        </button>
      </div>
    </div>
  );
}
