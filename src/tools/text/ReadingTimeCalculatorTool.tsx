import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function formatDuration(totalMinutesFloat: number): string {
  if (totalMinutesFloat <= 0) return '0 sec';
  const totalSeconds = Math.round(totalMinutesFloat * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} sec`;
  return `${mins} min ${secs} sec`;
}

export default function ReadingTimeCalculatorTool({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState('');
  const [readingWpm, setReadingWpm] = useState(200);
  const [speakingWpm, setSpeakingWpm] = useState(130);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const readMinutes = words / Math.max(50, readingWpm);
    const speakMinutes = words / Math.max(50, speakingWpm);
    return {
      words,
      readFormatted: formatDuration(readMinutes),
      speakFormatted: formatDuration(speakMinutes),
    };
  }, [text, readingWpm, speakingWpm]);

  const report = `Word Count: ${stats.words}\nReading Speed: ${readingWpm} WPM -> ${stats.readFormatted}\nSpeaking Speed: ${speakingWpm} WPM -> ${stats.speakFormatted}`;

  const handleCopy = async () => {
    if (stats.words === 0) {
      setError('Paste text or script before copying the estimate.');
      return;
    }
    const ok = await copyToClipboard(report);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Reading Time</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-bold text-blue-600 dark:text-blue-400">
            {stats.readFormatted}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Speaking Time</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
            {stats.speakFormatted}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Words</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-white">
            {stats.words.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4">
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            <label htmlFor="rtc-read-wpm">Reading Pace (WPM)</label>
            <span className="font-mono tabular-nums text-slate-900 dark:text-white">{readingWpm} WPM</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {[
              ['Slow (150)', 150],
              ['Average (200)', 200],
              ['Fast (260)', 260],
            ].map(([lbl, val]) => (
              <button
                key={String(lbl)}
                type="button"
                onClick={() => setReadingWpm(Number(val))}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  readingWpm === val
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <input
            id="rtc-read-wpm"
            type="range"
            min={80}
            max={450}
            step={10}
            value={readingWpm}
            onChange={(e) => setReadingWpm(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            <label htmlFor="rtc-speak-wpm">Speaking Pace (WPM)</label>
            <span className="font-mono tabular-nums text-slate-900 dark:text-white">{speakingWpm} WPM</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {[
              ['Deliberate (110)', 110],
              ['Conversational (130)', 130],
              ['Brisk (160)', 160],
            ].map(([lbl, val]) => (
              <button
                key={String(lbl)}
                type="button"
                onClick={() => setSpeakingWpm(Number(val))}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  speakingWpm === val
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <input
            id="rtc-speak-wpm"
            type="range"
            min={70}
            max={260}
            step={5}
            value={speakingWpm}
            onChange={(e) => setSpeakingWpm(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      <div>
        <label htmlFor="rtc-text" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Article, Blog Draft, or Video Script — {tool.name}
        </label>
        <textarea
          id="rtc-text"
          rows={7}
          value={text}
          onChange={(e) => {
            setError(null);
            setText(e.target.value);
          }}
          placeholder="Paste your article or presentation script..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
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
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Estimate' : 'Copy Estimate'}
        </button>
        <button
          type="button"
          disabled={stats.words === 0}
          onClick={() => downloadBlob(new Blob([report], { type: 'text/plain;charset=utf-8' }), 'reading-time-estimate.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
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
          Reset
        </button>
      </div>
    </div>
  );
}
