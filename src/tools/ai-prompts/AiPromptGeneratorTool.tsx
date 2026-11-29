import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const TONES = ['Professional', 'Direct & Concise', 'Analytical', 'Friendly & Clear', 'Persuasive', 'Technical'] as const;
const FORMATS = ['Structured Markdown', 'Numbered Steps', 'Comparison Table', 'JSON Object', 'Executive Summary', 'Bullet Checklist'] as const;

export default function AiPromptGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [role, setRole] = useState('Senior Product Strategist');
  const [task, setTask] = useState('Create a 30-day onboarding improvement plan to raise week-1 user activation.');
  const [context, setContext] = useState('B2B SaaS analytics app for small marketing teams; current drop-off happens during CSV import.');
  const [constraints, setConstraints] = useState('Keep recommendations actionable, avoid paid ad tactics, and include 3 measurable KPIs.');
  const [tone, setTone] = useState<string>('Direct & Concise');
  const [outputFormat, setOutputFormat] = useState<string>('Structured Markdown');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatedPrompt = useMemo(() => {
    if (!task.trim()) return '';
    const sections: string[] = [];
    if (role.trim()) sections.push(`# Role\nAct as an experienced ${role.trim()}.`);
    sections.push(`# Objective\n${task.trim()}`);
    if (context.trim()) sections.push(`# Context\n${context.trim()}`);
    sections.push(
      `# Instructions & Constraints\n- Tone & Style: ${tone}\n- Output Format: ${outputFormat}${
        constraints.trim() ? `\n- Additional Constraints: ${constraints.trim()}` : ''
      }\n- If critical details are missing, state your assumptions clearly before answering.`
    );
    return sections.join('\n\n');
  }, [role, task, context, constraints, tone, outputFormat]);

  const handleCopy = async () => {
    if (!generatedPrompt) {
      setError('Enter a core task before copying the generated prompt.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(generatedPrompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!generatedPrompt) {
      setError('Enter a core task before downloading.');
      return;
    }
    setError(null);
    downloadBlob(new Blob([generatedPrompt], { type: 'text/plain;charset=utf-8' }), 'generated-prompt.txt');
  };

  return (
    <div className="space-y-5">
      <PromptNotice />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apg-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            AI Persona / Role — {tool.name}
          </label>
          <input
            id="apg-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Senior UX Researcher, Staff TypeScript Engineer"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="apg-tone" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Tone
            </label>
            <select
              id="apg-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="apg-format" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Output Format
            </label>
            <select
              id="apg-format"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="apg-task" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Primary Task / Objective *
        </label>
        <textarea
          id="apg-task"
          rows={3}
          value={task}
          onChange={(e) => {
            setError(null);
            setTask(e.target.value);
          }}
          placeholder="What exact deliverable do you want the AI model to produce?"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apg-context" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Background Context
          </label>
          <textarea
            id="apg-context"
            rows={3}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Audience, tech stack, product details, or background facts..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="apg-constraints" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Constraints &amp; Guardrails
          </label>
          <textarea
            id="apg-constraints"
            rows={3}
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder="Length limits, things to avoid, or verification requirements..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="apg-output" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Generated Prompt Preview (Ready for ChatGPT, Claude, or Gemini)
        </label>
        <textarea
          id="apg-output"
          readOnly
          rows={9}
          value={generatedPrompt}
          placeholder="Fill in the Primary Task field above to generate your structured prompt..."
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
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Prompt' : 'Copy Prompt'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRole('');
            setTask('');
            setContext('');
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
