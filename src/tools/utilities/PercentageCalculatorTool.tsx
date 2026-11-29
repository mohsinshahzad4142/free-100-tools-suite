import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return Number(n.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export default function PercentageCalculatorTool({ tool }: { tool: ToolDefinition }) {
  // Mode 1: X% of Y
  const [m1Pct, setM1Pct] = useState('15');
  const [m1Total, setM1Total] = useState('240');

  // Mode 2: X is what % of Y
  const [m2Part, setM2Part] = useState('45');
  const [m2Whole, setM2Whole] = useState('180');

  // Mode 3: % change from X to Y
  const [m3From, setM3From] = useState('120');
  const [m3To, setM3To] = useState('156');

  const [copied, setCopied] = useState(false);

  const p1 = Number(m1Pct);
  const t1 = Number(m1Total);
  const res1 = Number.isFinite(p1) && Number.isFinite(t1) ? (p1 / 100) * t1 : NaN;

  const p2 = Number(m2Part);
  const w2 = Number(m2Whole);
  const res2 = Number.isFinite(p2) && Number.isFinite(w2) && w2 !== 0 ? (p2 / w2) * 100 : NaN;

  const f3 = Number(m3From);
  const t3 = Number(m3To);
  const res3 = Number.isFinite(f3) && Number.isFinite(t3) && f3 !== 0 ? ((t3 - f3) / Math.abs(f3)) * 100 : NaN;

  const summary = [
    `1) ${m1Pct}% of ${m1Total} = ${formatNum(res1)}`,
    `2) ${m2Part} is ${Number.isFinite(res2) ? `${formatNum(res2)}%` : 'undefined (division by 0)'} of ${m2Whole}`,
    `3) Change from ${m3From} to ${m3To} = ${
      Number.isFinite(res3) ? `${res3 >= 0 ? '+' : ''}${formatNum(res3)}%` : 'undefined (initial value 0)'
    }`,
  ].join('\n');

  const handleCopy = async () => {
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode 1 */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          1. What is X% of Y? ({tool.name})
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>What is</span>
          <input
            type="number"
            aria-label="Percentage value X"
            value={m1Pct}
            onChange={(e) => setM1Pct(e.target.value)}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>% of</span>
          <input
            type="number"
            aria-label="Base value Y"
            value={m1Total}
            onChange={(e) => setM1Total(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>=</span>
          <strong className="font-mono tabular-nums text-lg text-blue-600 dark:text-blue-400">
            {formatNum(res1)}
          </strong>
        </div>
      </div>

      {/* Mode 2 */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          2. X is what percent of Y?
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input
            type="number"
            aria-label="Part value X"
            value={m2Part}
            onChange={(e) => setM2Part(e.target.value)}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>is what % of</span>
          <input
            type="number"
            aria-label="Whole value Y"
            value={m2Whole}
            onChange={(e) => setM2Whole(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>=</span>
          {w2 === 0 ? (
            <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" /> Whole value cannot be 0
            </span>
          ) : (
            <strong className="font-mono tabular-nums text-lg text-blue-600 dark:text-blue-400">
              {formatNum(res2)}%
            </strong>
          )}
        </div>
      </div>

      {/* Mode 3 */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          3. Percentage Increase / Decrease
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>From</span>
          <input
            type="number"
            aria-label="Starting value"
            value={m3From}
            onChange={(e) => setM3From(e.target.value)}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>to</span>
          <input
            type="number"
            aria-label="Ending value"
            value={m3To}
            onChange={(e) => setM3To(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums"
          />
          <span>=</span>
          {f3 === 0 ? (
            <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" /> Starting value cannot be 0
            </span>
          ) : (
            <strong
              className={`font-mono tabular-nums text-lg ${
                res3 >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {res3 >= 0 ? `+${formatNum(res3)}% increase` : `${formatNum(res3)}% decrease`}
            </strong>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Results' : 'Copy All Results'}
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([summary], { type: 'text/plain;charset=utf-8' }), 'percentage-results.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setM1Pct('15');
            setM1Total('240');
            setM2Part('45');
            setM2Whole('180');
            setM3From('120');
            setM3To('156');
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
