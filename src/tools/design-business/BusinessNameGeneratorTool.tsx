import { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

type NamingStyle = 'modern' | 'compound' | 'classic' | 'playful';

const STYLE_RULES: Record<NamingStyle, { prefixes: string[]; suffixes: string[] }> = {
  modern: {
    prefixes: ['Nova', 'Velo', 'Kineti', 'Aura', 'Lumen', 'Apex', 'Hexa', 'Strata'],
    suffixes: ['ly', 'ify', 'io', 'os', 'lab', 'hub', 'flow', 'stack'],
  },
  compound: {
    prefixes: ['True', 'Clear', 'Bright', 'Swift', 'Peak', 'Core', 'Prime', 'Open'],
    suffixes: ['Works', 'Forge', 'Bridge', 'Craft', 'Grid', 'Dock', 'Base', 'Pulse'],
  },
  classic: {
    prefixes: ['Northstar', 'Harbor', 'Summit', 'Atlas', 'Vanguard', 'Beacon', 'Meridian', 'Alder'],
    suffixes: ['Group', 'Studio', 'Partners', 'Co.', 'Supply', 'Ventures', 'Collective', 'Advisory'],
  },
  playful: {
    prefixes: ['Zest', 'Nimble', 'Bramble', 'Pebble', 'Fizz', 'Spark', 'Mellow', 'Breeze'],
    suffixes: ['Mint', 'Pop', 'Loop', 'Sprout', 'Nest', 'Bean', 'Box', 'Dash'],
  },
};

const TLD_OPTIONS = ['.com', '.io', '.app', '.co'] as const;

export default function BusinessNameGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [keyword, setKeyword] = useState('Cloud');
  const [industry, setIndustry] = useState('Analytics');
  const [style, setStyle] = useState<NamingStyle>('modern');
  const [tld, setTld] = useState<(typeof TLD_OPTIONS)[number]>('.com');
  const [seedOffset, setSeedOffset] = useState(0);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const generated = useMemo(() => {
    const cleanKw = keyword.trim().replace(/[^a-zA-Z0-9 ]/g, '') || 'Nova';
    const root = cleanKw.split(/\s+/)[0];
    const capRoot = root.charAt(0).toUpperCase() + root.slice(1).toLowerCase();
    const indWord = industry.trim().split(/\s+/)[0] || 'Labs';
    const { prefixes, suffixes } = STYLE_RULES[style];

    const list: Array<{ name: string; domain: string }> = [];
    const seen = new Set<string>();

    for (let i = 0; i < prefixes.length; i++) {
      const p = prefixes[(i + seedOffset) % prefixes.length];
      const s = suffixes[(i * 2 + seedOffset) % suffixes.length];

      const candidates = [
        `${p}${capRoot}`,
        `${capRoot}${s}`,
        `${p} ${indWord}`,
      ];

      for (const cand of candidates) {
        if (!seen.has(cand) && list.length < 18) {
          seen.add(cand);
          const slug = cand.toLowerCase().replace(/[^a-z0-9]/g, '');
          list.push({ name: cand, domain: `${slug}${tld}` });
        }
      }
    }
    return list;
  }, [keyword, industry, style, tld, seedOffset]);

  const handleCopy = async (name: string) => {
    const ok = await copyToClipboard(name);
    if (ok) {
      setCopiedName(name);
      setTimeout(() => setCopiedName(null), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="bng-kw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Core Keyword — {tool.name}
          </label>
          <input id="bng-kw" type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. Pixel, Pulse, Metric" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="bng-ind" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Industry / Niche</label>
          <input id="bng-ind" type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. SaaS, Bakery, Studio" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="bng-style" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Naming Style</label>
          <select id="bng-style" value={style} onChange={(e) => setStyle(e.target.value as NamingStyle)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
            <option value="modern">Modern Tech / SaaS</option>
            <option value="compound">Two-Word Compound</option>
            <option value="classic">Classic Agency / Consulting</option>
            <option value="playful">Playful Consumer Brand</option>
          </select>
        </div>
        <div>
          <label htmlFor="bng-tld" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Domain Format Preview</label>
          <select id="bng-tld" value={tld} onChange={(e) => setTld(e.target.value as (typeof TLD_OPTIONS)[number])} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
            {TLD_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          18 Brand Ideas &amp; Suggested Domain Handles (click to copy)
        </span>
        <button
          type="button"
          onClick={() => setSeedOffset((s) => s + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Shuffle Combinations
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {generated.map((item) => {
          const isCopied = copiedName === item.name;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleCopy(item.name)}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 text-left hover:border-blue-500 transition-colors"
            >
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">{item.name}</p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">{item.domain}</p>
              </div>
              {isCopied ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
