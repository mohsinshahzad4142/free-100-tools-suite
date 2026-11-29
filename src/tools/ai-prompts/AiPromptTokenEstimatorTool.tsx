import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';
import { PromptNotice } from '@/src/components/PromptNotice';

function estimateTokens(text: string): {
  bpeEstimate: number;
  charRuleEstimate: number;
  wordRuleEstimate: number;
  words: number;
  chars: number;
  bytes: number;
  lines: number;
} {
  const chars = text.length;
  const bytes = new TextEncoder().encode(text).length;
  const lines = text ? text.split('\n').length : 0;
  const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;

  if (!text) {
    return { bpeEstimate: 0, charRuleEstimate: 0, wordRuleEstimate: 0, words: 0, chars: 0, bytes: 0, lines: 0 };
  }

  // Heuristic subword tokenizer approximating cl100k / o200k / SentencePiece averages
  const pieces = text.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]|\s+/gu) || [];
  let tokenCount = 0;
  for (const piece of pieces) {
    if (/^\s+$/.test(piece)) {
      if (piece.includes('\n')) tokenCount += (piece.match(/\n/g) || []).length;
      continue;
    }
    if (/^[\p{L}]+$/u.test(piece)) {
      tokenCount += piece.length <= 4 ? 1 : Math.ceil(piece.length / 4.2);
    } else if (/^\d+$/.test(piece)) {
      tokenCount += Math.ceil(piece.length / 2.5);
    } else {
      tokenCount += Math.ceil(piece.length / 1.5);
    }
  }

  return {
    bpeEstimate: tokenCount,
    charRuleEstimate: Math.ceil(chars / 4),
    wordRuleEstimate: Math.ceil(words * 1.33),
    words,
    chars,
    bytes,
    lines,
  };
}

const CONTEXT_WINDOWS = [
  { label: 'Compact Context (8K)', limit: 8192 },
  { label: 'Standard Context (32K)', limit: 32768 },
  { label: 'Large Context (128K)', limit: 128000 },
  { label: 'Extended Context (200K)', limit: 200000 },
  { label: 'Long Context (1M)', limit: 1000000 },
];

export default function AiPromptTokenEstimatorTool({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState(
    'You are a staff TypeScript engineer. Review the following JSON schema and identify any missing validation constraints or edge cases.'
  );
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => estimateTokens(text), [text]);

  const report = useMemo(
    () =>
      `Token Estimation Report\nEstimated Tokens (Subword Heuristic): ${stats.bpeEstimate}\nChars / 4 Rule: ${stats.charRuleEstimate}\nWords x 1.33 Rule: ${stats.wordRuleEstimate}\nWords: ${stats.words}\nCharacters: ${stats.chars}\nUTF-8 Bytes: ${stats.bytes}`,
    [stats]
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(report);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <PromptNotice message="100% Client-Side Heuristic Estimator: Calculates approximate LLM token counts locally from character, subword, and punctuation density. Actual counts vary slightly across OpenAI, Anthropic, and Google tokenizers." />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['Est. Tokens', stats.bpeEstimate],
          ['Chars / 4', stats.charRuleEstimate],
          ['Words', stats.words],
          ['Characters', stats.chars],
          ['UTF-8 Bytes', stats.bytes],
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
        <label htmlFor="pte-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Paste Prompt, Code, or Document Text — {tool.name}
        </label>
        <textarea
          id="pte-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your prompt or context document..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-2.5 font-medium">Context Window Size</th>
              <th className="px-4 py-2.5 font-medium text-right">Usage %</th>
              <th className="px-4 py-2.5 font-medium text-right">Remaining Tokens</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {CONTEXT_WINDOWS.map((win) => {
              const pct = Math.min(100, (stats.bpeEstimate / win.limit) * 100);
              const remaining = Math.max(0, win.limit - stats.bpeEstimate);
              return (
                <tr key={win.label}>
                  <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">{win.label}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {pct.toFixed(2)}%
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {remaining.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Report' : 'Copy Report'}
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(new Blob([report], { type: 'text/plain;charset=utf-8' }), 'token-estimate-report.txt')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .TXT
        </button>
        <button
          type="button"
          onClick={() => setText('')}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
