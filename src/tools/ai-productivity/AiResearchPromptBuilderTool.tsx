import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function AiResearchPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [topic, setTopic] = useState('Total Cost of Ownership: Managed Serverless Postgres vs Self-Hosted VPS for mid-traffic SaaS');
  const [sources, setSources] = useState('Prioritize official cloud pricing docs, independent engineering benchmarks (2024–2026), and peer-reviewed or primary case studies.');
  const [citationFormat, setCitationFormat] = useState('Inline numbered citations [1], [2] with source URLs and publication dates');
  const [synthesis, setSynthesis] = useState('Executive Summary -> Quantitative Comparison Table -> Trade-offs & Bottlenecks -> Recommendation Matrix');
  const [flagUncertainty, setFlagUncertainty] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!topic.trim()) return '';
    return [
      `# Deep Research & Synthesis Brief`,
      `**Research Question:** ${topic.trim()}`,
      sources.trim() ? `## Source Quality Criteria\n${sources.trim()}` : '',
      citationFormat.trim() ? `## Citation Rules\n- Format: ${citationFormat.trim()}` : '',
      synthesis.trim() ? `## Required Synthesis Structure\n${synthesis.trim()}` : '',
      flagUncertainty
        ? `## Epistemic Guardrails\n- Explicitly separate verified primary data from estimates.\n- Flag conflicting evidence across sources instead of averaging them silently.\n- Never fabricate URLs or citation titles.`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [topic, sources, citationFormat, synthesis, flagUncertainty]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a research topic before copying.');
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
        <label htmlFor="arp-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Research Topic or Hypothesis * — {tool.name}
        </label>
        <input id="arp-topic" type="text" value={topic} onChange={(e) => { setError(null); setTopic(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="arp-src" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Source Criteria</label>
          <textarea id="arp-src" rows={3} value={sources} onChange={(e) => setSources(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="arp-syn" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Synthesis Outline</label>
          <textarea id="arp-syn" rows={3} value={synthesis} onChange={(e) => setSynthesis(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="arp-cit" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Citation Format</label>
        <input id="arp-cit" type="text" value={citationFormat} onChange={(e) => setCitationFormat(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
        <input type="checkbox" checked={flagUncertainty} onChange={(e) => setFlagUncertainty(e.target.checked)} className="rounded accent-blue-600" />
        Include anti-hallucination &amp; conflicting-evidence guardrails
      </label>

      <div>
        <label htmlFor="arp-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Research Prompt</label>
        <textarea id="arp-out" readOnly rows={9} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Research Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/markdown;charset=utf-8' }), 'research-prompt.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setTopic('');
            setSources('');
            setSynthesis('');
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
