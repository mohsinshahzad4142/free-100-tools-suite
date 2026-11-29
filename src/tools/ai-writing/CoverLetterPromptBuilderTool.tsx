import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function CoverLetterPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [roleTitle, setRoleTitle] = useState('Senior Frontend Engineer');
  const [company, setCompany] = useState('Northstar Analytics');
  const [achievements, setAchievements] = useState(
    '- Led migration from legacy SPA to React 19 + TypeScript, cutting bundle size by 38%\n- Built accessible design system components used across 14 product surfaces\n- Mentored 4 junior engineers through weekly architecture reviews'
  );
  const [jobFocus, setJobFocus] = useState('Performance optimization, accessibility compliance, and cross-functional product delivery.');
  const [tone, setTone] = useState('Confident, grounded, and conversational (avoid stiff clichés)');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!roleTitle.trim() || !company.trim()) return '';
    return [
      `# Tailored Cover Letter Prompt`,
      `Write a concise, genuine cover letter (250–320 words max) applying for the **${roleTitle.trim()}** role at **${company.trim()}**.`,
      jobFocus.trim() ? `## What the Hiring Team Values Most\n${jobFocus.trim()}` : '',
      achievements.trim() ? `## Candidate Verified Achievements\n${achievements.trim()}` : '',
      `## Writing Guidelines\n- Tone: ${tone}\n- Structure: (1) Specific opening connecting my experience to ${company.trim()}, (2) Two concrete achievement highlights with metrics, (3) Brief closing.\n- Strict Rule: Never invent skills, metrics, or employment history not listed above. Avoid phrases like "I am writing to express my interest" or "hardworking team player."`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [roleTitle, company, achievements, jobFocus, tone]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter both target job role and company name before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="clb-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Target Job Role * — {tool.name}
          </label>
          <input id="clb-role" type="text" value={roleTitle} onChange={(e) => { setError(null); setRoleTitle(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="clb-comp" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Company Name *</label>
          <input id="clb-comp" type="text" value={company} onChange={(e) => { setError(null); setCompany(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="clb-ach" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Your Verified Achievements</label>
          <textarea id="clb-ach" rows={4} value={achievements} onChange={(e) => setAchievements(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor="clb-focus" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Key Job Description Priorities</label>
            <textarea id="clb-focus" rows={2} value={jobFocus} onChange={(e) => setJobFocus(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="clb-tone" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Writing Tone</label>
            <input id="clb-tone" type="text" value={tone} onChange={(e) => setTone(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="clb-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Cover Letter Prompt</label>
        <textarea id="clb-out" readOnly rows={9} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Cover Letter Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'cover-letter-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRoleTitle('');
            setCompany('');
            setAchievements('');
            setJobFocus('');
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
