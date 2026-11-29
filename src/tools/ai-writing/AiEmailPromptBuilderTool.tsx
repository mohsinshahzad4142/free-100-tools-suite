import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

type EmailType = 'cold-outreach' | 'follow-up' | 'apology' | 'announcement';

const EMAIL_PRESETS: Record<EmailType, { label: string; context: string; cta: string }> = {
  'cold-outreach': {
    label: 'Cold Outreach',
    context: 'Reaching out to a VP of Operations about cutting manual invoice reconciliation time by 40%.',
    cta: 'Ask for a 15-minute intro call next Tuesday or Thursday.',
  },
  'follow-up': {
    label: 'Follow-Up',
    context: 'Sent product pricing proposal 5 days ago after a positive discovery call with zero reply yet.',
    cta: 'Invite a quick yes/no or schedule a 10-minute Q&A.',
  },
  apology: {
    label: 'Customer Apology',
    context: 'Experienced a 22-minute EU webhook outage affecting 300 workspaces; root cause patched and verified.',
    cta: 'Share status report link and direct support contact.',
  },
  announcement: {
    label: 'Product Announcement',
    context: 'Launching offline PDF splitting and automated CSV exports at no extra plan cost.',
    cta: 'Try the new tools now from your dashboard.',
  },
};

export default function AiEmailPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [emailType, setEmailType] = useState<EmailType>('cold-outreach');
  const [recipient, setRecipient] = useState('Operations Directors at 50–200 person logistics companies');
  const [context, setContext] = useState(EMAIL_PRESETS['cold-outreach'].context);
  const [cta, setCta] = useState(EMAIL_PRESETS['cold-outreach'].cta);
  const [tone, setTone] = useState('Warm, respectful, and concise');
  const [maxWords, setMaxWords] = useState('140');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!context.trim()) return '';
    return [
      `# Email Writing Prompt (${EMAIL_PRESETS[emailType].label})`,
      `Write 2 subject-line options and 1 complete email draft tailored for: ${recipient.trim() || 'the recipient'}.`,
      `## Scenario Context\n${context.trim()}`,
      `## Email Requirements\n- Call to Action: ${cta.trim() || 'Clear next step'}\n- Tone: ${tone}\n- Length Cap: Under ${maxWords || '150'} words\n- Style Rules: Lead with relevance in sentence 1, avoid spam trigger clichés, and keep paragraphs 1–2 sentences long.`,
    ].join('\n\n');
  }, [emailType, recipient, context, cta, tone, maxWords]);

  const handleCopy = async () => {
    if (!output) {
      setError('Describe the email scenario before copying.');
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

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
        {(Object.keys(EMAIL_PRESETS) as EmailType[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setEmailType(key);
              setContext(EMAIL_PRESETS[key].context);
              setCta(EMAIL_PRESETS[key].cta);
              setError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              emailType === key ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {EMAIL_PRESETS[key].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="aep-rec" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Recipient Role / Audience — {tool.name}
          </label>
          <input id="aep-rec" type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="aep-words" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Max Words</label>
          <input id="aep-words" type="number" min={40} max={600} value={maxWords} onChange={(e) => setMaxWords(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono tabular-nums text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="aep-ctx" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Scenario &amp; Key Points *</label>
          <textarea id="aep-ctx" rows={3} value={context} onChange={(e) => { setError(null); setContext(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor="aep-cta" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Desired Call-to-Action</label>
            <input id="aep-cta" type="text" value={cta} onChange={(e) => setCta(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="aep-tone" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tone</label>
            <input id="aep-tone" type="text" value={tone} onChange={(e) => setTone(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="aep-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Email Prompt</label>
        <textarea id="aep-out" readOnly rows={8} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Email Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'email-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setRecipient('');
            setContext('');
            setCta('');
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
