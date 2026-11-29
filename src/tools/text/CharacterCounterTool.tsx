import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const LIMITS = [
  { name: 'SEO Meta Title', limit: 60 },
  { name: 'SEO Meta Description', limit: 160 },
  { name: 'X / Twitter Post', limit: 280 },
  { name: 'Instagram Caption', limit: 2200 },
];

export default function CharacterCounterTool({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const bytes = new TextEncoder().encode(text).length;
    return { withSpaces, withoutSpaces, words, lines, bytes };
  }, [text]);

  const handleCopy = async () => {
    if (!text) {
      setError('Enter text before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!text) {
      setError('Enter text before downloading.');
      return;
    }
    setError(null);
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'character-count-text.txt');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['With Spaces', metrics.withSpaces],
          ['Without Spaces', metrics.withoutSpaces],
          ['Words', metrics.words],
          ['Lines', metrics.lines],
          ['UTF-8 Bytes', metrics.bytes],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
              {Number(val).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="cc-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Input Text for {tool.name}
        </label>
        <textarea
          id="cc-input"
          rows={6}
          value={text}
          onChange={(e) => {
            setError(null);
            setText(e.target.value);
          }}
          placeholder="Paste a title tag, meta description, tweet, or ad headline..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LIMITS.map((item) => {
          const remaining = item.limit - metrics.withSpaces;
          const pct = Math.min(100, Math.round((metrics.withSpaces / item.limit) * 100));
          const over = remaining < 0;
          return (
            <div key={item.name} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200">{item.name}</span>
                <span
                  className={`font-mono tabular-nums ${
                    over ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {metrics.withSpaces} / {item.limit} ({over ? `${Math.abs(remaining)} over` : `${remaining} left`})
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${over ? 'bg-red-600' : pct > 85 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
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
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Text'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setText('');
            setError(null);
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
