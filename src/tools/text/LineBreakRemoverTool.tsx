import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

export default function LineBreakRemoverTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [preserveParagraphs, setPreserveParagraphs] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!input) return '';
    let result = input.replace(/\r\n/g, '\n');
    if (preserveParagraphs) {
      result = result
        .split(/\n\s*\n/)
        .map((para) => para.replace(/\n+/g, ' ').trim())
        .filter(Boolean)
        .join('\n\n');
    } else {
      result = result.replace(/\n+/g, ' ').trim();
    }
    if (collapseSpaces) {
      result = result
        .split('\n')
        .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
        .join('\n');
    }
    return result;
  }, [input, preserveParagraphs, collapseSpaces]);

  const handleCopy = async () => {
    if (!output) {
      setError('Paste text with line breaks before copying.');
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
      <div className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={preserveParagraphs}
            onChange={(e) => setPreserveParagraphs(e.target.checked)}
            className="accent-blue-600"
          />
          Preserve blank-line paragraph breaks
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={collapseSpaces}
            onChange={(e) => setCollapseSpaces(e.target.checked)}
            className="accent-blue-600"
          />
          Collapse extra spaces &amp; tabs
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="lbr-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Text with Hard Line Breaks — {tool.name}
          </label>
          <textarea
            id="lbr-in"
            rows={8}
            value={input}
            onChange={(e) => {
              setError(null);
              setInput(e.target.value);
            }}
            placeholder={'Paste text copied from a PDF\nwhere every line wraps\nearly at column 60.\n\nBlank lines stay separate paragraphs.'}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="lbr-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Cleaned Paragraph Output
          </label>
          <textarea
            id="lbr-out"
            readOnly
            rows={8}
            value={output}
            placeholder="Cleaned continuous paragraphs appear here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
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
          {copied ? 'Copied' : 'Copy Clean Text'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'cleaned-paragraphs.txt')}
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
