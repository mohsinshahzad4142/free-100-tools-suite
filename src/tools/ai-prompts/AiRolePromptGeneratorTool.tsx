import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const PRESETS = [
  { label: 'Principal Engineer', persona: 'Principal Software Architect', level: 'Staff / 15+ years', rules: 'Prioritize maintainability, explicit failure modes, and zero unnecessary abstractions.', style: 'Concise technical specs with trade-off bullets' },
  { label: 'SEO Strategist', persona: 'Technical SEO Director', level: 'Principal Consultant', rules: 'Focus on search intent, crawlability, internal linking, and factual clarity.', style: 'Actionable checklist with priority tiers' },
  { label: 'Executive Editor', persona: 'Senior Editorial Director', level: '20+ years publishing', rules: 'Cut filler words, verify argument structure, and strengthen topic sentences.', style: 'Direct line-by-line critique followed by revised copy' },
];

export default function AiRolePromptGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [persona, setPersona] = useState('Principal Software Architect');
  const [expertiseLevel, setExpertiseLevel] = useState('Staff / 15+ years');
  const [rules, setRules] = useState('Prioritize maintainability, security boundaries, and clear edge-case handling. Never invent library APIs.');
  const [responseStyle, setResponseStyle] = useState('Direct, structured Markdown with concrete trade-offs');
  const [userTask, setUserTask] = useState('Review my authentication architecture for session replay and CSRF risks.');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!persona.trim()) return '';
    return [
      `# System Persona`,
      `You are a ${persona.trim()} (${expertiseLevel.trim() || 'Expert level'}).`,
      `## Operating Principles\n${rules.trim() || 'Provide accurate, well-reasoned answers.'}`,
      `## Communication & Response Style\n${responseStyle.trim() || 'Clear and structured.'}`,
      userTask.trim() ? `## Current Assignment\n${userTask.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [persona, expertiseLevel, rules, responseStyle, userTask]);

  const handleCopy = async () => {
    if (!output) {
      setError('Specify a persona title before copying.');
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

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">Load Role Preset:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setPersona(p.persona);
              setExpertiseLevel(p.level);
              setRules(p.rules);
              setResponseStyle(p.style);
              setError(null);
            }}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="arg-persona" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Role / Persona Title * — {tool.name}
          </label>
          <input
            id="arg-persona"
            type="text"
            value={persona}
            onChange={(e) => {
              setError(null);
              setPersona(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="arg-level" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Expertise Level
          </label>
          <input
            id="arg-level"
            type="text"
            value={expertiseLevel}
            onChange={(e) => setExpertiseLevel(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="arg-rules" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Strict Rules &amp; Guardrails
          </label>
          <textarea
            id="arg-rules"
            rows={3}
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="arg-style" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Response Style
          </label>
          <textarea
            id="arg-style"
            rows={3}
            value={responseStyle}
            onChange={(e) => setResponseStyle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="arg-task" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Task / Question (optional)
        </label>
        <input
          id="arg-task"
          type="text"
          value={userTask}
          onChange={(e) => setUserTask(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="arg-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Generated System Role Prompt
        </label>
        <textarea
          id="arg-out"
          readOnly
          rows={8}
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
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Role Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'role-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setPersona('');
            setExpertiseLevel('');
            setRules('');
            setResponseStyle('');
            setUserTask('');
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
