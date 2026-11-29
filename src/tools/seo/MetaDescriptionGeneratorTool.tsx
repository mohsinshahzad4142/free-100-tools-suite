import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const CTA_PRESETS = ['Try it free today.', 'Run instantly in your browser.', 'Compare plans and get started.', 'Download your report in seconds.'];

export default function MetaDescriptionGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [topic, setTopic] = useState('Merge PDF documents directly in your browser');
  const [benefit, setBenefit] = useState('with zero server file uploads, instant page reordering, and no account required');
  const [cta, setCta] = useState('Run instantly in your browser.');
  const [draft, setDraft] = useState('Merge PDF documents directly in your browser with zero server file uploads, instant page reordering, and no account required. Run instantly in your browser.');
  const [copied, setCopied] = useState(false);

  const generated = useMemo(() => {
    if (!topic.trim()) return '';
    return `${topic.trim()}${benefit.trim() ? ` ${benefit.trim().replace(/\.$/, '')}` : ''}. ${cta.trim()}`.trim();
  }, [topic, benefit, cta]);

  const len = draft.length;
  const status =
    len === 0
      ? { text: 'Empty', cls: 'text-slate-500 dark:text-slate-400' }
      : len >= 120 && len <= 158
        ? { text: 'Optimal (120–158 chars)', cls: 'text-emerald-600 dark:text-emerald-400' }
        : len > 158
          ? { text: 'Likely Truncated (>158 chars)', cls: 'text-amber-600 dark:text-amber-400' }
          : { text: 'Short (<120 chars)', cls: 'text-slate-600 dark:text-slate-400' };

  const metaHtml = `<meta name="description" content="${draft.replace(/"/g, '&quot;')}" />`;

  const handleCopy = async () => {
    if (!draft.trim()) return;
    const ok = await copyToClipboard(metaHtml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="mdg-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Core Action / Topic — {tool.name}
          </label>
          <input id="mdg-topic" type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="mdg-cta" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Call to Action</label>
          <select id="mdg-cta" value={cta} onChange={(e) => setCta(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
            {CTA_PRESETS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="mdg-ben" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Key Proof / Differentiator</label>
        <input id="mdg-ben" type="text" value={benefit} onChange={(e) => setBenefit(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <button
        type="button"
        disabled={!generated}
        onClick={() => setDraft(generated)}
        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500 disabled:opacity-50"
      >
        Assemble from Fields Above
      </button>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="mdg-draft" className="text-xs font-medium text-slate-600 dark:text-slate-400">Meta Description Editor</label>
          <span className={`font-mono tabular-nums text-xs font-medium ${status.cls}`}>
            {len} / 155 chars · {status.text}
          </span>
        </div>
        <textarea id="mdg-draft" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">HTML Meta Tag</p>
        <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-all">{metaHtml}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!draft.trim()} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Meta Tag' : 'Copy <meta> Tag'}
        </button>
        <button
          type="button"
          disabled={!draft.trim()}
          onClick={() => downloadBlob(new Blob([`${draft}\n\n${metaHtml}`], { type: 'text/plain;charset=utf-8' }), 'meta-description.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setTopic('');
            setBenefit('');
            setDraft('');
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
