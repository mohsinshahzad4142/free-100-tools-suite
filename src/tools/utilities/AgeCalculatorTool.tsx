import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function formatLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AgeCalculatorTool({ tool }: { tool: ToolDefinition }) {
  const [birthDate, setBirthDate] = useState('1996-05-14');
  const [asOfDate, setAsOfDate] = useState(() => formatLocalIso(new Date()));
  const [copied, setCopied] = useState(false);

  const calculation = useMemo(() => {
    if (!birthDate || !asOfDate) return { error: 'Select both a date of birth and a target date.' };
    const [by, bm, bd] = birthDate.split('-').map(Number);
    const [ty, tm, td] = asOfDate.split('-').map(Number);
    const dob = new Date(by, bm - 1, bd);
    const target = new Date(ty, tm - 1, td);

    if (Number.isNaN(dob.getTime()) || Number.isNaN(target.getTime())) {
      return { error: 'Enter valid calendar dates.' };
    }
    if (dob > target) {
      return { error: 'Date of birth cannot be after the target comparison date.' };
    }

    let years = target.getFullYear() - dob.getFullYear();
    let months = target.getMonth() - dob.getMonth();
    let days = target.getDate() - dob.getDate();

    if (days < 0) {
      const prevMonth = target.getMonth() === 0 ? 11 : target.getMonth() - 1;
      const prevYear = target.getMonth() === 0 ? target.getFullYear() - 1 : target.getFullYear();
      days += daysInMonth(prevYear, prevMonth);
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const totalDays = Math.round((target.getTime() - dob.getTime()) / msPerDay);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    // Next birthday relative to target date
    let nextBdayYear = target.getFullYear();
    let nextBdayDay = Math.min(bd, daysInMonth(nextBdayYear, bm - 1));
    let nextBirthday = new Date(nextBdayYear, bm - 1, nextBdayDay);
    if (nextBirthday <= target) {
      nextBdayYear += 1;
      nextBdayDay = Math.min(bd, daysInMonth(nextBdayYear, bm - 1));
      nextBirthday = new Date(nextBdayYear, bm - 1, nextBdayDay);
    }
    const daysUntilBirthday = Math.round((nextBirthday.getTime() - target.getTime()) / msPerDay);
    const isBirthdayToday = target.getMonth() === dob.getMonth() && target.getDate() === dob.getDate();

    return {
      error: null,
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      daysUntilBirthday: isBirthdayToday ? 0 : daysUntilBirthday,
      isBirthdayToday,
      nextBirthdayWeekday: nextBirthday.toLocaleDateString(undefined, { weekday: 'long' }),
    };
  }, [birthDate, asOfDate]);

  const summaryText = !calculation.error
    ? `Age Breakdown (${birthDate} to ${asOfDate}):\n${calculation.years} years, ${calculation.months} months, ${calculation.days} days\nTotal Months: ${calculation.totalMonths}\nTotal Weeks: ${calculation.totalWeeks}\nTotal Days: ${calculation.totalDays}\nNext Birthday Countdown: ${calculation.daysUntilBirthday} days (${calculation.nextBirthdayWeekday})`
    : '';

  const handleCopy = async () => {
    if (!summaryText) return;
    const ok = await copyToClipboard(summaryText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="age-dob" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Date of Birth ({tool.name})
          </label>
          <input
            id="age-dob"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="age-target" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Calculate Age on Date
          </label>
          <input
            id="age-target"
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {calculation.error ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{calculation.error}</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Exact Chronological Age</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {calculation.years} years, {calculation.months} months, {calculation.days} days
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Months</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {calculation.totalMonths?.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Weeks</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {calculation.totalWeeks?.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Days</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white">
                {calculation.totalDays?.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Next Birthday</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                {calculation.isBirthdayToday ? 'Today!' : `${calculation.daysUntilBirthday} days`}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {calculation.isBirthdayToday ? 'Happy Birthday' : `On ${calculation.nextBirthdayWeekday}`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={Boolean(calculation.error)}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Breakdown'}
        </button>
        <button
          type="button"
          disabled={Boolean(calculation.error)}
          onClick={() => downloadBlob(new Blob([summaryText], { type: 'text/plain;charset=utf-8' }), 'age-calculation.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setBirthDate('1996-05-14');
            setAsOfDate(formatLocalIso(new Date()));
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
