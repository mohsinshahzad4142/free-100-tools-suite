import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

export default function YoutubeTitleDescriptionBuilderTool({ tool }: { tool: ToolDefinition }) {
  const [topic, setTopic] = useState('Build a Zero-Upload PDF Toolkit in React');
  const [outcome, setOutcome] = useState('Process PDFs privately in the browser in under 100 lines');
  const [chapters, setChapters] = useState('00:00 Intro & Why Browser PDFs Matter\n01:45 Setting Up pdf-lib & Worker\n05:20 Merging & Splitting Pages\n09:10 Packaging & Performance Tips');
  const [links, setLinks] = useState('Live Demo: https://tooldeck.app\nSource Checklist: https://tooldeck.app/tools');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titleFormulas = useMemo(() => {
    const t = topic.trim();
    if (!t) return [];
    const o = outcome.trim() || 'Step-by-Step Guide';
    return [
      `How to ${t} (${o})`,
      `${t}: Complete Walkthrough for Beginners & Pros`,
      `Stop Uploading Files: ${t} Locally`,
      `${t} in 10 Minutes — Practical Architecture Breakdown`,
    ];
  }, [topic, outcome]);

  const description = useMemo(() => {
    if (!topic.trim()) return '';
    return [
      `In this video, learn how to ${topic.trim().toLowerCase()} so you can ${outcome.trim().toLowerCase() || 'get reliable results fast'}.`,
      links.trim() ? `RESOURCES & LINKS\n${links.trim()}` : '',
      chapters.trim() ? `CHAPTERS\n${chapters.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [topic, outcome, chapters, links]);

  const fullExport = useMemo(() => {
    if (!description) return '';
    return `TITLE IDEAS\n${titleFormulas.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nDESCRIPTION\n${description}`;
  }, [titleFormulas, description]);

  const handleCopy = async () => {
    if (!fullExport) {
      setError('Enter a video topic before copying.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(fullExport);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side YouTube Builder: Generates title options (with character counts), SEO-ready description blocks, and chapter timestamps locally in your browser." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="yt-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Video Core Topic * — {tool.name}
          </label>
          <input id="yt-topic" type="text" value={topic} onChange={(e) => { setError(null); setTopic(e.target.value); }} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="yt-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Key Viewer Outcome / Hook</label>
          <input id="yt-out" type="text" value={outcome} onChange={(e) => setOutcome(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      {titleFormulas.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Title Formula Options (Aim under 65 chars for full visibility)</p>
          <ul className="space-y-1.5 text-xs">
            {titleFormulas.map((title) => (
              <li key={title} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 px-3 py-2 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-800 dark:text-slate-200 font-medium">{title}</span>
                <span className={`font-mono tabular-nums shrink-0 ${title.length > 70 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {title.length} chars
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="yt-chap" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Timestamps / Chapters (00:00 format)</label>
          <textarea id="yt-chap" rows={5} value={chapters} onChange={(e) => setChapters(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="yt-links" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Links &amp; Resources</label>
          <textarea id="yt-links" rows={5} value={links} onChange={(e) => setLinks(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm focus:border-blue-600 focus:outline-none" />
        </div>
      </div>

      <div>
        <label htmlFor="yt-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Formatted YouTube Description</label>
        <textarea id="yt-desc" readOnly rows={8} value={description} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none" />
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
          {copied ? 'Copied All' : 'Copy Titles & Description'}
        </button>
        <button
          type="button"
          disabled={!fullExport}
          onClick={() => downloadBlob(new Blob([fullExport], { type: 'text/plain;charset=utf-8' }), 'youtube-metadata.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setTopic('');
            setOutcome('');
            setChapters('');
            setLinks('');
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
