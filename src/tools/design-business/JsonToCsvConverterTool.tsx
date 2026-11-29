import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      Object.assign(out, flattenObject(val as Record<string, unknown>, nextKey));
    } else if (Array.isArray(val)) {
      out[nextKey] = JSON.stringify(val);
    } else {
      out[nextKey] = val;
    }
  }
  return out;
}

const SAMPLE_JSON = `[
  {
    "id": 101,
    "customer": { "name": "Ava Chen", "country": "CA" },
    "plan": "Pro",
    "mrr": 29
  },
  {
    "id": 102,
    "customer": { "name": "Marcus Patel", "country": "US" },
    "plan": "Team",
    "mrr": 79
  }
]`;

export default function JsonToCsvConverterTool({ tool }: { tool: ToolDefinition }) {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [flattenNested, setFlattenNested] = useState(true);
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [copied, setCopied] = useState(false);

  const converted = useMemo<
    { ok: true; csv: string; rowCount: number } | { ok: false; error: string }
  >(() => {
    if (!jsonText.trim()) return { ok: true, csv: '', rowCount: 0 };
    try {
      const parsed: unknown = JSON.parse(jsonText);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) {
        return { ok: false, error: 'JSON array is empty. Provide at least one object record.' };
      }

      const normalized = list.map((item) => {
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          return flattenNested
            ? flattenObject(item as Record<string, unknown>)
            : (item as Record<string, unknown>);
        }
        return { value: item };
      });

      const csv = Papa.unparse(normalized, { delimiter });
      return { ok: true, csv, rowCount: normalized.length };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
    }
  }, [jsonText, flattenNested, delimiter]);

  const handleFileSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const text = await file.text();
    setJsonText(text);
  };

  const handleCopy = async () => {
    if (!converted.ok || !converted.csv) return;
    const ok = await copyToClipboard(converted.csv);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".json,application/json"
        title={`Upload JSON File — ${tool.name}`}
        subtitle="Or paste a JSON array of objects directly below"
        maxSizeMB={25}
        onFilesSelected={handleFileSelected}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={flattenNested} onChange={(e) => setFlattenNested(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            Flatten Nested Objects (e.g. customer.name)
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <span>Delimiter:</span>
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as ',' | ';' | '\t')}
              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (TSV)</option>
            </select>
          </label>
        </div>

        {converted.ok && (
          <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {converted.rowCount} row{converted.rowCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="j2c-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">JSON Input</label>
          <textarea
            id="j2c-in"
            rows={10}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">CSV Output</span>
          {converted.ok ? (
            <pre className="h-[246px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100">
              {converted.csv || 'CSV output appears here.'}
            </pre>
          ) : (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{converted.error}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!converted.ok || !converted.csv} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied CSV' : 'Copy CSV'}
        </button>
        <button
          type="button"
          disabled={!converted.ok || !converted.csv}
          onClick={() => converted.ok && downloadBlob(new Blob([converted.csv], { type: 'text/csv;charset=utf-8' }), delimiter === '\t' ? 'converted.tsv' : 'converted.csv')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download {delimiter === '\t' ? '.TSV' : '.CSV'}
        </button>
        <button type="button" onClick={() => setJsonText('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
