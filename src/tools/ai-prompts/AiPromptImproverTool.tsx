import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function AiPromptImproverTool({ tool }: { tool: ToolDefinition }) {
  const [rawPrompt, setRawPrompt] = useState('Write a landing page hero section for my bookkeeping app.');
  const [addReasoning, setAddReasoning] = useState(true);
  const [addEdgeCases, setAddEdgeCases] = useState(true);
  const [addConstraints, setAddConstraints] = useState(true);
  const [addSelfCheck, setAddSelfCheck] = useState(true);
  const [targetAudience, setTargetAudience] = useState('Freelancers and solo consultants');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const diagnostics = useMemo(() => {
    const trimmed = rawPrompt.trim();
    const checks = [
      { label: 'Clear Action Verb', ok: /^(write|create|build|analyze|summarize|generate|design|review|explain|compare|draft)/i.test(trimmed) },
      { label: 'Target Audience Defined', ok: targetAudience.trim().length > 0 || /for\s+\w+/i.test(trimmed) },
      { label: 'Output Format Specified', ok: /(table|json|markdown|bullet|list|sections|csv)/i.test(trimmed) },
      { label: 'Constraints Included', ok: trimmed.length > 80 || addConstraints },
    ];
    return checks;
  }, [rawPrompt, targetAudience, addConstraints]);

  const improvedPrompt = useMemo(() => {
    const base = rawPrompt.trim();
    if (!base) return '';
    const blocks: string[] = [
      `## Core Request\n${base}${targetAudience.trim() ? `\nTarget Audience: ${targetAudience.trim()}.` : ''}`,
    ];
    if (addReasoning) {
      blocks.push(
        `## Reasoning Approach\nBreak the task down step by step before producing the final output:\n1. Identify the core goal and reader intent.\n2. Outline the key structure and supporting arguments.\n3. Produce the polished final deliverable.`
      );
    }
    if (addConstraints) {
      blocks.push(
        `## Quality Constraints\n- Use concrete, specific language; eliminate generic filler or buzzwords.\n- Keep formatting scannable with clear headings and concise paragraphs.\n- Do not invent facts, statistics, or citations.`
      );
    }
    if (addEdgeCases) {
      blocks.push(
        `## Edge Cases & Clarification\n- If any requirement is ambiguous, briefly state your assumptions before the main answer.\n- Highlight common pitfalls or trade-offs where relevant.`
      );
    }
    if (addSelfCheck) {
      blocks.push(
        `## Pre-Output Verification\nBefore finalizing, verify that every requirement in the Core Request is satisfied and that the output is immediately actionable.`
      );
    }
    return blocks.join('\n\n');
  }, [rawPrompt, targetAudience, addReasoning, addEdgeCases, addConstraints, addSelfCheck]);

  const handleCopy = async () => {
    if (!improvedPrompt) {
      setError('Enter a raw prompt first to generate an improved version.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(improvedPrompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="api-raw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Raw Draft Prompt — {tool.name}
          </label>
          <textarea
            id="api-raw"
            rows={5}
            value={rawPrompt}
            onChange={(e) => {
              setError(null);
              setRawPrompt(e.target.value);
            }}
            placeholder="Paste a rough 1-sentence or unformatted prompt..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
          <div className="mt-3">
            <label htmlFor="api-audience" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Target Audience (optional)
            </label>
            <input
              id="api-audience"
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Engineering managers, B2B buyers"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Enhancement Rules
            </p>
            <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {[
                ['Step-by-step reasoning instructions', addReasoning, setAddReasoning],
                ['Anti-fluff & accuracy constraints', addConstraints, setAddConstraints],
                ['Edge-case & ambiguity handling', addEdgeCases, setAddEdgeCases],
                ['Self-verification checklist before output', addSelfCheck, setAddSelfCheck],
              ].map(([label, state, setter]) => (
                <label key={String(label)} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(state)}
                    onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)}
                    className="rounded accent-blue-600"
                  />
                  <span>{String(label)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Prompt Completeness Audit
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {diagnostics.map((d) => (
                <div key={d.label} className="flex items-center gap-1.5">
                  <span className={d.ok ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                    {d.ok ? 'OK' : 'Add'}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 truncate">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="api-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Enhanced Prompt Output
        </label>
        <textarea
          id="api-out"
          readOnly
          rows={11}
          value={improvedPrompt}
          placeholder="Your structured prompt will appear here..."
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
          {copied ? 'Copied Improved Prompt' : 'Copy Improved Prompt'}
        </button>
        <button
          type="button"
          disabled={!improvedPrompt}
          onClick={() => downloadBlob(new Blob([improvedPrompt], { type: 'text/plain;charset=utf-8' }), 'improved-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRawPrompt('');
            setTargetAudience('');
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
