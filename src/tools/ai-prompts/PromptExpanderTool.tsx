import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const DOMAINS = ['Product & Strategy', 'Software Engineering', 'Marketing & Growth', 'Education & Training', 'Operations & SOPs'] as const;

export default function PromptExpanderTool({ tool }: { tool: ToolDefinition }) {
  const [seedIdea, setSeedIdea] = useState('Build a weekly customer churn audit workflow');
  const [domain, setDomain] = useState<string>('Product & Strategy');
  const [depth, setDepth] = useState<'standard' | 'comprehensive'>('comprehensive');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const expanded = useMemo(() => {
    const idea = seedIdea.trim();
    if (!idea) return '';
    const sections = [
      `# Comprehensive Specification: ${idea}`,
      `## 1. Domain & Expert Role\nOperate as a principal specialist in ${domain}. Prioritize practical accuracy, clarity, and real-world constraints.`,
      `## 2. Primary Goal\nTransform the following concept into a complete, ready-to-execute deliverable:\n"${idea}"`,
      `## 3. Required Deliverables\n- Executive Overview: Scope, intended user, and measurable success criteria.\n- Step-by-Step Blueprint: Sequenced phases with concrete actions.\n- Inputs & Dependencies: Tools, data, or prerequisites needed before starting.\n- Edge Cases & Risk Mitigation: Top 3 failure modes and how to prevent them.`,
    ];
    if (depth === 'comprehensive') {
      sections.push(
        `## 4. Quality Checklist & Examples\n- Include at least one concrete worked example.\n- Present timelines or metrics in a clean Markdown table.\n- End with the top 3 immediate next actions.`
      );
    }
    sections.push(
      `## ${depth === 'comprehensive' ? '5' : '4'}. Assumptions Policy\nIf key context (budget, team size, or tooling) is omitted, explicitly list reasonable assumptions at the top of your response.`
    );
    return sections.join('\n\n');
  }, [seedIdea, domain, depth]);

  const handleCopy = async () => {
    if (!expanded) {
      setError('Enter a short idea before copying the expanded prompt.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(expanded);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="pe-idea" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            One-Line Idea — {tool.name}
          </label>
          <input
            id="pe-idea"
            type="text"
            value={seedIdea}
            onChange={(e) => {
              setError(null);
              setSeedIdea(e.target.value);
            }}
            placeholder="e.g. Launch a referral newsletter program"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="pe-domain" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Domain Focus
          </label>
          <select
            id="pe-domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            {DOMAINS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Expansion Depth:</span>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['standard', 'comprehensive'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDepth(d)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                depth === d
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="pe-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Expanded Multi-Section Prompt
        </label>
        <textarea
          id="pe-out"
          readOnly
          rows={12}
          value={expanded}
          placeholder="Enter a short idea above to generate a structured multi-section prompt..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
        />
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Expanded Prompt'}
        </button>
        <button
          type="button"
          disabled={!expanded}
          onClick={() => downloadBlob(new Blob([expanded], { type: 'text/plain;charset=utf-8' }), 'expanded-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setSeedIdea('');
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
