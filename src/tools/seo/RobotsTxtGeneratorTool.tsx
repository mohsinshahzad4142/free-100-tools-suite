import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

export default function RobotsTxtGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [userAgent, setUserAgent] = useState('*');
  const [allowPaths, setAllowPaths] = useState('/');
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/\n/api/internal/');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [sitemapUrl, setSitemapUrl] = useState('https://tooldeck.app/sitemap.xml');
  const [copied, setCopied] = useState(false);

  const robotsTxt = useMemo(() => {
    const lines: string[] = [`User-agent: ${userAgent.trim() || '*'}`];
    for (const p of allowPaths.split('\n').map((s) => s.trim()).filter(Boolean)) {
      lines.push(`Allow: ${p}`);
    }
    for (const p of disallowPaths.split('\n').map((s) => s.trim()).filter(Boolean)) {
      lines.push(`Disallow: ${p}`);
    }
    if (crawlDelay.trim() && Number(crawlDelay) > 0) {
      lines.push(`Crawl-delay: ${Number(crawlDelay)}`);
    }
    if (sitemapUrl.trim()) {
      lines.push('');
      lines.push(`Sitemap: ${sitemapUrl.trim()}`);
    }
    return `${lines.join('\n')}\n`;
  }, [userAgent, allowPaths, disallowPaths, crawlDelay, sitemapUrl]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(robotsTxt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="rt-ua" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            User-agent — {tool.name}
          </label>
          <input id="rt-ua" type="text" value={userAgent} onChange={(e) => setUserAgent(e.target.value)} placeholder="* or Googlebot" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="rt-delay" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Crawl-delay (sec, optional)</label>
          <input id="rt-delay" type="number" min={0} max={120} value={crawlDelay} onChange={(e) => setCrawlDelay(e.target.value)} placeholder="None" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="rt-sm" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Sitemap URL</label>
          <input id="rt-sm" type="url" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rt-allow" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Allow Paths (One per line)</label>
          <textarea id="rt-allow" rows={4} value={allowPaths} onChange={(e) => setAllowPaths(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="rt-dis" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Disallow Paths (One per line)</label>
          <textarea id="rt-dis" rows={4} value={disallowPaths} onChange={(e) => setDisallowPaths(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="rt-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Generated robots.txt</label>
        <textarea id="rt-out" readOnly rows={8} value={robotsTxt} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied robots.txt' : 'Copy robots.txt'}
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([robotsTxt], { type: 'text/plain;charset=utf-8' }), 'robots.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download robots.txt
        </button>
        <button
          type="button"
          onClick={() => {
            setUserAgent('*');
            setAllowPaths('/');
            setDisallowPaths('');
            setCrawlDelay('');
            setSitemapUrl('');
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
