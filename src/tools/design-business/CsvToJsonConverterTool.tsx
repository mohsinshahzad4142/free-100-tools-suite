import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { copyToClipboard, downloadBlob } from '@/src/utils/formatters';

const SAMPLE_CSV = `id,name,plan,monthly_usd,active
101,Ava Chen,Pro,29,true
102,Marcus Patel,Team,79,true
103,Elena Gomez,Free,0,false`;

export default function CsvToJsonConverterTool({ tool }: { tool: ToolDefinition }) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [hasHeader, setHasHeader] = useState(true);
  const [dynamicTyping, setDynamicTyping] = useState(true);
  const [minifyOutput, setMinifyOutput] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo<
    { ok: true; json: string; rowCount: number } | { ok: false; error: string }
  >(() => {
    if (!csvText.trim()) return { ok: true, json: '', rowCount: 0 };
    const result = Papa.parse(csvText, {
      header: hasHeader,
      dynamicTyping,
      skipEmptyLines: true,
    });

    if (result.errors.length > 0) {
      const first = result.errors[0];
      return { ok: false, error: `Row ${first.row ?? '?'}: ${first.message}` };
    }

    const formatted = JSON.stringify(result.data, null, minifyOutput ? 0 : 2);
    return { ok: true, json: formatted, rowCount: result.data.length };
  }, [csvText, hasHeader, dynamicTyping, minifyOutput]);

  const handleFileSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleCopy = async () => {
    if (!parsed.ok || !parsed.json) return;
    const ok = await copyToClipboard(parsed.json);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".csv,.tsv,.txt,text/csv,text/plain"
        title={`Upload CSV File — ${tool.name}`}
        subtitle="Or paste CSV data directly into the editor below"
        maxSizeMB={25}
        onFilesSelected={handleFileSelected}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            First Row as Header Keys
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={dynamicTyping} onChange={(e) => setDynamicTyping(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            Auto-Parse Numbers &amp; Booleans
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={minifyOutput} onChange={(e) => setMinifyOutput(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 text-blue-600" />
            Minify JSON
          </label>
        </div>

        {parsed.ok && (
          <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {parsed.rowCount} record{parsed.rowCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c2j-in" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">CSV Input</label>
          <textarea
            id="c2j-in"
            rows={10}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">JSON Output</span>
          {parsed.ok ? (
            <pre className="h-[246px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100">
              {parsed.json || 'JSON output appears here.'}
            </pre>
          ) : (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{parsed.error}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!parsed.ok || !parsed.json} onClick={handleCopy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied JSON' : 'Copy JSON'}
        </button>
        <button
          type="button"
          disabled={!parsed.ok || !parsed.json}
          onClick={() => parsed.ok && downloadBlob(new Blob([parsed.json], { type: 'application/json;charset=utf-8' }), 'converted.json')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download .JSON
        </button>
        <button type="button" onClick={() => setCsvText('')} className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  );
}
