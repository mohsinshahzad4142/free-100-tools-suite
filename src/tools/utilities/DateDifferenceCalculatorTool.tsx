import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export default function DateDifferenceCalculatorTool({ tool }: { tool: ToolDefinition }) {
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [includeEndDate, setIncludeEndDate] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const d1 = parseIsoDate(startDate);
    const d2 = parseIsoDate(endDate);
    if (!d1 || !d2) return { error: 'Select both start and end calendar dates.' };

    const earlier = d1 <= d2 ? d1 : d2;
    const later = d1 <= d2 ? d2 : d1;
    const swapped = d1 > d2;

    const msPerDay = 1000 * 60 * 60 * 24;
    let totalDays = Math.round((later.getTime() - earlier.getTime()) / msPerDay);
    if (includeEndDate) totalDays += 1;

    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    // Calendar months + remaining days
    let months = (later.getFullYear() - earlier.getFullYear()) * 12 + (later.getMonth() - earlier.getMonth());
    let calDays = later.getDate() - earlier.getDate();
    if (calDays < 0) {
      months -= 1;
      const prevMonthDays = new Date(later.getFullYear(), later.getMonth(), 0).getDate();
      calDays += prevMonthDays;
    }

    // Count weekdays (Mon-Fri) and weekend days
    let businessDays = 0;
    let weekendDays = 0;
    const cursor = new Date(earlier);
    const endLimit = includeEndDate
      ? new Date(later.getFullYear(), later.getMonth(), later.getDate() + 1)
      : later;

    while (cursor < endLimit) {
      const day = cursor.getDay();
      if (day === 0 || day === 6) weekendDays++;
      else businessDays++;
      cursor.setDate(cursor.getDate() + 1);
    }

    return {
      error: null,
      swapped,
      totalDays,
      weeks,
      remDays,
      months,
      calDays,
      businessDays,
      weekendDays,
    };
  }, [startDate, endDate, includeEndDate]);

  const summary = !result.error
    ? `Date Difference (${startDate} to ${endDate}${includeEndDate ? ', inclusive' : ''}):\nTotal Days: ${result.totalDays}\nWeeks: ${result.weeks} weeks, ${result.remDays} days\nMonths: ${result.months} months, ${result.calDays} days\nBusiness Days (Mon–Fri): ${result.businessDays}\nWeekend Days: ${result.weekendDays}`
    : '';

  const handleCopy = async () => {
    if (!summary) return;
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="dd-start" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Start Date ({tool.name})
          </label>
          <input
            id="dd-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="dd-end" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            End Date
          </label>
          <input
            id="dd-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={includeEndDate}
          onChange={(e) => setIncludeEndDate(e.target.checked)}
          className="accent-blue-600"
        />
        Include end date in count (+1 day, e.g. inclusive sprint duration)
      </label>

      {result.error ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{result.error}</span>
        </div>
      ) : (
        <div className="space-y-4">
          {result.swapped && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Note: Start date is after end date — showing absolute duration between dates.
            </p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-4">
              <p className="text-xs text-blue-700 dark:text-blue-300">Total Days</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
                {result.totalDays?.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Weeks</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {result.weeks}w {result.remDays}d
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Months</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {result.months}m {result.calDays}d
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Business Days</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                {result.businessDays?.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {result.weekendDays} weekend days
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={Boolean(result.error)}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Breakdown'}
        </button>
        <button
          type="button"
          disabled={Boolean(result.error)}
          onClick={() => downloadBlob(new Blob([summary], { type: 'text/plain;charset=utf-8' }), 'date-difference.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setStartDate('2026-01-01');
            setEndDate('2026-12-31');
            setIncludeEndDate(false);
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
