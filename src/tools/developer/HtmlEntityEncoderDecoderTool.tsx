import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/formatters';

const NAMED_ENCODE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const NAMED_DECODE_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  pound: '£',
  mdash: '—',
  ndash: '–',
  hellip: '…',
};

function encodeEntities(input: string, encodeNonAscii: boolean): string {
  let out = '';
  for (const ch of input) {
    if (NAMED_ENCODE_MAP[ch]) {
      out += NAMED_ENCODE_MAP[ch];
    } else {
      const code = ch.codePointAt(0) ?? 0;
      if (encodeNonAscii && code > 127) {
        out += `&#${code};`;
      } else {
        out += ch;
      }
    }
  }
  return out;
}

function decodeEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) => NAMED_DECODE_MAP[name.toLowerCase()] ?? full);
}

export default function HtmlEntityEncoderDecoderTool({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [encodeNonAscii, setEncodeNonAscii] = useState(false);
  const [input, setInput] = useState('<div class="banner">Pricing & FAQ — "Free" © 2026</div>');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';
    return mode === 'encode' ? encodeEntities(input, encodeNonAscii) : decodeEntities(input);
  }, [input, mode, encodeNonAscii]);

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
              {m} Entities
            </button>
          ))}
        </div>

        {mode === 'encode' && (
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={encodeNonAscii}
              onChange={(e) => setEncodeNonAscii(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-blue-600"
            />
            Encode non-ASCII characters (©, —, emojis) as numeric entities
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="hee-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Input — {tool.name}
          </label>
          <textarea
            id="hee-in"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {mode === 'encode' ? 'Escaped HTML Entities' : 'Decoded Plain Text'}
          </span>
          <textarea
            readOnly
            rows={8}
            value={output}
            aria-label="Entity conversion output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!output} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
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
