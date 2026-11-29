import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

type SortOption = 'none' | 'asc' | 'desc';

export default function RemoveDuplicateLinesTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [trimLines, setTrimLines] = useState(true);
  const [ignoreEmpty, setIgnoreEmpty] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOption>('none');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!input) {
      return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };
    }
    const rawLines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const kept: string[] = [];

    for (const raw of rawLines) {
      const line = trimLines ? raw.trim() : raw;
      if (ignoreEmpty && line.length === 0) continue;
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(line);
      }
    }

    if (sortOrder === 'asc') {
      kept.sort((a, b) => a.localeCompare(b));
    } else if (sortOrder === 'desc') {
      kept.sort((a, b) => b.localeCompare(a));
    }

    return {
      output: kept.join('\n'),
      originalCount: rawLines.length,
      uniqueCount: kept.length,
      removedCount: Math.max(0, rawLines.length - kept.length),
    };
  }, [input, trimLines, ignoreEmpty, caseSensitive, sortOrder]);

  const handleCopy = async () => {
    if (!result.output) {
      setError('Enter lines to deduplicate first.');
      return;
    }
    const ok = await copyToClipboard(result.output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="accent-blue-600" />
            Trim whitespace
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={ignoreEmpty} onChange={(e) => setIgnoreEmpty(e.target.checked)} className="accent-blue-600" />
            Remove empty lines
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-blue-600" />
            Case-sensitive
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="dedupe-sort" className="text-slate-600 dark:text-slate-400">Sort:</label>
          <select
            id="dedupe-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOption)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
          >
            <option value="none">Keep Original Order</option>
            <option value="asc">Sort A → Z</option>
            <option value="desc">Sort Z → A</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="dedupe-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Input List ({result.originalCount} lines) — {tool.name}
          </label>
          <textarea
            id="dedupe-in"
            rows={9}
            value={input}
            onChange={(e) => {
              setError(null);
              setInput(e.target.value);
            }}
            placeholder={'apple\nbanana\napple\norange\nbanana'}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="dedupe-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Unique Lines ({result.uniqueCount} kept · {result.removedCount} removed)
          </label>
          <textarea
            id="dedupe-out"
            readOnly
            rows={9}
            value={result.output}
            placeholder="Deduplicated lines appear here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
          />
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
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Unique Lines'}
        </button>
        <button
          type="button"
          disabled={!result.output}
          onClick={() => downloadBlob(new Blob([result.output], { type: 'text/plain;charset=utf-8' }), 'unique-lines.txt')}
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
