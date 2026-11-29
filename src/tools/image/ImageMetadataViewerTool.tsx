import { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw, AlertCircle } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FileDropzone } from '@/src/components/FileDropzone';
import { loadImageFile, validateImageMime, type LoadedImage } from '@/src/utils/imageHelpers';
import { copyToClipboard, formatAspectRatio, formatBytes } from '@/src/utils/formatters';

interface MetadataEntry {
  label: string;
  value: string;
}

function parseJpegExif(buffer: ArrayBuffer): MetadataEntry[] {
  const view = new DataView(buffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
    return [];
  }

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffe1) {
      // APP1 Exif
      const length = view.getUint16(offset, false);
      if (offset + 8 < view.byteLength) {
        const exifHeader = String.fromCharCode(
          view.getUint8(offset + 2),
          view.getUint8(offset + 3),
          view.getUint8(offset + 4),
          view.getUint8(offset + 5)
        );
        if (exifHeader === 'Exif') {
          const tiffStart = offset + 8;
          const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
          const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
          const entries: MetadataEntry[] = [];
          const readAscii = (valOffset: number, count: number) => {
            let str = '';
            for (let i = 0; i < count - 1 && valOffset + i < view.byteLength; i++) {
              const code = view.getUint8(valOffset + i);
              if (code === 0) break;
              str += String.fromCharCode(code);
            }
            return str.trim();
          };

          const ifd0 = tiffStart + firstIfdOffset;
          if (ifd0 + 2 < view.byteLength) {
            const count = view.getUint16(ifd0, littleEndian);
            for (let i = 0; i < count; i++) {
              const entryOffset = ifd0 + 2 + i * 12;
              if (entryOffset + 12 > view.byteLength) break;
              const tag = view.getUint16(entryOffset, littleEndian);
              const type = view.getUint16(entryOffset + 2, littleEndian);
              const valCount = view.getUint32(entryOffset + 4, littleEndian);
              const valueRaw = entryOffset + 8;
              const valueOffset = valCount > 4 ? tiffStart + view.getUint32(valueRaw, littleEndian) : valueRaw;

              if (tag === 0x010f && type === 2) {
                const make = readAscii(valueOffset, valCount);
                if (make) entries.push({ label: 'Camera Make', value: make });
              } else if (tag === 0x0110 && type === 2) {
                const model = readAscii(valueOffset, valCount);
                if (model) entries.push({ label: 'Camera Model', value: model });
              } else if (tag === 0x0131 && type === 2) {
                const sw = readAscii(valueOffset, valCount);
                if (sw) entries.push({ label: 'Software', value: sw });
              } else if (tag === 0x0132 && type === 2) {
                const dt = readAscii(valueOffset, valCount);
                if (dt) entries.push({ label: 'EXIF Date/Time', value: dt });
              } else if (tag === 0x0112 && type === 3) {
                const orient = view.getUint16(valueRaw, littleEndian);
                entries.push({ label: 'EXIF Orientation', value: `Code ${orient}` });
              }
            }
          }
          return entries;
        }
      }
      offset += length;
    } else if ((marker & 0xff00) !== 0xff00) {
      break;
    } else if (marker === 0xffda) {
      break;
    } else {
      if (offset + 2 > view.byteLength) break;
      const segLen = view.getUint16(offset, false);
      offset += segLen;
    }
  }
  return [];
}

export default function ImageMetadataViewerTool({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [rows, setRows] = useState<MetadataEntry[]>([]);
  const [exifRows, setExifRows] = useState<MetadataEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source.objectUrl);
    };
  }, [source]);

  const handleSelect = async (files: File[]) => {
    setError(null);
    try {
      const file = files[0];
      const loaded = await loadImageFile(file);
      setSource(loaded);

      const mp = ((loaded.width * loaded.height) / 1_000_000).toFixed(2);
      const basic: MetadataEntry[] = [
        { label: 'File Name', value: file.name },
        { label: 'MIME Type', value: file.type || 'Unknown' },
        { label: 'File Size', value: `${formatBytes(file.size)} (${file.size.toLocaleString()} bytes)` },
        { label: 'Dimensions', value: `${loaded.width} × ${loaded.height} px` },
        { label: 'Megapixels', value: `${mp} MP` },
        { label: 'Aspect Ratio', value: formatAspectRatio(loaded.width, loaded.height) },
        { label: 'Orientation', value: loaded.width >= loaded.height ? 'Landscape / Square' : 'Portrait' },
        { label: 'Last Modified', value: new Date(file.lastModified).toLocaleString() },
      ];
      setRows(basic);

      if (file.type === 'image/jpeg') {
        const buf = await file.slice(0, 128 * 1024).arrayBuffer();
        setExifRows(parseJpegExif(buf));
      } else {
        setExifRows([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect image metadata.');
    }
  };

  const handleCopyJson = async () => {
    const payload: Record<string, string> = {};
    [...rows, ...exifRows].forEach((r) => {
      payload[r.label] = r.value;
    });
    const ok = await copyToClipboard(JSON.stringify(payload, null, 2));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    if (source) URL.revokeObjectURL(source.objectUrl);
    setSource(null);
    setRows([]);
    setExifRows([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!source ? (
        <FileDropzone
          accept="image/*"
          title={`Drop an image for ${tool.name}`}
          subtitle="Inspect dimensions, aspect ratio, MIME type, byte size, and JPEG EXIF headers"
          validateFile={(f) => validateImageMime(f)}
          onFilesSelected={handleSelect}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
              <img
                src={source.objectUrl}
                alt={source.file.name}
                className="max-h-64 w-full object-contain rounded"
              />
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {rows.map((row) => (
                      <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <th className="w-40 px-4 py-2.5 text-left font-medium text-slate-600 dark:text-slate-400">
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

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Embedded EXIF Header Info
                </h3>
                {exifRows.length > 0 ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    {exifRows.map((entry) => (
                      <div key={entry.label} className="flex justify-between gap-2 border-b border-slate-100 dark:border-slate-800 py-1">
                        <dt className="text-slate-600 dark:text-slate-400">{entry.label}</dt>
                        <dd className="font-mono text-xs text-slate-900 dark:text-slate-100">{entry.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No JPEG APP1 EXIF camera tags found (many web, PNG, WebP, or social-compressed images strip EXIF headers).
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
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
              Inspect Another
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
