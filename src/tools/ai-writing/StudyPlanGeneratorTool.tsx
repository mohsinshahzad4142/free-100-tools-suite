import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

interface PlanRow {
  day: number;
  dateStr: string;
  week: number;
  topic: string;
  phase: string;
  hours: number;
}

export default function StudyPlanGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [goal, setGoal] = useState('AWS Solutions Architect Exam Prep');
  const [startDate, setStartDate] = useState('2026-11-30');
  const [weeks, setWeeks] = useState('3');
  const [daysPerWeek, setDaysPerWeek] = useState('5');
  const [hoursPerDay, setHoursPerDay] = useState('2');
  const [topicsInput, setTopicsInput] = useState('IAM & Security\nVPC Networking\nEC2 & Auto Scaling\nS3 & Storage Tiers\nRDS & DynamoDB\nServerless & Queues\nFull Practice Exam & Review');
  const [copied, setCopied] = useState(false);

  const plan = useMemo<{ ok: true; rows: PlanRow[]; totalHours: number } | { ok: false; error: string }>(() => {
    const w = Number(weeks);
    const dpw = Number(daysPerWeek);
    const hpd = Number(hoursPerDay);
    const topics = topicsInput.split('\n').map((t) => t.trim()).filter(Boolean);

    if (!goal.trim()) return { ok: false, error: 'Enter a study goal or exam name.' };
    if (!Number.isInteger(w) || w < 1 || w > 16) return { ok: false, error: 'Weeks must be a whole number between 1 and 16.' };
    if (!Number.isInteger(dpw) || dpw < 1 || dpw > 7) return { ok: false, error: 'Study days per week must be between 1 and 7.' };
    if (!Number.isFinite(hpd) || hpd <= 0 || hpd > 12) return { ok: false, error: 'Hours per day must be between 0.5 and 12.' };
    if (topics.length === 0) return { ok: false, error: 'Enter at least one topic (one per line).' };

    const totalSessions = w * dpw;
    const baseDate = new Date(`${startDate || '2026-11-30'}T00:00:00Z`);
    const validDate = !Number.isNaN(baseDate.getTime());
    const rows: PlanRow[] = [];

    for (let i = 0; i < totalSessions; i++) {
      const weekNum = Math.floor(i / dpw) + 1;
      const dayInWeek = i % dpw;
      const offsetDays = (weekNum - 1) * 7 + dayInWeek;
      let dateStr = `Session ${i + 1}`;
      if (validDate) {
        const dt = new Date(baseDate.getTime() + offsetDays * 86400000);
        dateStr = dt.toISOString().slice(0, 10);
      }

      const topicIdx = Math.min(topics.length - 1, Math.floor((i / totalSessions) * topics.length));
      const progressRatio = (i + 1) / totalSessions;
      const phase =
        progressRatio > 0.85
          ? 'Mock Test & Final Review'
          : (i + 1) % dpw === 0
            ? 'Active Recall & Practice'
            : 'Core Study & Notes';

      rows.push({
        day: i + 1,
        dateStr,
        week: weekNum,
        topic: topics[topicIdx],
        phase,
        hours: hpd,
      });
    }

    return { ok: true, rows, totalHours: Number((totalSessions * hpd).toFixed(1)) };
  }, [goal, startDate, weeks, daysPerWeek, hoursPerDay, topicsInput]);

  const markdownExport = useMemo(() => {
    if (!plan.ok) return '';
    const header = `# Study Plan: ${goal.trim()}\nTotal Study Time: ${plan.totalHours} hours across ${plan.rows.length} sessions\n\n| Day | Date | Week | Focus Topic | Activity Phase | Hours |\n| :--- | :--- | :--- | :--- | :--- | ---: |`;
    const body = plan.rows.map((r) => `| ${r.day} | ${r.dateStr} | W${r.week} | ${r.topic} | ${r.phase} | ${r.hours}h |`).join('\n');
    return `${header}\n${body}`;
  }, [plan, goal]);

  const handleCopy = async () => {
    if (!markdownExport) return;
    const ok = await copyToClipboard(markdownExport);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Schedule Calculator: Builds a balanced day-by-day study schedule locally across your target weeks, topics, and daily study hours—exportable as Markdown or CSV." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2">
          <label htmlFor="spg-goal" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Exam or Skill Goal * — {tool.name}
          </label>
          <input id="spg-goal" type="text" value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="spg-start" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Start Date</label>
          <input id="spg-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="spg-wks" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Weeks</label>
            <input id="spg-wks" type="number" min={1} max={16} value={weeks} onChange={(e) => setWeeks(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm font-mono tabular-nums" />
          </div>
          <div>
            <label htmlFor="spg-dpw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Days/Wk</label>
            <input id="spg-dpw" type="number" min={1} max={7} value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm font-mono tabular-nums" />
          </div>
        </div>
        <div>
          <label htmlFor="spg-hrs" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Hours / Day</label>
          <input id="spg-hrs" type="number" min={0.5} max={12} step="0.5" value={hoursPerDay} onChange={(e) => setHoursPerDay(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums" />
        </div>
      </div>

      <div>
        <label htmlFor="spg-topics" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Syllabus Topics (One per line)</label>
        <textarea id="spg-topics" rows={4} value={topicsInput} onChange={(e) => setTopicsInput(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      {!plan.ok ? (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{plan.error}</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Schedule Preview</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {plan.rows.length} sessions · {plan.totalHours} total hours
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Day</th>
                  <th className="px-3 py-2.5 font-medium">Date</th>
                  <th className="px-3 py-2.5 font-medium">Topic</th>
                  <th className="px-3 py-2.5 font-medium">Phase</th>
                  <th className="px-3 py-2.5 font-medium text-right">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {plan.rows.map((r) => (
                  <tr key={r.day}>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-500 dark:text-slate-400">D{r.day} (W{r.week})</td>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">{r.dateStr}</td>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">{r.topic}</td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-400">{r.phase}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{r.hours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!plan.ok} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Markdown' : 'Copy Markdown Plan'}
        </button>
        <button
          type="button"
          disabled={!plan.ok}
          onClick={() => {
            if (!plan.ok) return;
            const csv = ['Day,Date,Week,Topic,Phase,Hours', ...plan.rows.map((r) => `${r.day},${r.dateStr},Week ${r.week},"${r.topic.replace(/"/g, '""')}","${r.phase}",${r.hours}`)].join('\n');
            downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'study-plan.csv');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .CSV
        </button>
        <button
          type="button"
          onClick={() => {
            setGoal('');
            setTopicsInput('');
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
