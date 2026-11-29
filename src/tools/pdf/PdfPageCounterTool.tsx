import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Check, Copy, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { copyToClipboard, formatBytes } from '@/src/utils/formatters';

interface PdfCountSummary {
  name: string;
  size: number;
  pageCount: number;
  dimensions: string;
}

export default function PdfPageCounterTool({ tool }: { tool: ToolDefinition }) {
  const [summaries, setSummaries] = useState<PdfCountSummary[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    const results: PdfCountSummary[] = [];
    try {
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const count = doc.getPageCount();
        let dim = '—';
        if (count > 0) {
          const { width, height } = doc.getPage(0).getSize();
          const inW = (width / 72).toFixed(2);
          const inH = (height / 72).toFixed(2);
          dim = `${Math.round(width)} × ${Math.round(height)} pt (${inW} × ${inH} in)`;
        }
        results.push({
          name: file.name,
          size: file.size,
          pageCount: count,
          dimensions: dim,
        });
      }
      setSummaries((prev) => [...prev, ...results]);
    } catch {
      setError('Could not inspect one of the PDF files. Ensure they are valid, unencrypted PDFs.');
    }
  };

  const totalPages = summaries.reduce((sum, s) => sum + s.pageCount, 0);
  const totalBytes = summaries.reduce((sum, s) => sum + s.size, 0);

  const handleCopy = async () => {
    const lines = summaries.map((s) => `${s.name}\t${s.pageCount} pages\t${formatBytes(s.size)}\t${s.dimensions}`);
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title={`Drop one or more PDFs for ${tool.name}`}
        subtitle="Instantly count pages and inspect page dimensions without uploading"
        validateFile={validatePdfFile}
        onFilesSelected={handleFiles}
      />

      {summaries.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Files Analyzed</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-white">
                {summaries.length}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Page Count</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-blue-600 dark:text-blue-400">
                {totalPages}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Combined Size</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-white">
                {formatBytes(totalBytes)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">File Name</th>
                  <th className="px-4 py-3 text-right font-medium">Pages</th>
                  <th className="px-4 py-3 text-right font-medium">Size</th>
                  <th className="px-4 py-3 text-left font-medium">Page 1 Dimensions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {summaries.map((item, idx) => (
                  <tr key={`${item.name}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">{item.name}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {item.pageCount}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {formatBytes(item.size)}
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
                      {item.dimensions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied ? 'Copied Summary' : 'Copy Table'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSummaries([]);
                setError(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Clear
            </button>
          </div>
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
