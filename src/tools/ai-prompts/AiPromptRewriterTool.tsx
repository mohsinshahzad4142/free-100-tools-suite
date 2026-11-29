import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

type RewriteMode = 'clarity' | 'concise' | 'strict' | 'executive';

function rewritePromptText(raw: string, mode: RewriteMode): string {
  const clean = raw
    .trim()
    .replace(/\b(please|kindly|could you|can you|i want you to|hey|basically|just|maybe)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return '';
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1).replace(/[.?!]*$/, '.');

  if (mode === 'concise') {
    return `Task: ${capitalized}\nConstraints: Be direct, omit intro/outro filler, and use bullet points.`;
  }
  if (mode === 'strict') {
    return `STRICT SPECIFICATION:\n1. Primary Directive: ${capitalized}\n2. Verification Rule: Do not fabricate facts, APIs, or statistics. Write "Insufficient information" if data is missing.\n3. Format Rule: Return only the requested output with zero conversational preamble.`;
  }
  if (mode === 'executive') {
    return `Executive Brief Request:\n${capitalized}\n\nDeliverable Format:\n- Bottom-Line Summary (2 sentences max)\n- Key Recommendations (3-5 bullets)\n- Risks & Next Steps`;
  }
  return `Clear Objective:\n${capitalized}\n\nGuidance:\n- State key assumptions briefly upfront.\n- Organize the response with descriptive subheadings.\n- Support recommendations with concrete examples.`;
}

export default function AiPromptRewriterTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(
    'Hey could you please maybe write me a really good comparison of PostgreSQL and SQLite for a small web app and keep it simple?'
  );
  const [mode, setMode] = useState<RewriteMode>('clarity');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rewritten = useMemo(() => rewritePromptText(input, mode), [input, mode]);

  const handleCopy = async () => {
    if (!rewritten) {
      setError('Paste a prompt before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(rewritten);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice />

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
        {(
          [
            ['clarity', 'High Clarity'],
            ['concise', 'Ultra Concise'],
            ['strict', 'Strict Rules'],
            ['executive', 'Executive Brief'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === key
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apr-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Original Prompt — {tool.name}
          </label>
          <textarea
            id="apr-in"
            rows={8}
            value={input}
            onChange={(e) => {
              setError(null);
              setInput(e.target.value);
            }}
            placeholder="Paste a conversational or wordy prompt..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="apr-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Rewritten Prompt ({mode})
          </label>
          <textarea
            id="apr-out"
            readOnly
            rows={8}
            value={rewritten}
            placeholder="Your rewritten prompt will appear here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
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
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Rewritten Prompt'}
        </button>
        <button
          type="button"
          disabled={!rewritten}
          onClick={() => downloadBlob(new Blob([rewritten], { type: 'text/plain;charset=utf-8' }), 'rewritten-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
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
