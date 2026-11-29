import { Fragment, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

interface RegexMatchItem {
  index: number;
  text: string;
  groups: string[];
}

const PRESETS = [
  { label: 'Email Address', pattern: '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})', flags: 'g', sample: 'Contact support@tooldeck.app or billing@example.org for invoices.' },
  { label: 'HTTPS URL', pattern: 'https:\\/\\/([\\w.-]+)(\\/[^\\s]*)?', flags: 'g', sample: 'Visit https://tooldeck.app/tools or https://example.com/docs?v=2.' },
  { label: 'ISO Date (YYYY-MM-DD)', pattern: '(\\d{4})-(\\d{2})-(\\d{2})', flags: 'g', sample: 'Release dates: 2026-03-14 and 2026-11-25.' },
  { label: 'Hex Color', pattern: '#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b', flags: 'gi', sample: 'Theme colors: #2563eb, #0f172a, and #fff.' },
];

export default function RegexTesterTool({ tool }: { tool: ToolDefinition }) {
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false });
  const [testText, setTestText] = useState(PRESETS[0].sample);
  const [copied, setCopied] = useState(false);

  const flagString = useMemo(
    () => (['g', 'i', 'm', 's'] as const).filter((f) => flags[f]).join(''),
    [flags]
  );

  const compiled = useMemo<
    | { ok: true; matches: RegexMatchItem[]; segments: Array<{ text: string; isMatch: boolean }> }
    | { ok: false; error: string }
  >(() => {
    if (!pattern) {
      return { ok: true, matches: [], segments: [{ text: testText, isMatch: false }] };
    }
    try {
      const re = new RegExp(pattern, flagString);
      const matches: RegexMatchItem[] = [];
      const MAX_MATCHES = 250;

      if (flags.g) {
        let m: RegExpExecArray | null;
        while ((m = re.exec(testText)) !== null) {
          matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? '') });
          if (m[0].length === 0) {
            re.lastIndex++;
          }
          if (matches.length >= MAX_MATCHES) break;
        }
      } else {
        const m = re.exec(testText);
        if (m) {
          matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? '') });
        }
      }

      const segments: Array<{ text: string; isMatch: boolean }> = [];
      let cursor = 0;
      for (const m of matches) {
        if (m.index > cursor) {
          segments.push({ text: testText.slice(cursor, m.index), isMatch: false });
        }
        if (m.text.length > 0) {
          segments.push({ text: m.text, isMatch: true });
        }
        cursor = m.index + m.text.length;
      }
      if (cursor < testText.length) {
        segments.push({ text: testText.slice(cursor), isMatch: false });
      }

      return { ok: true, matches, segments };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Invalid regular expression syntax.' };
    }
  }, [pattern, flagString, flags.g, testText]);

  const regexLiteral = `/${pattern}/${flagString}`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(regexLiteral);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">Presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setPattern(p.pattern);
              setFlags({
                g: p.flags.includes('g'),
                i: p.flags.includes('i'),
                m: p.flags.includes('m'),
                s: p.flags.includes('s'),
              });
              setTestText(p.sample);
            }}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 items-end">
        <div>
          <label htmlFor="rgx-pat" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Regular Expression Pattern — {tool.name}
          </label>
          <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 focus-within:border-blue-600">
            <span className="font-mono text-sm text-slate-400 select-none">/</span>
            <input
              id="rgx-pat"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter regex pattern..."
              className="w-full bg-transparent px-1.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
            />
            <span className="font-mono text-sm text-slate-400 select-none">/{flagString}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['g', 'g (global)'],
              ['i', 'i (case)'],
              ['m', 'm (multiline)'],
              ['s', 's (dotAll)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFlags((prev) => ({ ...prev, [key]: !prev[key] }))}
              className={`rounded-md px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                flags[key]
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!compiled.ok && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs font-mono text-red-800 dark:text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{compiled.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rgx-txt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Test String
          </label>
          <textarea
            id="rgx-txt"
            rows={7}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Live Highlighted Matches</span>
            <span className="font-mono tabular-nums text-xs font-medium text-blue-600 dark:text-blue-400">
              {compiled.ok ? `${compiled.matches.length} match${compiled.matches.length === 1 ? '' : 'es'}` : 'Syntax Error'}
            </span>
          </div>
          <div className="h-[178px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words">
            {compiled.ok
              ? compiled.segments.map((seg, i) => (
                  <Fragment key={i}>
                    {seg.isMatch ? (
                      <mark className="rounded bg-blue-200 dark:bg-blue-600/40 px-0.5 text-slate-900 dark:text-white">
                        {seg.text}
                      </mark>
                    ) : (
                      seg.text
                    )}
                  </Fragment>
                ))
              : testText}
          </div>
        </div>
      </div>

      {compiled.ok && compiled.matches.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400">
            Match &amp; Capture Group Breakdown
          </div>
          <div className="max-h-48 overflow-auto divide-y divide-slate-100 dark:divide-slate-800">
            {compiled.matches.slice(0, 30).map((m, idx) => (
              <div key={idx} className="px-4 py-2 text-xs font-mono flex flex-wrap items-center gap-3">
                <span className="text-slate-400 tabular-nums">#{idx + 1} @ {m.index}</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">&quot;{m.text}&quot;</span>
                {m.groups.length > 0 && (
                  <span className="text-slate-600 dark:text-slate-300">
                    Groups: {m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(', ')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!pattern} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Regex' : 'Copy Regex Literal'}
        </button>
        <button type="button" onClick={() => { setPattern(''); setTestText(''); }} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
