import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function measureTextWidthPx(text: string, font = '20px Arial, sans-serif'): number {
  if (typeof document === 'undefined') return text.length * 9.5;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return text.length * 9.5;
  ctx.font = font;
  return Math.round(ctx.measureText(text).width);
}

export default function MetaTitleGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [keyword, setKeyword] = useState('Free Online PDF Merger');
  const [brand, setBrand] = useState('ToolDeck');
  const [benefit, setBenefit] = useState('Zero File Uploads & Instant');
  const [year, setYear] = useState('2026');
  const [customTitle, setCustomTitle] = useState('Free Online PDF Merger – Zero File Uploads | ToolDeck');
  const [copied, setCopied] = useState(false);
  const userEditedRef = useRef(false);

  const templates = useMemo(() => {
    const kw = keyword.trim() || 'Primary Keyword';
    const br = brand.trim() || 'Brand';
    const ben = benefit.trim() || 'Fast & Free';
    const yr = year.trim() || '2026';
    return [
      `${kw} – ${ben} | ${br}`,
      `${kw}: Fast Browser Tool (${yr}) | ${br}`,
      `Best ${kw} – Free, Private & No Sign-Up | ${br}`,
      `How to Use ${kw} (${ben}) – ${br}`,
    ];
  }, [keyword, brand, benefit, year]);

  useEffect(() => {
    if (!userEditedRef.current && templates[0]) {
      setCustomTitle(templates[0]);
    }
  }, [templates]);

  const charCount = customTitle.length;
  const pixelWidth = useMemo(() => measureTextWidthPx(customTitle), [customTitle]);
  const status =
    charCount === 0
      ? { label: 'Empty', cls: 'text-slate-500 dark:text-slate-400' }
      : pixelWidth <= 580 && charCount >= 30 && charCount <= 60
        ? { label: 'Optimal (Fits Google Desktop SERP)', cls: 'text-emerald-600 dark:text-emerald-400' }
        : pixelWidth > 600 || charCount > 62
          ? { label: 'May Truncate (>600px / 60 chars)', cls: 'text-amber-600 dark:text-amber-400' }
          : { label: 'Short (Aim for 30–60 chars)', cls: 'text-slate-600 dark:text-slate-400' };

  const htmlTag = `<title>${customTitle}</title>`;

  const handleCopy = async () => {
    if (!customTitle.trim()) return;
    const ok = await copyToClipboard(customTitle);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="mtg-kw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Target Keyword — {tool.name}
          </label>
          <input id="mtg-kw" type="text" value={keyword} onChange={(e) => { userEditedRef.current = false; setKeyword(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mtg-ben" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Value Proposition</label>
          <input id="mtg-ben" type="text" value={benefit} onChange={(e) => { userEditedRef.current = false; setBenefit(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mtg-brand" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Brand Name</label>
          <input id="mtg-brand" type="text" value={brand} onChange={(e) => { userEditedRef.current = false; setBrand(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mtg-yr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Year</label>
          <input id="mtg-yr" type="text" value={year} onChange={(e) => { userEditedRef.current = false; setYear(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Click a Formula Template to Load:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {templates.map((tpl) => {
            const px = measureTextWidthPx(tpl);
            return (
              <button
                key={tpl}
                type="button"
                onClick={() => {
                  userEditedRef.current = true;
                  setCustomTitle(tpl);
                }}
                className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5 text-xs hover:border-blue-500 transition-colors"
              >
                <p className="font-medium text-slate-900 dark:text-white truncate">{tpl}</p>
                <p className="mt-1 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {tpl.length} chars · ~{px}px
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label htmlFor="mtg-edit" className="text-xs font-medium text-slate-600 dark:text-slate-400">Final Meta Title</label>
          <span className={`font-mono tabular-nums text-xs font-medium ${status.cls}`}>
            {charCount} chars · {pixelWidth}px / 600px · {status.label}
          </span>
        </div>
        <input
          id="mtg-edit"
          type="text"
          value={customTitle}
          onChange={(e) => {
            userEditedRef.current = true;
            setCustomTitle(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm font-medium focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">HTML Tag Output</p>
        <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto">{htmlTag}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!customTitle.trim()} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Title' : 'Copy Title'}
        </button>
        <button
          type="button"
          disabled={!customTitle.trim()}
          onClick={() => downloadBlob(new Blob([`${customTitle}\n${htmlTag}`], { type: 'text/plain;charset=utf-8' }), 'meta-title.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            userEditedRef.current = true;
            setKeyword('');
            setBenefit('');
            setBrand('');
            setCustomTitle('');
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
