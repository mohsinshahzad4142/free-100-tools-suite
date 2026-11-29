import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Check, Copy, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { formatPdfDate, validatePdfFile } from '@/src/utils/pdfHelpers';
import { copyToClipboard, formatBytes } from '@/src/utils/formatters';

interface MetadataRow {
  label: string;
  value: string;
}

export default function PdfMetadataViewerTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<MetadataRow[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (files: File[]) => {
    setError(null);
    try {
      const f = files[0];
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      let dim = '—';
      if (count > 0) {
        const { width, height } = doc.getPage(0).getSize();
        dim = `${Math.round(width)} × ${Math.round(height)} pt`;
      }

      const data: MetadataRow[] = [
        { label: 'File Name', value: f.name },
        { label: 'File Size', value: `${formatBytes(f.size)} (${f.size.toLocaleString()} bytes)` },
        { label: 'Page Count', value: String(count) },
        { label: 'Page 1 Size', value: dim },
        { label: 'Title', value: doc.getTitle() || 'Not specified' },
        { label: 'Author', value: doc.getAuthor() || 'Not specified' },
        { label: 'Subject', value: doc.getSubject() || 'Not specified' },
        { label: 'Keywords', value: doc.getKeywords() || 'Not specified' },
        { label: 'Creator Application', value: doc.getCreator() || 'Not specified' },
        { label: 'PDF Producer', value: doc.getProducer() || 'Not specified' },
        { label: 'Creation Date', value: formatPdfDate(doc.getCreationDate()) },
        { label: 'Modification Date', value: formatPdfDate(doc.getModificationDate()) },
      ];

      setFile(f);
      setRows(data);
    } catch {
      setError('Unable to read PDF metadata. Ensure the file is valid and unencrypted.');
    }
  };

  const handleCopyJson = async () => {
    const obj: Record<string, string> = {};
    rows.forEach((r) => {
      obj[r.label] = r.value;
    });
    const ok = await copyToClipboard(JSON.stringify(obj, null, 2));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setFile(null);
    setRows([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Inspect title, author, creator, producer, creation date, and page count"
          validateFile={validatePdfFile}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <th className="w-48 px-4 py-2.5 text-left font-medium text-slate-600 dark:text-slate-400">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 font-mono tabular-nums text-xs sm:text-sm text-slate-900 dark:text-slate-100 break-all">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied ? 'Copied JSON' : 'Copy Metadata JSON'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Inspect Another PDF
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
