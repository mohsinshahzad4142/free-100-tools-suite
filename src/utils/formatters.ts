export function formatBytes(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function getBaseFilename(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0) return filename;
  return filename.slice(0, lastDot);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Parses 1-indexed page ranges like "1, 3, 5-7" into sorted unique 0-indexed page indices.
 */
export function parsePageRanges(input: string, totalPages: number): { indices: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { indices: [], error: 'Enter at least one page number or range (for example: 1, 3-5).' };
  }
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const page = Number(part);
      if (page < 1 || page > totalPages) {
        return { indices: [], error: `Page ${page} is out of range (1–${totalPages}).` };
      }
      selected.add(page - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end > totalPages || start > end) {
        return { indices: [], error: `Invalid range "${part}". Valid pages are 1–${totalPages}.` };
      }
      for (let p = start; p <= end; p++) {
        selected.add(p - 1);
      }
    } else {
      return { indices: [], error: `Unrecognized page syntax "${part}". Use numbers and hyphens like 1, 3-5.` };
    }
  }

  return { indices: Array.from(selected).sort((a, b) => a - b) };
}

export function greatestCommonDivisor(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatAspectRatio(width: number, height: number): string {
  if (!width || !height) return '—';
  const gcd = greatestCommonDivisor(width, height);
  const rw = width / gcd;
  const rh = height / gcd;
  const decimal = (width / height).toFixed(2);
  if (rw <= 32 && rh <= 32) {
    return `${rw}:${rh} (${decimal})`;
  }
  return `${decimal}:1`;
}
