import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

interface ShotExample {
  id: string;
  input: string;
  output: string;
}

export default function FewShotPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [instruction, setInstruction] = useState('Classify customer support tickets into Billing, Bug, or Feature Request and return JSON.');
  const [examples, setExamples] = useState<ShotExample[]>([
    { id: '1', input: 'I was charged twice on my Visa card this month.', output: '{"category": "Billing", "priority": "high"}' },
    { id: '2', input: 'Export CSV button throws a blank screen on Safari.', output: '{"category": "Bug", "priority": "high"}' },
  ]);
  const [finalQuery, setFinalQuery] = useState('Could you add keyboard shortcuts for switching tabs?');
  const [format, setFormat] = useState<'markdown' | 'xml' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    const validExamples = examples.filter((ex) => ex.input.trim() || ex.output.trim());
    if (!instruction.trim() && validExamples.length === 0) return '';

    if (format === 'json') {
      const messages = [
        ...(instruction.trim() ? [{ role: 'system', content: instruction.trim() }] : []),
        ...validExamples.flatMap((ex) => [
          { role: 'user', content: ex.input.trim() },
          { role: 'assistant', content: ex.output.trim() },
        ]),
        ...(finalQuery.trim() ? [{ role: 'user', content: finalQuery.trim() }] : []),
      ];
      return JSON.stringify(messages, null, 2);
    }

    if (format === 'xml') {
      const exBlock = validExamples
        .map(
          (ex, idx) =>
            `  <example index="${idx + 1}">\n    <input>${ex.input.trim()}</input>\n    <output>${ex.output.trim()}</output>\n  </example>`
        )
        .join('\n');
      return [
        `<instructions>\n${instruction.trim()}\n</instructions>`,
        validExamples.length ? `<examples>\n${exBlock}\n</examples>` : '',
        finalQuery.trim() ? `<query>\n${finalQuery.trim()}\n</query>` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
    }

    const exMarkdown = validExamples
      .map((ex, idx) => `### Example ${idx + 1}\nInput: ${ex.input.trim()}\nOutput: ${ex.output.trim()}`)
      .join('\n\n');

    return [
      instruction.trim() ? `# Instructions\n${instruction.trim()}` : '',
      exMarkdown ? `## Examples\n\n${exMarkdown}` : '',
      finalQuery.trim() ? `## New Input\nInput: ${finalQuery.trim()}\nOutput:` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [instruction, examples, finalQuery, format]);

  const handleCopy = async () => {
    if (!output) {
      setError('Add instructions or at least one example before copying.');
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['markdown', 'Markdown'],
              ['xml', 'XML (Claude)'],
              ['json', 'Messages JSON'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFormat(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                format === key
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setExamples((prev) => [...prev, { id: String(Date.now()), input: '', output: '' }])}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Example Pair
        </button>
      </div>

      <div>
        <label htmlFor="fs-inst" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          System Instruction — {tool.name}
        </label>
        <input
          id="fs-inst"
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="space-y-3">
        {examples.map((ex, idx) => (
          <div key={ex.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Example #{idx + 1}</span>
              {examples.length > 1 && (
                <button
                  type="button"
                  onClick={() => setExamples((prev) => prev.filter((item) => item.id !== ex.id))}
                  className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={ex.input}
                aria-label={`Example ${idx + 1} Input`}
                onChange={(e) =>
                  setExamples((prev) => prev.map((item) => (item.id === ex.id ? { ...item, input: e.target.value } : item)))
                }
                placeholder="Input example..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                value={ex.output}
                aria-label={`Example ${idx + 1} Output`}
                onChange={(e) =>
                  setExamples((prev) => prev.map((item) => (item.id === ex.id ? { ...item, output: e.target.value } : item)))
                }
                placeholder="Expected output..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="fs-query" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Final Test Input / Query
        </label>
        <input
          id="fs-query"
          type="text"
          value={finalQuery}
          onChange={(e) => setFinalQuery(e.target.value)}
          placeholder="New input for the AI to classify or transform..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="fs-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Few-Shot Prompt Output
        </label>
        <textarea
          id="fs-out"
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
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Few-Shot Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() =>
            downloadBlob(
              new Blob([output], { type: format === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8' }),
              format === 'json' ? 'few-shot-messages.json' : 'few-shot-prompt.txt'
            )
          }
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download
        </button>
        <button
          type="button"
          onClick={() => {
            setInstruction('');
            setExamples([{ id: String(Date.now()), input: '', output: '' }]);
            setFinalQuery('');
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
