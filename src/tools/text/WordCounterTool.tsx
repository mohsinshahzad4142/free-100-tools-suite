import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'is', 'are', 'was', 'were',
]);

export default function WordCounterTool({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState('');
  const [excludeStopWords, setExcludeStopWords] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const words = wordsArray.length;
    const charsWithSpaces = text.length;
    const charsWithoutSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;

    const freq = new Map<string, number>();
    for (const raw of wordsArray) {
      const clean = raw.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      if (!clean) continue;
      if (excludeStopWords && STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }

    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8);

    return { words, charsWithSpaces, charsWithoutSpaces, sentences, paragraphs, topKeywords };
  }, [text, excludeStopWords]);

  const buildReport = () => {
    const lines = [
      `Word Count Report`,
      `Words: ${stats.words}`,
      `Characters (with spaces): ${stats.charsWithSpaces}`,
      `Characters (without spaces): ${stats.charsWithoutSpaces}`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      ``,
      `Top Keywords:`,
      ...stats.topKeywords.map(([w, c]) => `- ${w}: ${c}`),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    if (!text.trim()) {
      setError('Enter or paste text before copying the summary.');
      return;
    }
    setError(null);
    const ok = await copyToClipboard(buildReport());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!text.trim()) {
      setError('Enter or paste text before downloading the report.');
      return;
    }
    setError(null);
    downloadBlob(new Blob([buildReport()], { type: 'text/plain;charset=utf-8' }), 'word-count-report.txt');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['Words', stats.words],
          ['Characters', stats.charsWithSpaces],
          ['No Spaces', stats.charsWithoutSpaces],
          ['Sentences', stats.sentences],
          ['Paragraphs', stats.paragraphs],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
              {Number(val).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="wc-input" className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Paste or type text for {tool.name}
          </label>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setText(
                'ToolDeck runs fast, private productivity utilities directly inside your browser.\n\nWriters, editors, and SEO specialists use word counters to tighten headlines, check keyword density, and keep paragraphs clear.'
              );
            }}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            Load Sample Text
          </button>
        </div>
        <textarea
          id="wc-input"
          rows={8}
          value={text}
          onChange={(e) => {
            setError(null);
            setText(e.target.value);
          }}
          placeholder="Start typing or paste your article, essay, or draft here..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Top Keywords
          </h3>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={excludeStopWords}
              onChange={(e) => setExcludeStopWords(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Exclude common stop words (the, and, is...)
          </label>
        </div>

        {stats.topKeywords.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {stats.topKeywords.map(([word, count]) => (
              <div
                key={word}
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{word}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter text above to extract the highest-frequency keywords.
          </p>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Summary' : 'Copy Summary'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download Report (.txt)
        </button>
        <button
          type="button"
          onClick={() => {
            setText('');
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
