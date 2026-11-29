import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function ClaudePromptFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [role, setRole] = useState('You are a staff technical editor specializing in clear API documentation.');
  const [context, setContext] = useState('Our audience consists of backend developers integrating our webhook verification SDK for the first time.');
  const [instructions, setInstructions] = useState('1. Identify any unclear error messages in the draft.\n2. Rewrite the quickstart steps for clarity.\n3. Keep code snippets accurate.');
  const [examples, setExamples] = useState('Bad: "Pass secret."\nGood: "Pass your signing secret from Dashboard > Webhooks."');
  const [outputFormat, setOutputFormat] = useState('Provide a <critique> section followed by a <revised_doc> section.');
  const [thinkingTag, setThinkingTag] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const xmlOutput = useMemo(() => {
    if (!instructions.trim() && !context.trim()) return '';
    return [
      role.trim() ? `<role>\n${role.trim()}\n</role>` : '',
      context.trim() ? `<context>\n${context.trim()}\n</context>` : '',
      instructions.trim() ? `<instructions>\n${instructions.trim()}\n</instructions>` : '',
      examples.trim() ? `<examples>\n${examples.trim()}\n</examples>` : '',
      outputFormat.trim() ? `<output_format>\n${outputFormat.trim()}\n</output_format>` : '',
      thinkingTag ? `<thinking_guidance>\nReason carefully inside <thinking> tags before writing your final answer.\n</thinking_guidance>` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [role, context, instructions, examples, outputFormat, thinkingTag]);

  const handleCopy = async () => {
    if (!xmlOutput) {
      setError('Enter context or instructions before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(xmlOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side XML Prompt Formatter: Wraps your role, context, instructions, and examples in clean XML tags optimized for Anthropic Claude." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <label htmlFor="cl-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              &lt;role&gt; — {tool.name}
            </label>
            <input id="cl-role" type="text" value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cl-ctx" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              &lt;context&gt;
            </label>
            <textarea id="cl-ctx" rows={3} value={context} onChange={(e) => { setError(null); setContext(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cl-inst" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              &lt;instructions&gt;
            </label>
            <textarea id="cl-inst" rows={3} value={instructions} onChange={(e) => { setError(null); setInstructions(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cl-ex" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              &lt;examples&gt; (optional)
            </label>
            <textarea id="cl-ex" rows={2} value={examples} onChange={(e) => setExamples(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="cl-outfmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              &lt;output_format&gt;
            </label>
            <input id="cl-outfmt" type="text" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={thinkingTag} onChange={(e) => setThinkingTag(e.target.checked)} className="rounded accent-blue-600" />
            Include &lt;thinking_guidance&gt; scratchpad directive
          </label>
        </div>

        <div>
          <label htmlFor="cl-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Formatted XML Prompt
          </label>
          <textarea
            id="cl-out"
            readOnly
            rows={19}
            value={xmlOutput}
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
          {copied ? 'Copied XML Prompt' : 'Copy XML Prompt'}
        </button>
        <button
          type="button"
          disabled={!xmlOutput}
          onClick={() => downloadBlob(new Blob([xmlOutput], { type: 'text/plain;charset=utf-8' }), 'claude-xml-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRole('');
            setContext('');
            setInstructions('');
            setExamples('');
            setOutputFormat('');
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
