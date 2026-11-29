import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { validateImageMime } from '@/src/utils/imageHelpers';
import { copyToClipboard, downloadBlob, formatBytes, getBaseFilename } from '@/src/utils/formatters';

type OutputMode = 'data-url' | 'raw-base64' | 'html-img' | 'css-bg';

export default function ImageToBase64Tool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [mode, setMode] = useState<OutputMode>('data-url');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (files: File[]) => {
    setError(null);
    const selected = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFile(selected);
        setDataUrl(reader.result);
      } else {
        setError('Unable to encode image into Base64 string.');
      }
    };
    reader.onerror = () => setError('Error reading file from disk.');
    reader.readAsDataURL(selected);
  };

  const getFormattedOutput = (): string => {
    if (!dataUrl) return '';
    if (mode === 'data-url') return dataUrl;
    if (mode === 'raw-base64') return dataUrl.split(',')[1] || '';
    if (mode === 'html-img') return `<img src="${dataUrl}" alt="${file?.name || 'image'}" />`;
    return `background-image: url("${dataUrl}");`;
  };

  const outputText = getFormattedOutput();

  const handleCopy = async () => {
    if (!outputText) return;
    const ok = await copyToClipboard(outputText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setFile(null);
    setDataUrl('');
    setCopied(false);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          maxSizeMB={15}
          title={`Drop an image for ${tool.name}`}
          subtitle="Encodes PNG, JPG, SVG, GIF, or WebP into Base64 Data URLs"
          validateFile={(f) => validateImageMime(f)}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(
                [
                  ['data-url', 'Data URL'],
                  ['raw-base64', 'Raw Base64'],
                  ['html-img', 'HTML <img>'],
                  ['css-bg', 'CSS url()'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === key
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              File: {formatBytes(file.size)} · Output: {outputText.length.toLocaleString()} chars
            </div>
          </div>

          <div>
            <label htmlFor="b64-output" className="sr-only">
              Base64 output
            </label>
            <textarea
              id="b64-output"
              readOnly
              rows={8}
              value={outputText}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied ? 'Copied to Clipboard' : 'Copy String'}
            </button>

            <button
              type="button"
              onClick={() => {
                const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
                downloadBlob(blob, `${getBaseFilename(file.name)}-base64.txt`);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download .TXT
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
