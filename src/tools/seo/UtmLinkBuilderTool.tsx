import { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

export default function UtmLinkBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [baseUrl, setBaseUrl] = useState('https://example.com/landing-page');
  const [source, setSource] = useState('newsletter');
  const [medium, setMedium] = useState('email');
  const [campaign, setCampaign] = useState('spring_launch_2026');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('hero_cta');
  const [lowercaseParams, setLowercaseParams] = useState(true);
  const [copied, setCopied] = useState(false);

  const result = useMemo<{ ok: true; url: string } | { ok: false; error: string }>(() => {
    const raw = baseUrl.trim();
    if (!raw) {
      return { ok: false, error: 'Enter a destination URL starting with https:// or http://.' };
    }
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const u = new URL(normalized);
      const clean = (val: string) => {
        const trimmed = val.trim();
        return lowercaseParams ? trimmed.toLowerCase().replace(/\s+/g, '_') : trimmed;
      };

      const s = clean(source);
      const m = clean(medium);
      const c = clean(campaign);
      const t = clean(term);
      const cnt = clean(content);

      if (!s || !m || !c) {
        return { ok: false, error: 'utm_source, utm_medium, and utm_campaign are required for valid campaign tracking.' };
      }

      u.searchParams.set('utm_source', s);
      u.searchParams.set('utm_medium', m);
      u.searchParams.set('utm_campaign', c);
      if (t) u.searchParams.set('utm_term', t);
      if (cnt) u.searchParams.set('utm_content', cnt);

      return { ok: true, url: u.toString() };
    } catch {
      return { ok: false, error: 'Invalid base URL format. Check domain and path syntax.' };
    }
  }, [baseUrl, source, medium, campaign, term, content, lowercaseParams]);

  const handleCopy = async () => {
    if (!result.ok) return;
    const ok = await copyToClipboard(result.url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="utm-url" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Website URL * — {tool.name}
          </label>
          <input id="utm-url" type="url" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://example.com/pricing" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="utm-src" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Source (utm_source) *</label>
          <input id="utm-src" type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="google, linkedin, newsletter" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="utm-med" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Medium (utm_medium) *</label>
          <input id="utm-med" type="text" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="cpc, email, social" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="utm-camp" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Name (utm_campaign) *</label>
          <input id="utm-camp" type="text" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="q2_promo" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="utm-term" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Term (utm_term)</label>
          <input id="utm-term" type="text" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="optional keyword" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="utm-cnt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Content (utm_content)</label>
          <input id="utm-cnt" type="text" value={content} onChange={(e) => setContent(e.target.value)} placeholder="banner_a, text_link" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="flex items-end pb-1.5">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={lowercaseParams} onChange={(e) => setLowercaseParams(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            Normalize to lowercase_snake_case
          </label>
        </div>
      </div>

      {result.ok ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Encoded Campaign URL</p>
          <p className="font-mono text-xs sm:text-sm text-blue-600 dark:text-blue-400 break-all select-all">{result.url}</p>
        </div>
      ) : (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-sm text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{result.error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!result.ok} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Campaign URL' : 'Copy UTM URL'}
        </button>
        <button
          type="button"
          onClick={() => {
            setBaseUrl('');
            setSource('');
            setMedium('');
            setCampaign('');
            setTerm('');
            setContent('');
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
