import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const DEFAULT_TEMPLATE = `Act as a {{role}} specializing in {{industry}}.
Draft a {{deliverable}} aimed at {{audience}}.
Keep the tone {{tone}} and cap the length at {{word_limit}} words.`;

export default function PromptTemplateBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [values, setValues] = useState<Record<string, string>>({
    role: 'B2B Copywriter',
    industry: 'Developer Tools',
    deliverable: 'product launch announcement email',
    audience: 'engineering leads',
    tone: 'clear and technical',
    word_limit: '250',
  });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const variables = useMemo(() => {
    const matches = [...template.matchAll(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g)].map((m) => m[1]);
    return Array.from(new Set(matches));
  }, [template]);

  const compiled = useMemo(() => {
    if (!template.trim()) return '';
    return template.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_, key: string) => {
      const val = values[key];
      return val && val.trim() ? val.trim() : `{{${key}}}`;
    });
  }, [template, values]);

  const handleCopy = async () => {
    if (!compiled.trim()) {
      setError('Add template text before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(compiled);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Template Engine: Use {{variable_name}} placeholders inside your prompt template. Variables are detected automatically in your browser so you can reuse and fill templates fast." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="ptb-tpl" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Template with {'{{variables}}'} — {tool.name}
            </label>
            <button
              type="button"
              onClick={() => setTemplate((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : '\n'}Include {{extra_requirement}}.`)}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              + Insert Variable
            </button>
          </div>
          <textarea
            id="ptb-tpl"
            rows={7}
            value={template}
            onChange={(e) => {
              setError(null);
              setTemplate(e.target.value);
            }}
            placeholder="Write your prompt using {{variable}} placeholders..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Detected Variables ({variables.length})
          </p>
          {variables.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {variables.map((v) => (
                <div key={v}>
                  <label htmlFor={`var-${v}`} className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1">
                    {v}
                  </label>
                  <input
                    id={`var-${v}`}
                    type="text"
                    value={values[v] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [v]: e.target.value }))}
                    placeholder={`Value for ${v}`}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Wrap any keyword in double curly braces like {'{{topic}}'} to turn it into an editable field.
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="ptb-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Filled Prompt Preview
        </label>
        <textarea
          id="ptb-out"
          readOnly
          rows={6}
          value={compiled}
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
          {copied ? 'Copied' : 'Copy Filled Prompt'}
        </button>
        <button
          type="button"
          disabled={!compiled}
          onClick={() => downloadBlob(new Blob([compiled], { type: 'text/plain;charset=utf-8' }), 'filled-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setTemplate('');
            setValues({});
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
