import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { formatHtml } from '@/src/utils/codeTransformers';

const SAMPLE_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Demo</title></head><body><header class="top"><h1>ToolDeck</h1><nav><a href="/tools">Tools</a></nav></header><main><section><p>Fast client-side tools.</p><img src="cover.png" alt="Cover"></section></main></body></html>`;

export default function HtmlFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [indent, setIndent] = useState<2 | 4>(2);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => formatHtml(input, indent), [input, indent]);

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Indentation — {tool.name}
        </span>
        <div className="inline-flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {([2, 4] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setIndent(sp)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                indent === sp
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {sp} Spaces
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="hf-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Raw / Minified HTML Input
          </label>
          <textarea
            id="hf-in"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste HTML markup here..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Formatted HTML</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {output ? `${output.split('\n').length} lines` : '0 lines'}
            </span>
          </div>
          <pre className="h-[294px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100">
            {output || 'Formatted HTML output appears here.'}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!output} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied HTML' : 'Copy Formatted HTML'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/html;charset=utf-8' }), 'formatted.html')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .HTML
        </button>
        <button type="button" onClick={() => setInput('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
