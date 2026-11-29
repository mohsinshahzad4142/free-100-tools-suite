import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

const STYLES = ['Editorial Photography', 'Studio Product Shot', '3D Isometric Render', 'Architectural Photography', 'Watercolor Illustration', 'Minimalist Vector Art'] as const;
const LIGHTING = ['Golden hour natural light', 'Soft diffused studio softbox', 'Dramatic chiaroscuro side lighting', 'Overcast daylight', 'Warm tungsten indoor glow'] as const;
const LENSES = ['35mm documentary lens', '50mm prime f/1.8', '85mm portrait lens', '24mm wide-angle', '100mm macro lens'] as const;
const RATIOS = ['16:9', '4:3', '1:1', '3:4', '9:16'] as const;

export default function AiImagePromptBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [subject, setSubject] = useState('Artisan ceramic pour-over coffee dripper on a travertine kitchen counter');
  const [style, setStyle] = useState<string>('Studio Product Shot');
  const [lighting, setLighting] = useState<string>('Soft diffused studio softbox');
  const [lens, setLens] = useState<string>('85mm portrait lens');
  const [composition, setComposition] = useState('Rule of thirds, shallow depth of field, clean background negative space');
  const [aspectRatio, setAspectRatio] = useState<string>('4:3');
  const [negativePrompt, setNegativePrompt] = useState('text overlays, watermarks, cluttered background, harsh flash');
  const [targetEngine, setTargetEngine] = useState<'natural' | 'midjourney'>('natural');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const builtPrompt = useMemo(() => {
    if (!subject.trim()) return '';
    const base = [
      `${style} of ${subject.trim()}`,
      lighting,
      lens,
      composition.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    if (targetEngine === 'midjourney') {
      const noPart = negativePrompt.trim() ? ` --no ${negativePrompt.trim()}` : '';
      return `${base} --ar ${aspectRatio}${noPart}`;
    }

    return `${base}. Aspect ratio: ${aspectRatio}.${
      negativePrompt.trim() ? `\nAvoid / Negative constraints: ${negativePrompt.trim()}.` : ''
    }`;
  }, [subject, style, lighting, lens, composition, aspectRatio, negativePrompt, targetEngine]);

  const handleCopy = async () => {
    if (!builtPrompt) {
      setError('Describe the main subject before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(builtPrompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Image Prompt Builder: Composes camera, lighting, composition, and aspect ratio parameters locally—paste into Midjourney, Imagen, Ideogram, or Flux." />

      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(
          [
            ['natural', 'Standard Natural Prompt'],
            ['midjourney', 'Midjourney (--ar / --no flags)'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTargetEngine(k)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              targetEngine === k ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="aip-sub" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Main Subject &amp; Scene * — {tool.name}
        </label>
        <textarea
          id="aip-sub"
          rows={2}
          value={subject}
          onChange={(e) => { setError(null); setSubject(e.target.value); }}
          placeholder="Describe the subject, materials, and setting..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="aip-style" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Style</label>
          <select id="aip-style" value={style} onChange={(e) => setStyle(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm">
            {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="aip-light" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Lighting</label>
          <select id="aip-light" value={lighting} onChange={(e) => setLighting(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm">
            {LIGHTING.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="aip-lens" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Camera Lens</label>
          <select id="aip-lens" value={lens} onChange={(e) => setLens(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm">
            {LENSES.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="aip-ar" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Aspect Ratio</label>
          <select id="aip-ar" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-mono">
            {RATIOS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="aip-comp" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Composition &amp; Framing</label>
          <input id="aip-comp" type="text" value={composition} onChange={(e) => setComposition(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="aip-neg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Negative Constraints (Things to Exclude)</label>
          <input id="aip-neg" type="text" value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="aip-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated Image Prompt</label>
        <textarea id="aip-out" readOnly rows={4} value={builtPrompt} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied Prompt' : 'Copy Image Prompt'}
        </button>
        <button
          type="button"
          disabled={!builtPrompt}
          onClick={() => downloadBlob(new Blob([builtPrompt], { type: 'text/plain;charset=utf-8' }), 'image-prompt.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setSubject('');
            setComposition('');
            setNegativePrompt('');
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
