import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

function measurePx(text: string, font: string): number {
  if (typeof document === 'undefined') return text.length * 9;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return text.length * 9;
  ctx.font = font;
  return Math.round(ctx.measureText(text).width);
}

function formatBreadcrumb(rawUrl: string): { host: string; trail: string } {
  try {
    const u = new URL(rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`);
    const parts = u.pathname.split('/').filter(Boolean);
    return {
      host: u.origin,
      trail: parts.length ? ` › ${parts.join(' › ')}` : '',
    };
  } catch {
    return { host: 'https://example.com', trail: '' };
  }
}

export default function SerpSnippetPreviewTool({ tool }: { tool: ToolDefinition }) {
  const [title, setTitle] = useState('Free PDF Merger Online – Combine PDF Files Locally | ToolDeck');
  const [url, setUrl] = useState('https://tooldeck.app/tools/pdf-merger');
  const [description, setDescription] = useState(
    'Merge multiple PDF documents into one organized file in seconds directly inside your browser. No server uploads, zero file watermarks, and instant download.'
  );
  const [datePrefix, setDatePrefix] = useState('Mar 24, 2026');
  const [showDate, setShowDate] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copied, setCopied] = useState(false);

  const titlePx = useMemo(() => measurePx(title, '20px Arial, sans-serif'), [title]);
  const fullDesc = showDate && datePrefix.trim() ? `${datePrefix.trim()} — ${description}` : description;
  const descPx = useMemo(() => measurePx(fullDesc, '14px Arial, sans-serif'), [fullDesc]);

  const titleMaxPx = device === 'desktop' ? 600 : 560;
  const descMaxPx = device === 'desktop' ? 920 : 680;
  const titleTruncated = titlePx > titleMaxPx;
  const descTruncated = descPx > descMaxPx;

  const crumb = useMemo(() => formatBreadcrumb(url), [url]);

  const snippetHtml = `<title>${title}</title>\n<meta name="description" content="${description}" />`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(snippetHtml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Preview Viewport — {tool.name}</span>
        <div className="inline-flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              device === 'desktop'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            Desktop (600px)
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              device === 'mobile'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            Mobile (360px)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="serp-title" className="text-xs font-medium text-slate-600 dark:text-slate-400">SEO Title</label>
              <span className={`font-mono tabular-nums text-xs ${titleTruncated ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {title.length} chars · {titlePx}px / {titleMaxPx}px
              </span>
            </div>
            <input
              id="serp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="serp-url" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Page URL</label>
            <input
              id="serp-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="serp-desc" className="text-xs font-medium text-slate-600 dark:text-slate-400">Meta Description</label>
              <span className={`font-mono tabular-nums text-xs ${descTruncated ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {fullDesc.length} chars · {descPx}px / {descMaxPx}px
              </span>
            </div>
            <textarea
              id="serp-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
              Simulate Google date prefix
            </label>
            {showDate && (
              <input
                type="text"
                value={datePrefix}
                onChange={(e) => setDatePrefix(e.target.value)}
                aria-label="Date prefix"
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            )}
          </div>
        </div>

        {/* Live Google SERP Preview */}
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
            <p className="text-[11px] font-medium text-slate-400 mb-3">
              Live Google {device === 'desktop' ? 'Desktop' : 'Mobile'} Search Preview
            </p>
            <div className={device === 'mobile' ? 'max-w-[360px] rounded-lg border border-slate-200 dark:border-slate-800 p-3.5' : 'max-w-[600px]'}>
              <div className="text-xs text-slate-700 dark:text-slate-300 truncate mb-1">
                <span className="font-medium">{crumb.host}</span>
                <span className="text-slate-500 dark:text-slate-400">{crumb.trail}</span>
              </div>
              <p className="text-[19px] leading-[1.3] font-normal text-[#1a0dab] dark:text-[#8ab4f8] line-clamp-1">
                {title || 'Untitled Page'}
              </p>
              <p className="mt-1 text-sm leading-[1.58] text-[#4d5156] dark:text-[#bdc1c6] line-clamp-2">
                {fullDesc || 'Add a meta description to preview your Google search snippet.'}
              </p>
            </div>
          </div>

          {(titleTruncated || descTruncated) && (
            <div role="status" className="flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-0.5">
                {titleTruncated && <p>Title exceeds ~{titleMaxPx}px ({titlePx}px) and is likely to show an ellipsis (&hellip;).</p>}
                {descTruncated && <p>Description exceeds ~{descMaxPx}px ({descPx}px) and may truncate after 2 lines.</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied HTML Tags' : 'Copy Title & Meta HTML'}
        </button>
        <button
          type="button"
          onClick={() => {
            setTitle('');
            setUrl('');
            setDescription('');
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
