import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function OpenGraphGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [title, setTitle] = useState('ToolDeck – 100-in-1 Free Browser Utilities');
  const [description, setDescription] = useState(
    'Compress images, merge PDFs, validate JSON, and build SEO metadata directly in your browser with zero uploads.'
  );
  const [url, setUrl] = useState('https://tooldeck.app/tools');
  const [imageUrl, setImageUrl] = useState('https://tooldeck.app/og-cover.png');
  const [siteName, setSiteName] = useState('ToolDeck');
  const [ogType, setOgType] = useState<'website' | 'article' | 'product'>('website');
  const [twitterCard, setTwitterCard] = useState<'summary_large_image' | 'summary'>('summary_large_image');
  const [twitterHandle, setTwitterHandle] = useState('@tooldeck');
  const [copied, setCopied] = useState(false);

  const metaTags = useMemo(() => {
    const lines = [
      '<!-- Open Graph / Facebook / LinkedIn -->',
      `<meta property="og:type" content="${ogType}" />`,
      siteName.trim() ? `<meta property="og:site_name" content="${escapeAttr(siteName.trim())}" />` : null,
      title.trim() ? `<meta property="og:title" content="${escapeAttr(title.trim())}" />` : null,
      description.trim() ? `<meta property="og:description" content="${escapeAttr(description.trim())}" />` : null,
      url.trim() ? `<meta property="og:url" content="${escapeAttr(url.trim())}" />` : null,
      imageUrl.trim() ? `<meta property="og:image" content="${escapeAttr(imageUrl.trim())}" />` : null,
      '',
      '<!-- X / Twitter Card -->',
      `<meta name="twitter:card" content="${twitterCard}" />`,
      twitterHandle.trim() ? `<meta name="twitter:site" content="${escapeAttr(twitterHandle.trim())}" />` : null,
      title.trim() ? `<meta name="twitter:title" content="${escapeAttr(title.trim())}" />` : null,
      description.trim() ? `<meta name="twitter:description" content="${escapeAttr(description.trim())}" />` : null,
      imageUrl.trim() ? `<meta name="twitter:image" content="${escapeAttr(imageUrl.trim())}" />` : null,
    ].filter((l) => l !== null);
    return lines.join('\n');
  }, [ogType, siteName, title, description, url, imageUrl, twitterCard, twitterHandle]);

  const previewDomain = useMemo(() => {
    try {
      return new URL(url).hostname;
    } catch {
      return 'example.com';
    }
  }, [url]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(metaTags);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="sm:col-span-2">
          <label htmlFor="og-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            og:title — {tool.name}
          </label>
          <input id="og-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="og-site" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Site Name</label>
          <input id="og-site" type="text" value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="og-type" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">og:type</label>
          <select id="og-type" value={ogType} onChange={(e) => setOgType(e.target.value as typeof ogType)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
            <option value="website">website</option>
            <option value="article">article</option>
            <option value="product">product</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="og-url" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">og:url</label>
          <input id="og-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="og-img" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">og:image (1200 × 630 recommended)</label>
          <input id="og-img" type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="og-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">og:description</label>
          <textarea id="og-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="og-twcard" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Twitter Card</label>
          <select id="og-twcard" value={twitterCard} onChange={(e) => setTwitterCard(e.target.value as typeof twitterCard)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none">
            <option value="summary_large_image">summary_large_image</option>
            <option value="summary">summary</option>
          </select>
        </div>
        <div>
          <label htmlFor="og-twhandle" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Twitter @handle</label>
          <input id="og-twhandle" type="text" value={twitterHandle} onChange={(e) => setTwitterHandle(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      {/* Live Social Share Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Social Card Preview</p>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center px-4 text-center">
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 break-all">
                {imageUrl.trim() || '1200 × 630 OG Preview Image'}
              </span>
            </div>
            <div className="p-3.5 space-y-1">
              <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400 font-mono">
                {previewDomain}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                {title || 'Page Title'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {description || 'Social summary appears here.'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Generated HTML Meta Tags</p>
          <pre className="font-mono text-xs text-slate-900 dark:text-slate-100 overflow-auto flex-1 max-h-56">{metaTags}</pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Meta Tags' : 'Copy Meta Tags'}
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([metaTags], { type: 'text/html;charset=utf-8' }), 'open-graph-tags.html')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .HTML
        </button>
        <button
          type="button"
          onClick={() => {
            setTitle('');
            setDescription('');
            setUrl('');
            setImageUrl('');
            setSiteName('');
            setTwitterHandle('');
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
