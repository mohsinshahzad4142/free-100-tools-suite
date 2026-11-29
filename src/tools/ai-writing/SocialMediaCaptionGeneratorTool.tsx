import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

type Platform = 'linkedin' | 'x' | 'instagram' | 'facebook';

const LIMITS: Record<Platform, number> = {
  linkedin: 3000,
  x: 280,
  instagram: 2200,
  facebook: 63206,
};

export default function SocialMediaCaptionGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [hook, setHook] = useState('Most web utilities upload your private PDFs to a remote server. Here is why local browser tools change that.');
  const [keyTakeaways, setKeyTakeaways] = useState('Zero file uploads to third-party servers\nInstant Canvas & WebAssembly speed\nWorks cleanly on mobile and desktop');
  const [cta, setCta] = useState('Which file workflow do you run most often every week?');
  const [hashtags, setHashtags] = useState('WebDev Productivity PrivacyTools SaaS');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const caption = useMemo(() => {
    if (!hook.trim() && !keyTakeaways.trim()) return '';
    const bullets = keyTakeaways
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const formattedTags = hashtags
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#+/, '').trim())
      .filter(Boolean)
      .map((t) => `#${t}`)
      .join(' ');

    if (platform === 'x') {
      const compactBullets = bullets.slice(0, 2).map((b) => `- ${b}`).join('\n');
      return [hook.trim(), compactBullets, cta.trim(), formattedTags].filter(Boolean).join('\n\n');
    }

    const bulletLines = bullets.map((b) => `• ${b}`).join('\n');
    return [hook.trim(), bulletLines, cta.trim(), formattedTags].filter(Boolean).join('\n\n');
  }, [platform, hook, keyTakeaways, cta, hashtags]);

  const limit = LIMITS[platform];
  const overLimit = caption.length > limit;

  const handleCopy = async () => {
    if (!caption) {
      setError('Enter a hook or key takeaways before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(caption);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Caption Builder: Formats platform-ready posts with bullet takeaways, call-to-action, clean hashtags, and live character limits." />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['linkedin', 'LinkedIn'],
              ['x', 'X (Twitter)'],
              ['instagram', 'Instagram'],
              ['facebook', 'Facebook'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPlatform(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                platform === k ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className={`font-mono tabular-nums text-xs ${overLimit ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
          {caption.length.toLocaleString()} / {limit.toLocaleString()} chars
        </span>
      </div>

      <div>
        <label htmlFor="smg-hook" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
          Opening Hook * — {tool.name}
        </label>
        <textarea id="smg-hook" rows={2} value={hook} onChange={(e) => { setError(null); setHook(e.target.value); }} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="smg-pts" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Key Takeaways (one per line)</label>
          <textarea id="smg-pts" rows={4} value={keyTakeaways} onChange={(e) => setKeyTakeaways(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor="smg-cta" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Call to Action / Question</label>
            <input id="smg-cta" type="text" value={cta} onChange={(e) => setCta(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="smg-tags" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Hashtags (space or comma separated)</label>
            <input id="smg-tags" type="text" value={hashtags} onChange={(e) => setHashtags(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="smg-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Formatted Post Preview</label>
        <textarea id="smg-out" readOnly rows={8} value={caption} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied' : 'Copy Caption'}
        </button>
        <button
          type="button"
          disabled={!caption}
          onClick={() => downloadBlob(new Blob([caption], { type: 'text/plain;charset=utf-8' }), `${platform}-caption.txt`)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setHook('');
            setKeyTakeaways('');
            setCta('');
            setHashtags('');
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
