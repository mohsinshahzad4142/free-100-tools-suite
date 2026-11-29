import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const STRONG_VERBS = ['Accelerated', 'Architected', 'Automated', 'Consolidated', 'Eliminated', 'Engineered', 'Expanded', 'Launched', 'Optimized', 'Reduced', 'Scaled', 'Streamlined'];
const WEAK_PHRASES = ['responsible for', 'helped with', 'worked on', 'assisted with', 'tasked with', 'duties included'];

export default function ResumeBulletImproverTool({ tool }: { tool: ToolDefinition }) {
  const [rawBullet, setRawBullet] = useState('Responsible for working on the checkout page and helping reduce load time.');
  const [actionVerb, setActionVerb] = useState('Optimized');
  const [whatDid, setWhatDid] = useState('checkout bundle splitting and image compression pipeline in React');
  const [metric, setMetric] = useState('cutting LCP load time by 42% (2.9s to 1.7s) and lifting mobile conversion by 8%');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weakMatches = useMemo(() => {
    const lower = rawBullet.toLowerCase();
    return WEAK_PHRASES.filter((p) => lower.includes(p));
  }, [rawBullet]);

  const hasNumber = /\d/.test(metric) || /\d/.test(rawBullet);

  const improvedBullet = useMemo(() => {
    if (!whatDid.trim()) return '';
    const base = `${actionVerb} ${whatDid.trim().replace(/\.$/, '')}`;
    return metric.trim() ? `• ${base}, ${metric.trim().replace(/\.$/, '')}.` : `• ${base}.`;
  }, [actionVerb, whatDid, metric]);

  const aiPrompt = useMemo(() => {
    if (!rawBullet.trim() && !improvedBullet) return '';
    return `Rewrite the resume bullet below using the Google XYZ formula ("Accomplished [X] as measured by [Y], by doing [Z]"). Keep each option under 26 words and start with a strong action verb.\n\nDraft: ${rawBullet.trim() || improvedBullet}\nMetric/Outcome: ${metric.trim() || '[Insert measurable impact]'}`;
  }, [rawBullet, improvedBullet, metric]);

  const handleCopy = async () => {
    if (!improvedBullet) {
      setError('Enter what you built or achieved before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(improvedBullet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side STAR / XYZ Builder: Detects passive filler phrases locally and formats measurable resume bullets (plus an optional AI refinement prompt)." />

      <div>
        <label htmlFor="rbi-raw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
          Original Draft Bullet (Optional Audit) — {tool.name}
        </label>
        <input
          id="rbi-raw"
          type="text"
          value={rawBullet}
          onChange={(e) => setRawBullet(e.target.value)}
          placeholder="Paste your existing resume bullet to check for weak phrasing..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap gap-4 text-xs">
          <span className={weakMatches.length > 0 ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-emerald-600 dark:text-emerald-400 font-medium'}>
            {weakMatches.length > 0 ? `Weak phrases found: ${weakMatches.join(', ')}` : 'No weak passive lead-ins detected'}
          </span>
          <span className={hasNumber ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-amber-600 dark:text-amber-400 font-medium'}>
            {hasNumber ? 'Quantified metric present' : 'Tip: Add a number, %, or timeframe'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="rbi-verb" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Action Verb</label>
          <select id="rbi-verb" value={actionVerb} onChange={(e) => setActionVerb(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            {STRONG_VERBS.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="rbi-what" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">What You Built / Executed *</label>
          <input id="rbi-what" type="text" value={whatDid} onChange={(e) => { setError(null); setWhatDid(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="rbi-metric" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Measurable Result / Impact (%, $, time saved, scale)</label>
        <input id="rbi-metric" type="text" value={metric} onChange={(e) => setMetric(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Formatted STAR / XYZ Resume Bullet</p>
        <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
          {improvedBullet || 'Fill in the action and outcome fields above to generate your bullet.'}
        </p>
      </div>

      <div>
        <label htmlFor="rbi-prompt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Optional AI Variations Prompt</label>
        <textarea id="rbi-prompt" readOnly rows={4} value={aiPrompt} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs focus:outline-none" />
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
          {copied ? 'Copied Bullet' : 'Copy Resume Bullet'}
        </button>
        <button
          type="button"
          disabled={!improvedBullet}
          onClick={() => downloadBlob(new Blob([`${improvedBullet}\n\n---\n${aiPrompt}`], { type: 'text/plain;charset=utf-8' }), 'resume-bullet.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRawBullet('');
            setWhatDid('');
            setMetric('');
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
