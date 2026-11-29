import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

interface YearRow {
  year: number;
  startBalance: number;
  interestEarned: number;
  endBalance: number;
}

function currency(n: number): string {
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function CompoundInterestCalculatorTool({ tool }: { tool: ToolDefinition }) {
  const [principal, setPrincipal] = useState('10000');
  const [annualRate, setAnnualRate] = useState('7');
  const [years, setYears] = useState('10');
  const [frequency, setFrequency] = useState<number>(12);
  const [copied, setCopied] = useState(false);

  const model = useMemo(() => {
    const p = Number(principal);
    const rPct = Number(annualRate);
    const y = Number(years);

    if (!Number.isFinite(p) || p < 0) return { error: 'Principal amount must be 0 or greater.' };
    if (!Number.isFinite(rPct) || rPct < 0 || rPct > 100) return { error: 'Annual interest rate must be between 0% and 100%.' };
    if (!Number.isFinite(y) || y < 1 || y > 60 || !Number.isInteger(y)) {
      return { error: 'Duration must be a whole number of years between 1 and 60.' };
    }

    const r = rPct / 100;
    const rows: YearRow[] = [];
    let current = p;
    const growthFactor = Math.pow(1 + r / frequency, frequency);

    for (let yr = 1; yr <= y; yr++) {
      const start = current;
      const end = start * growthFactor;
      rows.push({
        year: yr,
        startBalance: start,
        interestEarned: end - start,
        endBalance: end,
      });
      current = end;
    }

    return {
      error: null,
      principal: p,
      finalBalance: current,
      totalInterest: current - p,
      rows,
    };
  }, [principal, annualRate, years, frequency]);

  const toCsv = () => {
    if (model.error || !model.rows) return '';
    const header = 'Year,Starting Balance,Interest Earned,Ending Balance';
    const body = model.rows.map(
      (r) =>
        `${r.year},${r.startBalance.toFixed(2)},${r.interestEarned.toFixed(2)},${r.endBalance.toFixed(2)}`
    );
    return [header, ...body].join('\n');
  };

  const handleCopy = async () => {
    const csv = toCsv();
    if (!csv) return;
    const ok = await copyToClipboard(csv);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="ci-p" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Principal ($) — {tool.name}
          </label>
          <input
            id="ci-p"
            type="number"
            min={0}
            step="100"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="ci-r" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Annual Rate (%)
          </label>
          <input
            id="ci-r"
            type="number"
            min={0}
            max={100}
            step="0.1"
            value={annualRate}
            onChange={(e) => setAnnualRate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="ci-y" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Years (1–60)
          </label>
          <input
            id="ci-y"
            type="number"
            min={1}
            max={60}
            step={1}
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="ci-freq" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Compounding
          </label>
          <select
            id="ci-freq"
            value={frequency}
            onChange={(e) => setFrequency(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"
          >
            <option value={1}>Annually (1×/yr)</option>
            <option value={2}>Semi-Annually (2×/yr)</option>
            <option value={4}>Quarterly (4×/yr)</option>
            <option value={12}>Monthly (12×/yr)</option>
            <option value={365}>Daily (365×/yr)</option>
          </select>
        </div>
      </div>

      {model.error ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{model.error}</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-4">
              <p className="text-xs text-blue-700 dark:text-blue-300">Final Balance</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
                {currency(model.finalBalance!)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Starting Principal</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
                {currency(model.principal!)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Interest Earned</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-bold text-emerald-600 dark:text-emerald-400">
                +{currency(model.totalInterest!)}
              </p>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs sm:text-sm">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">Year</th>
                  <th className="px-4 py-2.5 text-right font-medium">Start Balance</th>
                  <th className="px-4 py-2.5 text-right font-medium">Interest Earned</th>
                  <th className="px-4 py-2.5 text-right font-medium">End Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {model.rows!.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      Year {row.year}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {currency(row.startBalance)}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      +{currency(row.interestEarned)}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {currency(row.endBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={Boolean(model.error)}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied CSV' : 'Copy Schedule (CSV)'}
        </button>
        <button
          type="button"
          disabled={Boolean(model.error)}
          onClick={() => downloadBlob(new Blob([toCsv()], { type: 'text/csv;charset=utf-8' }), 'compound-interest-schedule.csv')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .CSV
        </button>
        <button
          type="button"
          onClick={() => {
            setPrincipal('10000');
            setAnnualRate('7');
            setYears('10');
            setFrequency(12);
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
