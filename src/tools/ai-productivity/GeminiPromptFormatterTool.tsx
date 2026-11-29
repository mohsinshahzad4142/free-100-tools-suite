import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const INPUT_MODES = ['Text + Documents', 'Image / Screenshot Analysis', 'Audio / Video Transcript', 'Codebase / Multi-File'] as const;

export default function GeminiPromptFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [modality, setModality] = useState<string>('Image / Screenshot Analysis');
  const [persona, setPersona] = useState('Senior UI/UX Accessibility Auditor');
  const [attachmentNote, setAttachmentNote] = useState('[Attached: checkout-mobile-screenshot.png]');
  const [objective, setObjective] = useState('Inspect the attached interface for WCAG AA contrast issues, cramped touch targets, and confusing form labels.');
  const [schemaHint, setSchemaHint] = useState('Return a prioritized table with columns: Element, Issue, Severity (High/Med/Low), and Exact Fix.');
  const [groundingRule, setGroundingRule] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!objective.trim()) return '';
    return [
      `**System Role:** ${persona.trim() || 'Expert Assistant'}`,
      `**Input Modality:** ${modality}`,
      attachmentNote.trim() ? `**Referenced Media / Files:** ${attachmentNote.trim()}` : '',
      `**Task Objective:**\n${objective.trim()}`,
      schemaHint.trim() ? `**Output Structure:**\n${schemaHint.trim()}` : '',
      groundingRule
        ? `**Grounding Constraint:**\nBase every observation strictly on the provided input/media. If a detail is unreadable or absent, state "Not visible in provided input" instead of guessing.`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [modality, persona, attachmentNote, objective, schemaHint, groundingRule]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a task objective before copying.');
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
      <PromptNotice message="100% Client-Side Gemini Prompt Formatter: Organizes multimodal references, grounding rules, and structured output constraints ready to paste into Google Gemini." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="gm-mod" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Input Modality — {tool.name}
          </label>
          <select id="gm-mod" value={modality} onChange={(e) => setModality(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            {INPUT_MODES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="gm-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Role / Persona
          </label>
          <input id="gm-role" type="text" value={persona} onChange={(e) => setPersona(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="gm-att" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Media / File Reference Note
        </label>
        <input id="gm-att" type="text" value={attachmentNote} onChange={(e) => setAttachmentNote(e.target.value)} placeholder="e.g. [Attached: Q4-financials.pdf and chart.png]" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="gm-obj" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Primary Task Objective *
          </label>
          <textarea id="gm-obj" rows={4} value={objective} onChange={(e) => { setError(null); setObjective(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="gm-schema" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Output Format / Schema
          </label>
          <textarea id="gm-schema" rows={4} value={schemaHint} onChange={(e) => setSchemaHint(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
        <input type="checkbox" checked={groundingRule} onChange={(e) => setGroundingRule(e.target.checked)} className="rounded accent-blue-600" />
        Enforce strict input-grounding (do not guess unreadable media details)
      </label>

      <div>
        <label htmlFor="gm-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Formatted Gemini Prompt
        </label>
        <textarea id="gm-out" readOnly rows={9} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Gemini Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'gemini-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setAttachmentNote('');
            setObjective('');
            setSchemaHint('');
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
