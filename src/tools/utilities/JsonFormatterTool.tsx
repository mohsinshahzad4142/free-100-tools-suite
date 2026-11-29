import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function locateJsonError(input: string, errMessage: string): string {
  // V8 / Chrome includes "at position 123" or "line X column Y"
  const lineColMatch = errMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return `Syntax error at line ${lineColMatch[1]}, column ${lineColMatch[2]}: ${errMessage}`;
  }
  const posMatch = errMessage.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = input.slice(0, pos);
    const lines = slice.split('\n');
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    return `Syntax error at line ${line}, column ${col}: ${errMessage}`;
  }
  return `Invalid JSON: ${errMessage}`;
}

export default function JsonFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('{\n  "suite": "ToolDeck",\n  "clientSide": true,\n  "toolsLive": 40\n}');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runFormat = (mode: 'beautify' | 'minify' | 'validate') => {
    setError(null);
    setStatusMsg(null);
    if (!input.trim()) {
      setError('Paste or type JSON data first.');
      return;
    }
    try {
      const parsed = JSON.parse(input);
      if (mode === 'beautify') {
        const pretty = JSON.stringify(parsed, null, indent);
        setOutput(pretty);
        setStatusMsg(`Valid JSON · Formatted with ${indent}-space indentation`);
      } else if (mode === 'minify') {
        const mini = JSON.stringify(parsed);
        setOutput(mini);
        setStatusMsg(`Valid JSON · Minified to ${mini.length.toLocaleString()} characters`);
      } else {
        const pretty = JSON.stringify(parsed, null, indent);
        setOutput(pretty);
        setStatusMsg('Valid JSON syntax confirmed.');
      }
    } catch (err) {
      setOutput('');
      const msg = err instanceof Error ? err.message : 'Unable to parse JSON.';
      setError(locateJsonError(input, msg));
    }
  };

  const handleCopy = async () => {
    const target = output || input;
    if (!target.trim()) return;
    const ok = await copyToClipboard(target);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runFormat('beautify')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-700"
          >
            Beautify JSON
          </button>
          <button
            type="button"
            onClick={() => runFormat('minify')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Minify
          </button>
          <button
            type="button"
            onClick={() => runFormat('validate')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Validate
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="json-indent" className="text-slate-600 dark:text-slate-400">Indent:</label>
          <select
            id="json-indent"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value) as 2 | 4)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="font-mono">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="json-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Raw JSON Input — {tool.name}
          </label>
          <textarea
            id="json-in"
            rows={11}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(null);
              setStatusMsg(null);
            }}
            spellCheck={false}
            placeholder='{"key": "value"}'
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="json-out" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Formatted / Minified JSON Output
          </label>
          <textarea
            id="json-out"
            readOnly
            rows={11}
            value={output}
            spellCheck={false}
            placeholder="Click Beautify, Minify, or Validate to see output..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!output && !input.trim()}
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied JSON' : 'Copy Output'}
        </button>
        <button
          type="button"
          disabled={!output}
          onClick={() => downloadBlob(new Blob([output], { type: 'application/json;charset=utf-8' }), 'formatted.json')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .JSON
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
            setError(null);
            setStatusMsg(null);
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
