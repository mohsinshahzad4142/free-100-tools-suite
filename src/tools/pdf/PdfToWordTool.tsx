import { useState } from 'react';
import DOMPurify from 'dompurify';
import { Check, Copy, Download, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validatePdfFile } from '@/src/utils/pdfHelpers';
import { pdfjsLib } from '@/src/utils/pdfWorker';
import { copyToClipboard, downloadBlob, getBaseFilename } from '@/src/utils/formatters';

interface ExtractedPage {
  pageNumber: number;
  paragraphs: string[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function PdfToWordTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<ExtractedPage[]>([]);
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractText = async (files: File[]) => {
    const selected = files[0];
    setFile(selected);
    setProcessing(true);
    setError(null);
    setPages([]);

    try {
      const buf = await selected.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const extracted: ExtractedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const items = content.items as Array<{ str?: string; transform?: number[]; hasEOL?: boolean }>;

        // Group text runs into visual lines by rounded Y coordinate
        const lines: string[] = [];
        let currentLine = '';
        let lastY: number | null = null;

        for (const item of items) {
          const text = item.str ?? '';
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (currentLine.trim()) lines.push(currentLine.trim());
            currentLine = text;
          } else {
            currentLine += (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ') ? ' ' : '') + text;
          }
          if (y !== null) lastY = y;
          if (item.hasEOL) {
            if (currentLine.trim()) lines.push(currentLine.trim());
            currentLine = '';
            lastY = null;
          }
        }
        if (currentLine.trim()) lines.push(currentLine.trim());

        extracted.push({
          pageNumber: i,
          paragraphs: lines.length > 0 ? lines : ['[No selectable text found on this page — scanned image PDFs require server/OCR.]'],
        });
      }

      setPages(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to extract text from PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const plainText = pages
    .map((p) => `--- Page ${p.pageNumber} ---\n${p.paragraphs.join('\n')}`)
    .join('\n\n');

  const downloadWordDoc = () => {
    if (!file || pages.length === 0) return;

    const bodyFragments = pages
      .map((p) => {
        const heading = `<h2>Page ${p.pageNumber}</h2>`;
        const paras = p.paragraphs.map((line) => `<p>${escapeHtml(line)}</p>`).join('\n');
        return `<section>${heading}\n${paras}</section><hr />`;
      })
      .join('\n');

    const sanitizedBody = DOMPurify.sanitize(bodyFragments);
    const wordHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(getBaseFilename(file.name))}</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #111827; }
  h2 { font-size: 13pt; color: #1e3a8a; margin-top: 18pt; margin-bottom: 6pt; }
  p { margin: 0 0 8pt 0; }
  hr { border: none; border-top: 1px solid #d1d5db; margin: 14pt 0; }
</style>
</head>
<body>
${sanitizedBody}
</body>
</html>`;

    const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
    downloadBlob(blob, `${getBaseFilename(file.name)}.doc`);
  };

  const handleCopy = async () => {
    if (!plainText) return;
    const ok = await copyToClipboard(plainText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPages([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          title={`Drop a PDF for ${tool.name}`}
          subtitle="Extracts structured text locally and exports a Word-compatible .doc file"
          validateFile={validatePdfFile}
          onFilesSelected={extractText}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-sm">
            <span className="font-medium text-slate-900 dark:text-white truncate">{file.name}</span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {processing ? 'Extracting text...' : `${pages.length} pages extracted`}
            </span>
          </div>

          {processing ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" aria-hidden="true" />
              Reading PDF text layers locally...
            </div>
          ) : (
            <>
              <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-5 space-y-6 text-sm">
                {pages.map((p) => (
                  <div key={p.pageNumber} className="space-y-2">
                    <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Page {p.pageNumber}
                    </h3>
                    {p.paragraphs.map((line, i) => (
                      <p key={i} className="leading-relaxed text-slate-800 dark:text-slate-200">
                        {line}
                      </p>
                    ))}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={pages.length === 0}
                  onClick={downloadWordDoc}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download Word (.doc)
                </button>

                <button
                  type="button"
                  disabled={pages.length === 0}
                  onClick={() => {
                    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
                    downloadBlob(blob, `${getBaseFilename(file.name)}.txt`);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export Plain Text (.txt)
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy Text'}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </>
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
