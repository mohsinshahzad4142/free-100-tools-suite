import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { downloadBlob, formatBytes } from '@/src/utils/formatters';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
  bytes: ArrayBuffer;
}

export default function PdfMergerTool({ tool }: { tool: ToolDefinition }) {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [totalOutputPages, setTotalOutputPages] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddFiles = async (files: File[]) => {
    setError(null);
    setMergedBlob(null);
    try {
      const nextItems: QueuedPdf[] = [];
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        nextItems.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          pageCount: doc.getPageCount(),
          bytes,
        });
      }
      setItems((prev) => [...prev, ...nextItems]);
    } catch (err) {
      setError(
        err instanceof Error && err.message.toLowerCase().includes('encrypt')
          ? 'One of the PDF files is password-encrypted. Please unlock it before merging.'
          : 'Could not read one of the selected PDF files. Ensure they are valid, unencrypted PDFs.'
      );
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setMergedBlob(null);
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setMergedBlob(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const mergeAll = async () => {
    if (items.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const mergedDoc = await PDFDocument.create();
      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.bytes);
        const indices = srcDoc.getPageIndices();
        const copiedPages = await mergedDoc.copyPages(srcDoc, indices);
        copiedPages.forEach((p) => mergedDoc.addPage(p));
      }
      const pdfBytes = await mergedDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      setTotalOutputPages(mergedDoc.getPageCount());
      setMergedBlob(blob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setMergedBlob(null);
    setTotalOutputPages(0);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title={`Drop 2 or more PDFs for ${tool.name}`}
        subtitle="Combine multiple PDF files in any order directly in your browser"
        validateFile={validatePdfFile}
        onFilesSelected={handleAddFiles}
      />

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">{items.length}</strong> files queued (
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {items.reduce((acc, i) => acc + i.pageCount, 0)}
              </strong>{' '}
              total pages)
            </span>
            <span>Use arrows to reorder merge sequence</span>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
            {items.map((item, idx) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {idx + 1}. {item.file.name}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(item.file.size)}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded-md p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing || items.length < 2}
              onClick={mergeAll}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Merge {items.length} PDFs
            </button>

            {mergedBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(mergedBlob, 'merged-document.pdf')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Merged PDF ({totalOutputPages} pages · {formatBytes(mergedBlob.size)})
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Clear All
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
