import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(b64: string): string {
  const cleaned = b64.trim().replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64EncoderDecoderTool({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runTransform = (nextInput: string, nextMode: 'encode' | 'decode') => {
    setError(null);
    if (!nextInput) {
      setOutput('');
      return;
    }
    try {
      setOutput(nextMode === 'encode' ? encodeUtf8Base64(nextInput) : decodeUtf8Base64(nextInput));
    } catch {
      setOutput('');
      setError(
        nextMode === 'decode'
          ? 'Invalid Base64 string or corrupted UTF-8 byte sequence.'
          : 'Unable to encode input string.'
      );
    }
  };

  const handleCopy = async () => {
    if (!output) {
      setError('Enter valid input before copying output.');
      return;
    }
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => {
            setMode('encode');
            runTransform(input, 'encode');
          }}
          className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
            mode === 'encode'
              ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Encode (Text → Base64)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('decode');
            runTransform(input, 'decode');
          }}
          className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors ${
            mode === 'decode'
              ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Decode (Base64 → Text)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="b64t-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {mode === 'encode' ? 'Plain UTF-8 Text' : 'Base64 String'} — {tool.name}
          </label>
          <textarea
            id="b64t-in"
            rows={8}
            value={input}
            onChange={(e) => {
              const v = e.target.value;
              setInput(v);
              runTransform(v, mode);
            }}
            placeholder={mode === 'encode' ? 'Hello ToolDeck 🚀 (UTF-8 supported)' : 'SGVsbG8gVG9vbERlY2sg8J+agA=='}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="b64t-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {mode === 'encode' ? 'Base64 Output' : 'Decoded UTF-8 Text'}
          </label>
          <textarea
            id="b64t-out"
            readOnly
            rows={8}
            value={output}
            placeholder="Output appears automatically..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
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
          onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), `base64-${mode}.txt`)}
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
