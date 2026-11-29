export function validatePdfFile(file: File): string | null {
  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
  if (!isPdfMime && !isPdfExt) {
    return `"${file.name}" does not appear to be a valid PDF file (.pdf).`;
  }
  return null;
}

export function formatPdfDate(date: Date | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return 'Not specified';
  return date.toLocaleString();
}
