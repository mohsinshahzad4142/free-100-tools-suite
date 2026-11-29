import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

interface WordFreqRow {
  word: string;
  count: number;
  percentage: number;
}

export default function WordFrequencyCounterTool({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState('');
  const [minLength, setMinLength] = useState(1);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { rows, totalTokens } = useMemo(() => {
    const tokens = text
      .split(/[\s,.;:!?()"'[\]{}—–/\\|<>]+/)
      .map((t) => (caseSensitive ? t.trim() : t.trim().toLowerCase()))
      .filter((t) => t.length >= minLength);

    const map = new Map<string, number>();
    for (const tok of tokens) {
      map.set(tok, (map.get(tok) || 0) + 1);
    }

    const total = tokens.length;
    const list: WordFreqRow[] = Array.from(map.entries())
      .map(([word, count]) => ({
        word,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));

    return { rows: list, totalTokens: total };
  }, [text, minLength, caseSensitive]);

  const toCsv = () => {
    const header = 'Word,Count,Percentage';
    const body = rows.map((r) => `"${r.word.replace(/"/g, '""')}",${r.count},${r.percentage.toFixed(2)}%`);
    return [header, ...body].join('\n');
  };

  const handleCopy = async () => {
    if (rows.length === 0) {
      setError('Enter text to generate a word frequency table first.');
      return;
    }
    const ok = await copyToClipboard(toCsv());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="wf-min" className="text-slate-600 dark:text-slate-400">Min length:</label>
            <input
              id="wf-min"
              type="number"
              min={1}
              max={20}
              value={minLength}
              onChange={(e) => setMinLength(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono tabular-nums"
            />
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="accent-blue-600"
            />
            Case-sensitive matching
          </label>
        </div>

        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
          {rows.length} unique words · {totalTokens} total analyzed
        </span>
      </div>

      <div>
        <label htmlFor="wf-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Paste Text for {tool.name}
        </label>
        <textarea
          id="wf-in"
          rows={6}
          value={text}
          onChange={(e) => {
            setError(null);
            setText(e.target.value);
          }}
          placeholder="Paste article copy, transcripts, or keyword lists..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      {rows.length > 0 && (
        <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">#</th>
                <th className="px-4 py-2.5 text-left font-medium">Word</th>
                <th className="px-4 py-2.5 text-right font-medium">Count</th>
                <th className="px-4 py-2.5 text-right font-medium">Share (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {rows.slice(0, 100).map((row, idx) => (
                <tr key={row.word} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2 font-mono tabular-nums text-xs text-slate-400">{idx + 1}</td>
                  <td className="px-4 py-2 font-medium text-slate-900 dark:text-slate-100">{row.word}</td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-white">{row.count}</td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {row.percentage.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
          {copied ? 'Copied CSV' : 'Copy Table (CSV)'}
        </button>
        <button
          type="button"
          disabled={rows.length === 0}
          onClick={() => downloadBlob(new Blob([toCsv()], { type: 'text/csv;charset=utf-8' }), 'word-frequency.csv')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .CSV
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
