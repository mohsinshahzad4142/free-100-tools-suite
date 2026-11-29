import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob, formatBytes } from '@/src/utils/formatters';
import { byteMetrics, minifyJs } from '@/src/utils/codeTransformers';

const SAMPLE_JS = `// Calculate order total with tax
function calculateTotal(items, taxRate) {
  let subtotal = 0;
  for (let i = 0; i < items.length; i++) {
    subtotal += items[i].price * items[i].qty;
  }
  /* Apply tax if provided */
  return Number((subtotal * (1 + taxRate)).toFixed(2));
}`;

export default function JsMinifierTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLE_JS);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => minifyJs(input), [input]);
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
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Compression Telemetry — {tool.name}
        </span>
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
          <span>Original: {formatBytes(stats.originalBytes)}</span>
          <span>Minified: {formatBytes(stats.resultBytes)}</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">Saved: {stats.pct}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="jm-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Source JavaScript
          </label>
          <textarea
            id="jm-in"
            rows={11}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Minified JavaScript
          </span>
          <pre className="h-[270px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 break-all whitespace-pre-wrap">
            {output || 'Minified JavaScript appears here.'}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!output} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied JS' : 'Copy Minified JS'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/javascript;charset=utf-8' }), 'bundle.min.js')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .JS
        </button>
        <button type="button" onClick={() => setInput('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
