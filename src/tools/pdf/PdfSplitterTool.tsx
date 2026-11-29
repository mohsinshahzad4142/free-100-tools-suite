import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Download, Loader2, RotateCcw, Scissors, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { downloadBlob, formatBytes, getBaseFilename, parsePageRanges } from '@/src/utils/formatters';

type SplitMode = 'ranges' | 'every-n' | 'individual';

interface SplitOutput {
  name: string;
  blob: Blob;
  pageCount: number;
}

export default function PdfSplitterTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<SplitMode>('ranges');
  const [rangeInput, setRangeInput] = useState<string>('1-2');
  const [everyN, setEveryN] = useState<number>(1);
  const [outputs, setOutputs] = useState<SplitOutput[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (files: File[]) => {
    setError(null);
    setOutputs([]);
    try {
      const f = files[0];
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setBytes(buf);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}` : '1');
    } catch {
      setError('Unable to load PDF. Ensure the file is valid and not password-protected.');
    }
  };

  const runSplit = async () => {
    if (!bytes || !file) return;
    setProcessing(true);
    setError(null);
    setOutputs([]);

    try {
      const srcDoc = await PDFDocument.load(bytes);
      const base = getBaseFilename(file.name);
      const groups: { label: string; indices: number[] }[] = [];

      if (mode === 'individual') {
        for (let i = 0; i < pageCount; i++) {
          groups.push({ label: `${base}-page-${i + 1}.pdf`, indices: [i] });
        }
      } else if (mode === 'every-n') {
        const chunk = Math.max(1, everyN);
        let part = 1;
        for (let i = 0; i < pageCount; i += chunk) {
          const indices: number[] = [];
          for (let j = i; j < Math.min(i + chunk, pageCount); j++) {
            indices.push(j);
          }
          groups.push({ label: `${base}-part-${part}.pdf`, indices });
          part++;
        }
      } else {
        const segments = rangeInput.split(';').map((s) => s.trim()).filter(Boolean);
        // Support comma-separated ranges as separate output PDFs if user types "1-2, 3-4" OR single group if only one segment
        const commaSegments =
          segments.length > 1 ? segments : rangeInput.split(',').map((s) => s.trim()).filter(Boolean);
        if (commaSegments.length === 0) {
          setError('Enter page ranges like "1-3, 4-6".');
          setProcessing(false);
          return;
        }
        for (let idx = 0; idx < commaSegments.length; idx++) {
          const parsed = parsePageRanges(commaSegments[idx], pageCount);
          if (parsed.error) {
            setError(parsed.error);
            setProcessing(false);
            return;
          }
          groups.push({
            label: `${base}-split-${idx + 1}.pdf`,
            indices: parsed.indices,
          });
        }
      }

      const created: SplitOutput[] = [];
      for (const group of groups) {
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, group.indices);
        copied.forEach((p) => outDoc.addPage(p));
        const saved = await outDoc.save();
        created.push({
          name: group.label,
          blob: new Blob([new Uint8Array(saved)], { type: 'application/pdf' }),
          pageCount: group.indices.length,
        });
      }
      setOutputs(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Splitting failed.');
    } finally {
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    if (outputs.length === 0 || !file) return;
    const zip = new JSZip();
    outputs.forEach((out) => zip.file(out.name, out.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${getBaseFilename(file.name)}-split-pdfs.zip`);
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setOutputs([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF to run ${tool.name}`}
          subtitle="Split by page ranges, fixed intervals, or individual pages"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900 dark:text-white truncate">{file.name}</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {pageCount} pages · {formatBytes(file.size)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['ranges', 'Split by Ranges'],
                ['every-n', 'Every N Pages'],
                ['individual', 'All Pages Individually'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  mode === m
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'ranges' && (
            <div>
              <label htmlFor="split-range" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Output Ranges (comma-separated ranges produce separate PDFs, e.g. <code className="font-mono">1-3, 4-6</code>)
              </label>
              <input
                id="split-range"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="1-3, 4-6"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          {mode === 'every-n' && (
            <div className="max-w-xs">
              <label htmlFor="split-n" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Pages per Split PDF
              </label>
              <input
                id="split-n"
                type="number"
                min={1}
                max={Math.max(1, pageCount)}
                value={everyN}
                onChange={(e) => setEveryN(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={runSplit}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {processing ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Scissors className="w-4 h-4" aria-hidden="true" />}
              Split PDF
            </button>

            {outputs.length > 1 && (
              <button
                type="button"
                onClick={downloadZip}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download All ({outputs.length} PDFs) as ZIP
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          {outputs.length > 0 && (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
              {outputs.map((out) => (
                <li key={out.name} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">{out.name}</p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {out.pageCount} {out.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(out.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(out.blob, out.name)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
