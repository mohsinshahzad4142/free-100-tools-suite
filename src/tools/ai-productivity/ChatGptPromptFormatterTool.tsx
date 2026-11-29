import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function ChatGptPromptFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [systemPersona, setSystemPersona] = useState('You are a senior SaaS growth analyst. Provide concise, data-driven answers.');
  const [taskGoal, setTaskGoal] = useState('Audit this onboarding funnel and list the top 3 friction points.');
  const [contextData, setContextData] = useState('Signups: 1,200/wk | Verified Email: 74% | First Project Created: 38% | Day-7 Active: 19%');
  const [outputRules, setOutputRules] = useState('- Use Markdown headings\n- Include a Priority Table (Impact vs Effort)\n- End with 3 concrete experiment hypotheses');
  const [viewMode, setViewMode] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatted = useMemo(() => {
    if (!taskGoal.trim() && !systemPersona.trim()) return '';
    if (viewMode === 'json') {
      const userContent = [
        taskGoal.trim() ? `## Task\n${taskGoal.trim()}` : '',
        contextData.trim() ? `## Context\n${contextData.trim()}` : '',
        outputRules.trim() ? `## Output Rules\n${outputRules.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      return JSON.stringify(
        [
          ...(systemPersona.trim() ? [{ role: 'system', content: systemPersona.trim() }] : []),
          { role: 'user', content: userContent },
        ],
        null,
        2
      );
    }

    return [
      systemPersona.trim() ? `# System Instructions\n${systemPersona.trim()}` : '',
      taskGoal.trim() ? `# Task\n${taskGoal.trim()}` : '',
      contextData.trim() ? `# Context / Input Data\n\`\`\`text\n${contextData.trim()}\n\`\`\`` : '',
      outputRules.trim() ? `# Output Requirements\n${outputRules.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [systemPersona, taskGoal, contextData, outputRules, viewMode]);

  const handleCopy = async () => {
    if (!formatted) {
      setError('Enter a system instruction or task before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(formatted);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Formatter: Structures System and User instructions in clean Markdown or ChatGPT API-style JSON messages—ready to paste directly into ChatGPT or Custom GPTs." />

      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(
          [
            ['markdown', 'Markdown Prompt (Paste in ChatGPT)'],
            ['json', 'System/User JSON Array'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setViewMode(k)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              viewMode === k ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <label htmlFor="cgpt-sys" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              System Role / Custom Instructions — {tool.name}
            </label>
            <textarea id="cgpt-sys" rows={2} value={systemPersona} onChange={(e) => setSystemPersona(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cgpt-task" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              User Task
            </label>
            <textarea id="cgpt-task" rows={3} value={taskGoal} onChange={(e) => { setError(null); setTaskGoal(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cgpt-ctx" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Context / Reference Data
            </label>
            <textarea id="cgpt-ctx" rows={3} value={contextData} onChange={(e) => setContextData(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cgpt-rules" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Output Format Rules
            </label>
            <textarea id="cgpt-rules" rows={3} value={outputRules} onChange={(e) => setOutputRules(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
        </div>

        <div>
          <label htmlFor="cgpt-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Formatted ChatGPT Output
          </label>
          <textarea
            id="cgpt-out"
            readOnly
            rows={17}
            value={formatted}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none"
          />
        </div>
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
          {copied ? 'Copied' : 'Copy Formatted Prompt'}
        </button>
        <button
          type="button"
          disabled={!formatted}
          onClick={() => downloadBlob(new Blob([formatted], { type: 'text/plain;charset=utf-8' }), viewMode === 'json' ? 'chatgpt-messages.json' : 'chatgpt-prompt.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download
        </button>
        <button
          type="button"
          onClick={() => {
            setSystemPersona('');
            setTaskGoal('');
            setContextData('');
            setOutputRules('');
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
