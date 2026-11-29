import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

type CaseType =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'camel'
  | 'snake'
  | 'kebab';

function splitWordsPerLine(line: string): string[] {
  return line
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function transformCase(input: string, mode: CaseType): string {
  switch (mode) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'title':
      return input.replace(/\b(\p{L})(\p{L}*)/gu, (_, first: string, rest: string) => first.toUpperCase() + rest.toLowerCase());
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (match) => match.toUpperCase());
    case 'camel':
      return input
        .split(/\r?\n/)
        .map((line) => {
          const words = splitWordsPerLine(line);
          return words
            .map((w, i) =>
              i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
            )
            .join('');
        })
        .join('\n');
    case 'snake':
      return input
        .split(/\r?\n/)
        .map((line) => splitWordsPerLine(line).map((w) => w.toLowerCase()).join('_'))
        .join('\n');
    case 'kebab':
      return input
        .split(/\r?\n/)
        .map((line) => splitWordsPerLine(line).map((w) => w.toLowerCase()).join('-'))
        .join('\n');
  }
}

const MODES: { id: CaseType; label: string }[] = [
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'title', label: 'Title Case' },
  { id: 'sentence', label: 'Sentence case' },
  { id: 'camel', label: 'camelCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
];

export default function CaseConverterTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [activeMode, setActiveMode] = useState<CaseType>('title');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyMode = (mode: CaseType) => {
    setActiveMode(mode);
    if (!input.trim()) {
      setError('Enter text first to convert case.');
      setOutput('');
      return;
    }
    setError(null);
    setOutput(transformCase(input, mode));
  };

  const handleCopy = async () => {
    const val = output || input;
    if (!val.trim()) {
      setError('Nothing to copy yet.');
      return;
    }
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="case-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Input Text for {tool.name}
        </label>
        <textarea
          id="case-in"
          rows={5}
          value={input}
          onChange={(e) => {
            const next = e.target.value;
            setInput(next);
            setError(null);
            setOutput(next.trim() ? transformCase(next, activeMode) : '');
          }}
          placeholder="Type or paste headlines, variable names, or sentences..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => applyMode(m.id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
              activeMode === m.id
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="case-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Converted Output
        </label>
        <textarea
          id="case-out"
          readOnly
          rows={5}
          value={output}
          placeholder="Converted output will appear here..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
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
          {copied ? 'Copied' : 'Copy Output'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), `converted-${activeMode}.txt`)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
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
