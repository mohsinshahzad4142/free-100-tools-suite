import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const STOP_WORDS = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);

function slugifyLine(text: string, sep: '-' | '_', lowercase: boolean, stripStopWords: boolean): string {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '');

  let tokens = normalized
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);

  if (stripStopWords) {
    const filtered = tokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()));
    if (filtered.length > 0) tokens = filtered;
  }

  const joined = tokens.join(sep);
  return lowercase ? joined.toLowerCase() : joined;
}

export default function TextToSlugTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [lowercase, setLowercase] = useState(true);
  const [stripStopWords, setStripStopWords] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!input.trim()) return '';
    return input
      .split(/\r?\n/)
      .map((line) => (line.trim() ? slugifyLine(line, separator, lowercase, stripStopWords) : ''))
      .filter(Boolean)
      .join('\n');
  }, [input, separator, lowercase, stripStopWords]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a headline or title before copying.');
      return;
    }
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-600 dark:text-slate-400">Separator:</span>
          <button
            type="button"
            onClick={() => setSeparator('-')}
            className={`rounded-md border px-2.5 py-1 font-mono ${
              separator === '-'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            Hyphen (-)
          </button>
          <button
            type="button"
            onClick={() => setSeparator('_')}
            className={`rounded-md border px-2.5 py-1 font-mono ${
              separator === '_'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            Underscore (_)
          </button>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} className="accent-blue-600" />
          Force lowercase
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input type="checkbox" checked={stripStopWords} onChange={(e) => setStripStopWords(e.target.checked)} className="accent-blue-600" />
          Remove stop words (a, the, and...)
        </label>
      </div>

      <div>
        <label htmlFor="slug-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Article Title or Multi-Line Headlines — {tool.name}
        </label>
        <textarea
          id="slug-in"
          rows={4}
          value={input}
          onChange={(e) => {
            setError(null);
            setInput(e.target.value);
          }}
          placeholder="10 Fast Ways to Optimize WebP Images in 2026!"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="slug-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          SEO URL Slug Output
        </label>
        <textarea
          id="slug-out"
          readOnly
          rows={3}
          value={output}
          placeholder="10-fast-ways-to-optimize-webp-images-in-2026"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-sm text-blue-700 dark:text-blue-300 focus:outline-none"
        />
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
          {copied ? 'Copied Slug' : 'Copy Slug'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'url-slugs.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setError(null);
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
