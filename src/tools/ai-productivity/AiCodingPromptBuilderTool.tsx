import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const STACKS = ['TypeScript + React 19', 'Node.js + Express + PostgreSQL', 'Python + FastAPI', 'Go HTTP Service', 'Next.js App Router', 'SQL / Query Optimization'] as const;

export default function AiCodingPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [stack, setStack] = useState<string>('TypeScript + React 19');
  const [task, setTask] = useState('Implement a debounced search hook with AbortController cancellation and strict error handling.');
  const [architecture, setArchitecture] = useState('Functional TypeScript, zero external dependencies, explicit return types, clean cleanup on unmount.');
  const [errorHandling, setErrorHandling] = useState('Handle aborted requests silently, distinguish network vs 4xx/5xx errors, and expose typed error states.');
  const [tests, setTests] = useState('Include Vitest unit tests covering rapid typing cancellation and error recovery.');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!task.trim()) return '';
    return [
      `# Engineering Implementation Request`,
      `**Tech Stack:** ${stack}`,
      `## Task\n${task.trim()}`,
      architecture.trim() ? `## Architecture & Code Standards\n${architecture.trim()}` : '',
      errorHandling.trim() ? `## Error Handling & Edge Cases\n${errorHandling.trim()}` : '',
      tests.trim() ? `## Testing Requirements\n${tests.trim()}` : '',
      `## Deliverable Rules\n- Provide complete, runnable code with imports—no "// TODO" placeholders.\n- Verify all types and briefly explain key design trade-offs.`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [stack, task, architecture, errorHandling, tests]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter the coding task before copying.');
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

      <div>
        <label htmlFor="acp-stack" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Language / Framework — {tool.name}
        </label>
        <select id="acp-stack" value={stack} onChange={(e) => setStack(e.target.value)} className="w-full sm:w-80 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
          {STACKS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="acp-task" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Feature / Refactor / Bug Fix Description *</label>
        <textarea id="acp-task" rows={3} value={task} onChange={(e) => { setError(null); setTask(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="acp-arch" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Architecture Rules</label>
          <textarea id="acp-arch" rows={3} value={architecture} onChange={(e) => setArchitecture(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="acp-err" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Error Handling</label>
          <textarea id="acp-err" rows={3} value={errorHandling} onChange={(e) => setErrorHandling(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="acp-test" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Test Requirements</label>
          <textarea id="acp-test" rows={3} value={tests} onChange={(e) => setTests(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="acp-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Coding Spec Prompt</label>
        <textarea id="acp-out" readOnly rows={10} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Coding Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/markdown;charset=utf-8' }), 'coding-prompt.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setTask('');
            setArchitecture('');
            setErrorHandling('');
            setTests('');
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
