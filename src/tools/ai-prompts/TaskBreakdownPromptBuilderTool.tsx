import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function TaskBreakdownPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [goal, setGoal] = useState('Migrate a legacy REST API to typed OpenAPI endpoints with zero client downtime');
  const [stepsCount, setStepsCount] = useState('5');
  const [includeRisks, setIncludeRisks] = useState(true);
  const [includeVerification, setIncludeVerification] = useState(true);
  const [constraints, setConstraints] = useState('Solo engineer, 2-week sprint window, existing PostgreSQL database');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!goal.trim()) return '';
    return [
      `# Step-by-Step Task Breakdown Request`,
      `Goal: ${goal.trim()}`,
      constraints.trim() ? `Constraints & Context: ${constraints.trim()}` : '',
      `## Reasoning Instructions\nWork through this objective sequentially before presenting the final plan:\n1. Decompose the goal into ${stepsCount || '5'} logical phases in strict dependency order.\n2. For each phase, define: objective, concrete sub-tasks, inputs needed, and definition of done.${
        includeRisks ? '\n3. Identify the top bottleneck or risk per phase and provide a mitigation step.' : ''
      }${
        includeVerification ? '\n4. Add a verification check after each phase before moving to the next.' : ''
      }`,
      `## Output Format\nPresent the plan as numbered phases with clear checklists and an estimated effort split (%).`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [goal, stepsCount, includeRisks, includeVerification, constraints]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a goal before copying.');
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

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="sm:col-span-3">
          <label htmlFor="tb-goal" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Project or Problem Goal * — {tool.name}
          </label>
          <input
            id="tb-goal"
            type="text"
            value={goal}
            onChange={(e) => {
              setError(null);
              setGoal(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="tb-steps" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Phases
          </label>
          <select
            id="tb-steps"
            value={stepsCount}
            onChange={(e) => setStepsCount(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm font-mono tabular-nums"
          >
            {['3', '4', '5', '6', '8'].map((n) => (
              <option key={n} value={n}>{n} Phases</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="tb-constraints" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Resources, Timeline &amp; Constraints
        </label>
        <input
          id="tb-constraints"
          type="text"
          value={constraints}
          onChange={(e) => setConstraints(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-5 text-xs text-slate-700 dark:text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={includeRisks} onChange={(e) => setIncludeRisks(e.target.checked)} className="rounded accent-blue-600" />
          Include risk &amp; bottleneck mitigation per phase
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={includeVerification} onChange={(e) => setIncludeVerification(e.target.checked)} className="rounded accent-blue-600" />
          Include step-by-step verification gates
        </label>
      </div>

      <div>
        <label htmlFor="tb-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Chain-of-Thought Breakdown Prompt
        </label>
        <textarea
          id="tb-out"
          readOnly
          rows={10}
          value={output}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none"
        />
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
          {copied ? 'Copied' : 'Copy Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'task-breakdown-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setGoal('');
            setConstraints('');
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
