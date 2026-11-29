import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const ICON_STYLES = ['Minimal geometric monogram', 'Abstract negative-space mark', 'Clean emblem / crest', 'Modern mascot silhouette', 'Single-weight line art icon'] as const;
const TYPOGRAPHY_STYLES = ['Geometric sans-serif wordmark', 'Bold condensed editorial sans', 'Refined modern serif', 'Icon only (no text)'] as const;

export default function AiLogoPromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [brandName, setBrandName] = useState('Northwind Labs');
  const [industry, setIndustry] = useState('Clean energy software');
  const [iconStyle, setIconStyle] = useState<string>('Minimal geometric monogram');
  const [colors, setColors] = useState('Deep navy (#0F172A) and crisp cobalt blue (#2563EB) on pure white background');
  const [typography, setTypography] = useState<string>('Geometric sans-serif wordmark');
  const [flatVectorRules, setFlatVectorRules] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const output = useMemo(() => {
    if (!brandName.trim() && !industry.trim()) return '';
    return [
      `Design a professional brand logo for "${brandName.trim() || 'Brand'}" in the ${industry.trim() || 'technology'} space.`,
      `Mark Style: ${iconStyle}.`,
      `Typography: ${typography}.`,
      colors.trim() ? `Color Palette: ${colors.trim()}.` : '',
      flatVectorRules
        ? `Technical Rules: Flat 2D vector graphic, crisp edges, balanced negative space, centered on a solid white background, scalable for app icon and print. Avoid photorealistic 3D mockups, gradients, drop shadows, or busy textures.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  }, [brandName, industry, iconStyle, colors, typography, flatVectorRules]);

  const handleCopy = async () => {
    if (!output) {
      setError('Enter a brand name or industry before copying.');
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
      <PromptNotice message="100% Client-Side Logo Prompt Builder: Generates vector-friendly branding prompts with color, typography, and flat-design rules for Ideogram, Midjourney, or Imagen." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="alp-brand" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Brand Name * — {tool.name}
          </label>
          <input id="alp-brand" type="text" value={brandName} onChange={(e) => { setError(null); setBrandName(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="alp-ind" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Industry / Niche
          </label>
          <input id="alp-ind" type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="alp-icon" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Icon Style</label>
          <select id="alp-icon" value={iconStyle} onChange={(e) => setIconStyle(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            {ICON_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="alp-type" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Typography</label>
          <select id="alp-type" value={typography} onChange={(e) => setTypography(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            {TYPOGRAPHY_STYLES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="alp-colors" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Color Palette</label>
        <input id="alp-colors" type="text" value={colors} onChange={(e) => setColors(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
        <input type="checkbox" checked={flatVectorRules} onChange={(e) => setFlatVectorRules(e.target.checked)} className="rounded accent-blue-600" />
        Enforce flat 2D vector rules (no 3D mockups, gradients, or drop shadows)
      </label>

      <div>
        <label htmlFor="alp-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Logo Prompt</label>
        <textarea id="alp-out" readOnly rows={5} value={output} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Logo Prompt'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'logo-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setBrandName('');
            setIndustry('');
            setColors('');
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
