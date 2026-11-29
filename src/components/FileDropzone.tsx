import { useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxSizeMB?: number;
  title: string;
  subtitle: string;
  onFilesSelected: (files: File[]) => void;
  validateFile?: (file: File) => string | null;
}

export function FileDropzone({
  accept,
  multiple = false,
  maxSizeMB = 100,
  title,
  subtitle,
  onFilesSelected,
  validateFile,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    setError(null);
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const maxBytes = maxSizeMB * 1024 * 1024;
    const validFiles: File[] = [];

    for (const file of files) {
      if (file.size === 0) {
        setError(`"${file.name}" is empty (0 bytes). Please choose a valid file.`);
        return;
      }
      if (file.size > maxBytes) {
        setError(`"${file.name}" exceeds the ${maxSizeMB} MB browser memory limit.`);
        return;
      }
      if (validateFile) {
        const customError = validateFile(file);
        if (customError) {
          setError(customError);
          return;
        }
      }
      validFiles.push(file);
    }

    onFilesSelected(multiple ? validFiles : [validFiles[0]]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isDragging
            ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/50 hover:border-blue-500 dark:hover:border-blue-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="sr-only"
          aria-label={title}
        />
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Processed locally in your browser · Max {maxSizeMB} MB per file
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
