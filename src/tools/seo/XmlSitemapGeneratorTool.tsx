import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const CHANGEFREQ_OPTIONS = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'] as const;

export default function XmlSitemapGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [urlsText, setUrlsText] = useState(
    'https://example.com/\nhttps://example.com/about\nhttps://example.com/tools/image-compressor\nhttps://example.com/contact'
  );
  const [changefreq, setChangefreq] = useState<(typeof CHANGEFREQ_OPTIONS)[number]>('weekly');
  const [priority, setPriority] = useState('0.8');
  const [lastmod, setLastmod] = useState(today);
  const [includeLastmod, setIncludeLastmod] = useState(true);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    const lines = urlsText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const valid: string[] = [];
    const invalid: string[] = [];
    const seen = new Set<string>();

    for (const line of lines) {
      try {
        const u = new URL(line);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          invalid.push(line);
          continue;
        }
        const normalized = u.toString();
        if (!seen.has(normalized)) {
          seen.add(normalized);
          valid.push(normalized);
        }
      } catch {
        invalid.push(line);
      }
    }
    return { valid, invalid };
  }, [urlsText]);

  const xmlOutput = useMemo(() => {
    if (parsed.valid.length === 0) return '';
    const entries = parsed.valid
      .map((url) => {
        const lines = [
          '  <url>',
          `    <loc>${escapeXml(url)}</loc>`,
          includeLastmod && lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : null,
          `    <changefreq>${changefreq}</changefreq>`,
          `    <priority>${priority}</priority>`,
          '  </url>',
        ].filter(Boolean);
        return lines.join('\n');
      })
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
  }, [parsed.valid, includeLastmod, lastmod, changefreq, priority]);

  const handleCopy = async () => {
    if (!xmlOutput) return;
    const ok = await copyToClipboard(xmlOutput);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="xsm-freq" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Change Frequency — {tool.name}
          </label>
          <select
            id="xsm-freq"
            value={changefreq}
            onChange={(e) => setChangefreq(e.target.value as (typeof CHANGEFREQ_OPTIONS)[number])}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            {CHANGEFREQ_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="xsm-prio" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Default Priority
          </label>
          <select
            id="xsm-prio"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          >
            {['1.0', '0.9', '0.8', '0.7', '0.6', '0.5', '0.3', '0.1'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="xsm-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Last Modified Date
          </label>
          <input
            id="xsm-date"
            type="date"
            value={lastmod}
            onChange={(e) => setLastmod(e.target.value)}
            disabled={!includeLastmod}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="flex items-end pb-1">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLastmod}
              onChange={(e) => setIncludeLastmod(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
            />
            Include &lt;lastmod&gt;
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="xsm-urls" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Page URLs (one full http/https URL per line)
            </label>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {parsed.valid.length} valid{parsed.invalid.length > 0 ? ` · ${parsed.invalid.length} skipped` : ''}
            </span>
          </div>
          <textarea
            id="xsm-urls"
            rows={10}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            placeholder="https://example.com/&#10;https://example.com/pricing"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
          {parsed.invalid.length > 0 && (
            <p role="alert" className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
              Skipped invalid URL(s): {parsed.invalid.slice(0, 2).join(', ')}
              {parsed.invalid.length > 2 ? ` (+${parsed.invalid.length - 2} more)` : ''}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Generated sitemap.xml</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {xmlOutput ? `${new Blob([xmlOutput]).size} bytes` : '0 bytes'}
            </span>
          </div>
          <pre className="h-[246px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-800 dark:text-slate-100">
            {xmlOutput || 'Enter at least one valid https:// URL to generate XML sitemap markup.'}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!xmlOutput}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied XML' : 'Copy Sitemap XML'}
        </button>
        <button
          type="button"
          disabled={!xmlOutput}
          onClick={() => downloadBlob(new Blob([xmlOutput], { type: 'application/xml;charset=utf-8' }), 'sitemap.xml')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download sitemap.xml
        </button>
        <button
          type="button"
          onClick={() => setUrlsText('')}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
