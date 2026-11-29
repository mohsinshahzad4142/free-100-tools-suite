import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, Sparkles, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'integer', 'nec', 'odio', 'praesent', 'libero',
  'cursus', 'ante', 'dapibus', 'diam', 'nisi', 'nulla', 'quis', 'sem', 'nibh', 'elementum',
  'imperdiet', 'duis', 'sagittis', 'mauris', 'fusce', 'tellus', 'augue', 'semper', 'porta',
  'vestibulum', 'lacinia', 'arcu', 'eget', 'class', 'aptent', 'taciti', 'sociosqu', 'litora',
];

const CLASSIC_OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

function generateSentence(minWords = 8, maxWords = 16): string {
  const len = minWords + Math.floor(Math.random() * (maxWords - minWords + 1));
  const picked: string[] = [];
  for (let i = 0; i < len; i++) {
    picked.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  }
  picked[0] = picked[0].charAt(0).toUpperCase() + picked[0].slice(1);
  return `${picked.join(' ')}.`;
}

function generateLorem(unit: 'paragraphs' | 'sentences' | 'words', count: number, startClassic: boolean): string {
  if (unit === 'words') {
    const out: string[] = [];
    const classicTokens = CLASSIC_OPENING.replace(/[.,]/g, '').split(' ');
    for (let i = 0; i < count; i++) {
      if (startClassic && i < classicTokens.length) {
        out.push(classicTokens[i]);
      } else {
        out.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
      }
    }
    if (out.length > 0) {
      out[0] = out[0].charAt(0).toUpperCase() + out[0].slice(1);
    }
    return `${out.join(' ')}.`;
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < count; i++) {
      sentences.push(i === 0 && startClassic ? CLASSIC_OPENING : generateSentence());
    }
    return sentences.join(' ');
  }

  const paragraphs: string[] = [];
  for (let p = 0; p < count; p++) {
    const sentenceCount = 4 + Math.floor(Math.random() * 3);
    const sentences: string[] = [];
    for (let s = 0; s < sentenceCount; s++) {
      sentences.push(p === 0 && s === 0 && startClassic ? CLASSIC_OPENING : generateSentence());
    }
    paragraphs.push(sentences.join(' '));
  }
  return paragraphs.join('\n\n');
}

export default function LoremIpsumGeneratorTool({ tool }: { tool: ToolDefinition }) {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState<number>(3);
  const [startClassic, setStartClassic] = useState<boolean>(true);
  const [output, setOutput] = useState<string>(() => generateLorem('paragraphs', 3, true));
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxLimit = unit === 'paragraphs' ? 50 : unit === 'sentences' ? 100 : 1000;

  const handleGenerate = () => {
    if (!Number.isFinite(count) || count < 1 || count > maxLimit) {
      setError(`Please enter a count between 1 and ${maxLimit} for ${unit}.`);
      return;
    }
    setError(null);
    setOutput(generateLorem(unit, Math.floor(count), startClassic));
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 items-end">
        <div>
          <label htmlFor="lorem-unit" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Output Type ({tool.name})
          </label>
          <select
            id="lorem-unit"
            value={unit}
            onChange={(e) => {
              const nextUnit = e.target.value as 'paragraphs' | 'sentences' | 'words';
              const nextCount = nextUnit === 'paragraphs' ? 3 : nextUnit === 'sentences' ? 5 : 60;
              setUnit(nextUnit);
              setCount(nextCount);
              setError(null);
              setOutput(generateLorem(nextUnit, nextCount, startClassic));
            }}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>

        <div>
          <label htmlFor="lorem-count" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Count (1–{maxLimit})
          </label>
          <input
            id="lorem-count"
            type="number"
            min={1}
            max={maxLimit}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono tabular-nums"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 py-2 cursor-pointer">
          <input
            type="checkbox"
            checked={startClassic}
            onChange={(e) => setStartClassic(e.target.checked)}
            className="accent-blue-600"
          />
          Start with &ldquo;Lorem ipsum dolor sit amet...&rdquo;
        </label>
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
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Generate Placeholder Copy
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Text'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'lorem-ipsum.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => {
            setOutput('');
            setError(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>

      <div>
        <label htmlFor="lorem-out" className="sr-only">Generated placeholder text</label>
        <textarea
          id="lorem-out"
          readOnly
          rows={9}
          value={output}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:outline-none"
        />
      </div>
    </div>
  );
}
