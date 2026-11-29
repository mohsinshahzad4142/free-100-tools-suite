import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

type ReverseMode = 'characters' | 'words' | 'lines';

function reverseText(input: string, mode: ReverseMode): string {
  if (!input) return '';
  if (mode === 'characters') {
    return Array.from(input).reverse().join('');
  }
  if (mode === 'words') {
    return input
      .split(/\r?\n/)
      .map((line) => line.trim().split(/\s+/).reverse().join(' '))
      .join('\n');
  }
  return input.split(/\r?\n/).reverse().join('\n');
}

export default function TextReverserTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ReverseMode>('characters');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => reverseText(input, mode), [input, mode]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter text before copying.');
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
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['characters', 'Reverse Characters'],
            ['words', 'Reverse Words'],
            ['lines', 'Reverse Lines'],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
              mode === m
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rev-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Original Text — {tool.name}
          </label>
          <textarea
            id="rev-in"
            rows={7}
            value={input}
            onChange={(e) => {
              setError(null);
              setInput(e.target.value);
            }}
            placeholder="Enter text to reverse..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="rev-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Reversed Output
          </label>
          <textarea
            id="rev-out"
            readOnly
            rows={7}
            value={output}
            placeholder="Reversed result appears here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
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
          {copied ? 'Copied' : 'Copy Reversed'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'reversed-text.txt')}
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
