import { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

export default function UrlEncoderDecoderTool({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<'component' | 'full'>('component');
  const [input, setInput] = useState('https://tooldeck.app/search?q=free pdf merger & dark=true');
  const [copied, setCopied] = useState(false);

  const result = useMemo<{ ok: true; value: string } | { ok: false; error: string }>(() => {
    if (!input) return { ok: true, value: '' };
    try {
      if (mode === 'encode') {
        return { ok: true, value: scope === 'component' ? encodeURIComponent(input) : encodeURI(input) };
      }
      const normalized = input.replace(/\+/g, ' ');
      return { ok: true, value: scope === 'component' ? decodeURIComponent(normalized) : decodeURI(normalized) };
    } catch {
      return { ok: false, error: 'Malformed percent-encoding sequence (for example an incomplete % sequence).' };
    }
  }, [input, mode, scope]);

  const queryParams = useMemo(() => {
    const candidate = mode === 'decode' && result.ok ? result.value : input;
    try {
      const u = new URL(candidate.trim());
      return Array.from(u.searchParams.entries());
    } catch {
      return [];
    }
  }, [input, mode, result]);

  const handleCopy = async () => {
    if (!result.ok || !result.value) return;
    const ok = await copyToClipboard(result.value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['encode', 'decode'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                mode === m ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="inline-flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setScope('component')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              scope === 'component' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Component (Param Value)
          </button>
          <button
            type="button"
            onClick={() => setScope('full')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              scope === 'full' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Full URI
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ued-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Input String — {tool.name}
          </label>
          <textarea
            id="ued-in"
            rows={7}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text or encoded URL..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {mode === 'encode' ? 'Encoded Output' : 'Decoded Output'}
          </span>
          {result.ok ? (
            <textarea
              readOnly
              rows={7}
              value={result.value}
              aria-label="URL transformation output"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none"
            />
          ) : (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{result.error}</span>
            </div>
          )}
        </div>
      </div>

      {queryParams.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Detected Query Parameters</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {queryParams.map(([k, v], idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">{k}: </span>
                <span className="text-slate-900 dark:text-slate-100 break-all">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!result.ok || !result.value} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Output' : 'Copy Output'}
        </button>
        <button type="button" onClick={() => setInput('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
