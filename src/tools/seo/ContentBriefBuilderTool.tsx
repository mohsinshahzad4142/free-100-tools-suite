import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

export default function ContentBriefBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [keyword, setKeyword] = useState('client-side image compression');
  const [intent, setIntent] = useState('Informational / Tutorial');
  const [wordTarget, setWordTarget] = useState('1600');
  const [audience, setAudience] = useState('Web developers & performance engineers');
  const [h2List, setH2List] = useState('Why Browser-Based Compression Matters\nHow HTML5 Canvas Re-Encodes JPEG and WebP\nBenchmarks: Quality Slider vs File Size\nPrivacy & Zero-Upload Architecture\nFAQ');
  const [nlpTerms, setNlpTerms] = useState('canvas.toBlob, WebP quality, Core Web Vitals, LCP, lossless PNG, EXIF stripping, client-side memory');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const markdown = useMemo(() => {
    if (!keyword.trim()) return '';
    const h2s = h2List.split('\n').map((s) => s.trim()).filter(Boolean).map((h, i) => `${i + 1}. ## ${h}`).join('\n');
    const terms = nlpTerms.split(',').map((s) => s.trim()).filter(Boolean).map((t) => `- ${t}`).join('\n');
    return [
      `# SEO Content Brief: ${keyword.trim()}`,
      `**Primary Keyword:** ${keyword.trim()}\n**Search Intent:** ${intent}\n**Target Reader:** ${audience.trim() || 'General audience'}\n**Target Word Count:** ${wordTarget || '1500'} words`,
      h2s ? `## Recommended H2 Outline\n${h2s}` : '',
      terms ? `## Semantic / NLP Terms to Cover Naturally\n${terms}` : '',
      `## Editorial Checklist\n- Answer the core query in the first 100 words.\n- Include original data, examples, or screenshots.\n- Add 2–3 internal links and descriptive alt text.`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [keyword, intent, wordTarget, audience, h2List, nlpTerms]);

  const handleCopy = async () => {
    if (!markdown) {
      setError('Enter a target keyword before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(markdown);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2">
          <label htmlFor="cbb-kw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Target Keyword * — {tool.name}
          </label>
          <input id="cbb-kw" type="text" value={keyword} onChange={(e) => { setError(null); setKeyword(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="cbb-int" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Search Intent</label>
          <select id="cbb-int" value={intent} onChange={(e) => setIntent(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm">
            <option>Informational / Tutorial</option>
            <option>Commercial Investigation</option>
            <option>Comparison / Review</option>
            <option>Transactional / Tool Page</option>
          </select>
        </div>
        <div>
          <label htmlFor="cbb-wc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Word Count Goal</label>
          <input id="cbb-wc" type="number" min={200} max={10000} value={wordTarget} onChange={(e) => setWordTarget(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono tabular-nums text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="cbb-aud" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Target Audience</label>
        <input id="cbb-aud" type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cbb-h2" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">H2 Sections (One per line)</label>
          <textarea id="cbb-h2" rows={5} value={h2List} onChange={(e) => setH2List(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="cbb-nlp" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">NLP / Semantic Terms (Comma separated)</label>
          <textarea id="cbb-nlp" rows={5} value={nlpTerms} onChange={(e) => setNlpTerms(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="cbb-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Markdown Brief Output</label>
        <textarea id="cbb-out" readOnly rows={11} value={markdown} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied Brief' : 'Copy Markdown'}
        </button>
        <button
          type="button"
          disabled={!markdown}
          onClick={() => downloadBlob(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), 'seo-content-brief.md')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .MD
        </button>
        <button
          type="button"
          onClick={() => {
            setKeyword('');
            setH2List('');
            setNlpTerms('');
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
