import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob, formatBytes } from '@/src/utils/formatters';
import { byteMetrics, minifyHtml } from '@/src/utils/codeTransformers';

const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
  <!-- Header metadata -->
  <head>
    <meta charset="UTF-8" />
    <title>ToolDeck Example</title>
  </head>
  <body>
    <main class="container">
      <h1>Welcome to ToolDeck</h1>
      <p>Fast client-side   tools with zero uploads.</p>
    </main>
  </body>
</html>`;

export default function HtmlMinifierTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [stripComments, setStripComments] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => minifyHtml(input, stripComments), [input, stripComments]);
  const stats = useMemo(() => byteMetrics(input, output), [input, output]);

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
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={stripComments}
            onChange={(e) => setStripComments(e.target.checked)}
            className="rounded border-slate-300 dark:border-slate-700 text-blue-600"
          />
          Remove HTML comments (&lt;!-- ... --&gt;) — {tool.name}
        </label>
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
          <span>Original: {formatBytes(stats.originalBytes)}</span>
          <span>Minified: {formatBytes(stats.resultBytes)}</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">Saved: {stats.pct}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="hm-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Source HTML
          </label>
          <textarea
            id="hm-in"
            rows={11}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Minified HTML
          </span>
          <pre className="h-[270px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 break-all whitespace-pre-wrap">
            {output || 'Minified HTML appears here.'}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!output} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied HTML' : 'Copy Minified HTML'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/html;charset=utf-8' }), 'minified.html')}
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
