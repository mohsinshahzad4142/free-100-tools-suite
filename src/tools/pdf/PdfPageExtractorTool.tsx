import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { downloadBlob, formatBytes, getBaseFilename, parsePageRanges } from '@/src/utils/formatters';

export default function PdfPageExtractorTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeInput, setRangeInput] = useState<string>('1');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [extractedCount, setExtractedCount] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (files: File[]) => {
    setError(null);
    setOutputBlob(null);
    try {
      const f = files[0];
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setBytes(buf);
      setPageCount(count);
      setRangeInput(count >= 3 ? '1, 3' : '1');
    } catch {
      setError('Unable to read PDF file. Ensure it is unencrypted and valid.');
    }
  };

  const extractPages = async () => {
    if (!bytes || !file) return;
    setProcessing(true);
    setError(null);
    setOutputBlob(null);

    try {
      const parsed = parsePageRanges(rangeInput, pageCount);
      if (parsed.error) {
        setError(parsed.error);
        setProcessing(false);
        return;
      }

      const srcDoc = await PDFDocument.load(bytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, parsed.indices);
      copied.forEach((p) => outDoc.addPage(p));
      const saved = await outDoc.save();
      setExtractedCount(parsed.indices.length);
      setOutputBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract pages.');
    } finally {
      setProcessing(false);
    }
  };

  const toggleSinglePage = (pageNum: number) => {
    const parsed = parsePageRanges(rangeInput, pageCount);
    const currentSet = new Set<number>(parsed.error ? [] : parsed.indices.map((i) => i + 1));
    if (currentSet.has(pageNum)) {
      currentSet.delete(pageNum);
    } else {
      currentSet.add(pageNum);
    }
    const sorted = Array.from(currentSet).sort((a, b) => a - b);
    setRangeInput(sorted.join(', '));
    setOutputBlob(null);
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setOutputBlob(null);
    setError(null);
  };

  const parsedPreview = pageCount > 0 ? parsePageRanges(rangeInput, pageCount) : { indices: [] };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Extract specific pages like 1,3,5-7 into a standalone PDF"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900 dark:text-white truncate">{file.name}</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {pageCount} total pages · {formatBytes(file.size)}
            </span>
          </div>

          <div>
            <label htmlFor="extract-pages" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Pages to Extract (e.g. <code className="font-mono">1, 3, 5-7</code>)
            </label>
            <input
              id="extract-pages"
              type="text"
              value={rangeInput}
              onChange={(e) => {
                setRangeInput(e.target.value);
                setOutputBlob(null);
              }}
              placeholder="1, 3, 5-7"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono"
            />
          </div>

          {pageCount <= 40 && (
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                Or click page numbers to toggle selection:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((pNum) => {
                  const selected = !parsedPreview.error && parsedPreview.indices.includes(pNum - 1);
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => toggleSinglePage(pNum)}
                      className={`min-w-[36px] rounded-md border px-2.5 py-1.5 text-xs font-mono tabular-nums transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={extractPages}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Extract Pages
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, `${getBaseFilename(file.name)}-extracted.pdf`)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download PDF ({extractedCount} {extractedCount === 1 ? 'page' : 'pages'} · {formatBytes(outputBlob.size)})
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
