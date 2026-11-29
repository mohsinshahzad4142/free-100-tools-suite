import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

type IntentType = 'how-to' | 'comparison' | 'listicle' | 'pillar-guide';

export default function BlogOutlineGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [topic, setTopic] = useState('Client-Side PDF Processing in Web Apps');
  const [keyword, setKeyword] = useState('browser pdf processing');
  const [audience, setAudience] = useState('Frontend engineers and SaaS founders');
  const [intent, setIntent] = useState<IntentType>('how-to');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const outline = useMemo(() => {
    const t = topic.trim();
    if (!t) return '';
    const kw = keyword.trim() || t.toLowerCase();

    const middleSections =
      intent === 'comparison'
        ? [
            `## 2. Side-by-Side Comparison Overview\n### Core Criteria & Evaluation Rubric\n### Feature & Performance Trade-offs`,
            `## 3. Deep Dive: Option A vs Option B\n### Pricing, Maintenance & Limits\n### Best Fit Scenarios`,
          ]
        : intent === 'listicle'
          ? [
              `## 2. Top Approaches & Tools for ${t}\n### Approach 1: Speed-First Workflow\n### Approach 2: Privacy-First Local Workflow\n### Approach 3: Enterprise Scale Option`,
              `## 3. How to Choose the Right Option\n### Decision Checklist by Team Size`,
            ]
          : intent === 'pillar-guide'
            ? [
                `## 2. Core Principles Behind ${t}\n### Architecture & Key Terminology\n### Common Misconceptions`,
                `## 3. Step-by-Step Implementation Framework\n### Phase 1: Setup & Requirements\n### Phase 2: Execution & Optimization\n### Phase 3: Verification & Monitoring`,
              ]
            : [
                `## 2. Prerequisites & Setup\n### What You Need Before Starting\n### Core Constraints to Watch`,
                `## 3. Step-by-Step Guide to ${t}\n### Step 1: Prepare Inputs & Environment\n### Step 2: Implement the Core Workflow\n### Step 3: Validate Output & Handle Edge Cases`,
              ];

    return [
      `# ${t}: Complete Guide for ${audience.trim() || 'Readers'}`,
      `Target Primary Keyword: ${kw}\nSearch Intent: ${intent}`,
      `## 1. Introduction\n### Hook: Why ${t} Matters Now\n### Quick Summary of What Readers Will Learn`,
      ...middleSections,
      `## 4. Common Pitfalls & Best Practices\n### Mistakes That Slow Down Results\n### Practical Checklist`,
      `## 5. Frequently Asked Questions (FAQ)\n### How long does ${t.toLowerCase()} take?\n### What are the main limitations?`,
      `## 6. Conclusion & Next Steps`,
    ].join('\n\n');
  }, [topic, keyword, audience, intent]);

  const handleCopy = async () => {
    if (!outline) {
      setError('Enter an article topic first.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(outline);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side SEO Outline Builder: Generates structured H1/H2/H3 Markdown outlines locally from your topic, keyword, and search intent—ready to edit or paste into an AI writer." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bog-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Article Topic * — {tool.name}
          </label>
          <input id="bog-topic" type="text" value={topic} onChange={(e) => { setError(null); setTopic(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="bog-kw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Primary SEO Keyword</label>
          <input id="bog-kw" type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bog-aud" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Target Audience</label>
          <input id="bog-aud" type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="bog-intent" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Article Format</label>
          <select id="bog-intent" value={intent} onChange={(e) => setIntent(e.target.value as IntentType)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            <option value="how-to">How-To Tutorial</option>
            <option value="comparison">Comparison / Versus</option>
            <option value="listicle">Curated Listicle</option>
            <option value="pillar-guide">Comprehensive Pillar Guide</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="bog-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated H2/H3 Outline (Markdown)</label>
        <textarea id="bog-out" readOnly rows={13} value={outline} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Outline'}
        </button>
        <button
          type="button"
          disabled={!outline}
          onClick={() => downloadBlob(new Blob([outline], { type: 'text/markdown;charset=utf-8' }), 'blog-outline.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setTopic('');
            setKeyword('');
            setAudience('');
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
