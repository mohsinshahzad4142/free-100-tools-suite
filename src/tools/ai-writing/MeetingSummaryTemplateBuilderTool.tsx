import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

interface ActionItem {
  id: string;
  task: string;
  owner: string;
  due: string;
}

export default function MeetingSummaryTemplateBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [title, setTitle] = useState('Q4 Product Launch Readiness Sync');
  const [date, setDate] = useState('2026-11-25');
  const [attendees, setAttendees] = useState('Maya (PM), Jordan (Eng Lead), Priya (QA), Sam (Design)');
  const [agenda, setAgenda] = useState('1. Finalize release scope\n2. Review mobile checkout QA blockers\n3. Confirm launch comms timeline');
  const [decisions, setDecisions] = useState('- Freeze feature additions by Friday 5 PM\n- Ship dark mode accessibility fixes in v1.0');
  const [actions, setActions] = useState<ActionItem[]>([
    { id: '1', task: 'Run final Lighthouse & accessibility audit', owner: 'Priya', due: '2026-11-27' },
    { id: '2', task: 'Publish changelog and onboarding guide', owner: 'Maya', due: '2026-11-29' },
  ]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(() => {
    if (!title.trim()) return '';
    const validActions = actions.filter((a) => a.task.trim());
    const actionRows = validActions.length
      ? [
          '| Action Item | Owner | Due Date |',
          '| :--- | :--- | :--- |',
          ...validActions.map((a) => `| ${a.task.trim()} | ${a.owner.trim() || 'TBD'} | ${a.due.trim() || 'TBD'} |`),
        ].join('\n')
      : '- No action items recorded.';

    return [
      `# Meeting Summary: ${title.trim()}`,
      `**Date:** ${date || 'TBD'}\n**Attendees:** ${attendees.trim() || 'TBD'}`,
      agenda.trim() ? `## Agenda Covered\n${agenda.trim()}` : '',
      decisions.trim() ? `## Key Decisions\n${decisions.trim()}` : '',
      `## Action Items\n${actionRows}`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [title, date, attendees, agenda, decisions, actions]);

  const handleCopy = async () => {
    if (!summary) {
      setError('Enter a meeting title before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Meeting Formatter: Organizes agenda items, key decisions, and owner-assigned action tables into clean Markdown ready for Notion, Slack, or Confluence." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label htmlFor="mst-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Meeting Title * — {tool.name}
          </label>
          <input id="mst-title" type="text" value={title} onChange={(e) => { setError(null); setTitle(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mst-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Meeting Date</label>
          <input id="mst-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums" />
        </div>
      </div>

      <div>
        <label htmlFor="mst-att" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Attendees</label>
        <input id="mst-att" type="text" value={attendees} onChange={(e) => setAttendees(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="mst-ag" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Agenda Topics</label>
          <textarea id="mst-ag" rows={3} value={agenda} onChange={(e) => setAgenda(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mst-dec" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Key Decisions</label>
          <textarea id="mst-dec" rows={3} value={decisions} onChange={(e) => setDecisions(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Action Items</p>
          <button
            type="button"
            onClick={() => setActions((prev) => [...prev, { id: String(Date.now()), task: '', owner: '', due: '' }])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium hover:border-blue-500"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Row
          </button>
        </div>

        <div className="space-y-2">
          {actions.map((row) => (
            <div key={row.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={row.task}
                aria-label="Action item task"
                onChange={(e) => setActions((prev) => prev.map((a) => (a.id === row.id ? { ...a, task: e.target.value } : a)))}
                placeholder="Action item..."
                className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={row.owner}
                aria-label="Action item owner"
                onChange={(e) => setActions((prev) => prev.map((a) => (a.id === row.id ? { ...a, owner: e.target.value } : a)))}
                placeholder="Owner"
                className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={row.due}
                aria-label="Due date"
                onChange={(e) => setActions((prev) => prev.map((a) => (a.id === row.id ? { ...a, due: e.target.value } : a)))}
                className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs font-mono"
              />
              <button
                type="button"
                aria-label="Remove action item"
                onClick={() => setActions((prev) => prev.filter((a) => a.id !== row.id))}
                className="sm:col-span-1 inline-flex justify-center text-red-600 dark:text-red-400 hover:opacity-80 p-1.5"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="mst-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Formatted Markdown Summary</label>
        <textarea id="mst-out" readOnly rows={9} value={summary} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Summary'}
        </button>
        <button
          type="button"
          disabled={!summary}
          onClick={() => downloadBlob(new Blob([summary], { type: 'text/markdown;charset=utf-8' }), 'meeting-summary.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setTitle('');
            setAttendees('');
            setAgenda('');
            setDecisions('');
            setActions([{ id: String(Date.now()), task: '', owner: '', due: '' }]);
            setError(null);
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
