export interface LoadedImage {
  file: File;
  image: HTMLImageElement;
  objectUrl: string;
  width: number;
  height: number;
}

export function loadImageFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        file,
        image: img,
        objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to decode "${file.name}" as a supported browser image.`));
    };
    img.src = objectUrl;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode output as ${mimeType}. Your browser may not support this format.`));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export function validateImageMime(file: File, allowedMimes?: string[]): string | null {
  if (!file.type.startsWith('image/')) {
    return `"${file.name}" is not a recognized image file.`;
  }
  if (allowedMimes && allowedMimes.length > 0 && !allowedMimes.includes(file.type)) {
    const allowedText = allowedMimes.map((m) => m.replace('image/', '').toUpperCase()).join(', ');
    return `"${file.name}" has type ${file.type}. Please upload ${allowedText}.`;
  }
  return null;
}
