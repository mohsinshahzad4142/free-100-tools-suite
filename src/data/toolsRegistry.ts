import { lazy } from 'react';
import type { ToolDefinition } from '@/src/types/tool';

const LIVE_TOOLS: ToolDefinition[] = [
  // 1-10: Image Tools (100% Functional)
  {
    id: 1,
    slug: 'image-compressor',
    name: 'Image Compressor',
    category: 'image-tools',
    description: 'Reduce JPG, WebP, and PNG file sizes directly in your browser with an interactive quality slider and instant size comparison.',
    keywords: ['compress image', 'reduce image size', 'jpg compressor', 'webp compression', 'image optimizer'],
    icon: 'Minimize2',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/image/ImageCompressorTool')),
    howToSteps: [
      'Drop or select a JPG, PNG, or WebP image file (up to 100 MB).',
      'Choose your preferred output format (JPEG or WebP yield the strongest compression).',
      'Drag the quality slider between 10% and 100% to balance visual clarity and byte savings.',
      'Review the before-and-after preview and click Download Compressed Image.',
    ],
    example: {
      title: 'Compressing a high-resolution product photo for faster web loading',
      inputSummary: 'camera-product.jpg · 2.45 MB · 3000 × 2000 px',
      outputSummary: 'camera-product-compressed.webp (78% quality) · 312 KB · -87% saved',
      note: 'Switching a large photo to WebP at 75–82% quality typically cuts payload by 70–88% with minimal visual loss.',
    },
    limitations: [
      'Lossless PNG re-encoding via HTML5 Canvas does not apply lossy palette quantization, so converting a photographic PNG to PNG may increase file size; select JPEG or WebP for smaller files.',
      'Re-encoding via Canvas strips embedded camera EXIF/ICC metadata.',
      'Very large images (e.g., > 8000 px wide) depend on available browser tab memory.',
    ],
    faqs: [
      {
        question: 'Are my images uploaded to a server during compression?',
        answer: 'No. Compression runs 100% locally inside your browser using the HTML5 Canvas API. Your files never leave your device.',
      },
      {
        question: 'Why did my PNG get larger when compressed as PNG?',
        answer: 'Canvas outputs uncompressed 32-bit RGBA PNG streams without palette quantization. For smaller file sizes on photos or screenshots, switch the Output Format dropdown to WebP or JPEG.',
      },
      {
        question: 'What quality setting works best for websites?',
        answer: 'A quality setting between 75% and 85% in WebP or JPEG usually provides the best balance of crisp detail and fast Core Web Vitals.',
      },
    ],
    relatedSlugs: ['image-resizer', 'webp-converter', 'png-to-jpg', 'jpg-to-webp'],
  },
  {
    id: 2,
    slug: 'image-resizer',
    name: 'Image Resizer',
    category: 'image-tools',
    description: 'Resize images to exact pixel dimensions with optional aspect-ratio locking and percentage scaling presets.',
    keywords: ['resize image', 'image dimensions', 'scale photo', 'aspect ratio lock'],
    icon: 'Maximize2',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/image/ImageResizerTool')),
    howToSteps: [
      'Upload any PNG, JPG, or WebP image from your device.',
      'Enter your target width or height in pixels, or click a percentage preset (25%, 50%, 75%, 150%).',
      'Keep Aspect Locked enabled to prevent stretching, or unlock it for custom dimensions.',
      'Click Resize Image and download the resized file in PNG, JPG, or WebP.',
    ],
    example: {
      title: 'Scaling down a 4K hero banner for blog article embeds',
      inputSummary: 'hero-banner.png · 3840 × 2160 px',
      outputSummary: 'hero-banner-1280x720.webp · 1280 × 720 px (Aspect Locked 16:9)',
    },
    limitations: [
      'Upscaling a small image beyond its native dimensions cannot invent new detail and will appear softer.',
      'Maximum canvas dimension is capped at 10,000 × 10,000 px to keep browser memory stable.',
    ],
    faqs: [
      {
        question: 'Does resizing keep transparent backgrounds?',
        answer: 'Yes, when exporting as PNG or WebP, transparent pixels are preserved. If you choose JPG, transparent regions are filled with white.',
      },
      {
        question: 'How does Aspect Lock work?',
        answer: 'When Aspect Locked is active, changing width automatically recalculates height using your original image proportions.',
      },
    ],
    relatedSlugs: ['image-cropper', 'image-compressor', 'image-metadata-viewer', 'webp-converter'],
  },
  {
    id: 3,
    slug: 'jpg-to-png',
    name: 'JPG to PNG Converter',
    category: 'image-tools',
    description: 'Convert JPEG and JPG photographs into lossless PNG files locally in your browser.',
    keywords: ['jpg to png', 'jpeg to png', 'convert jpg to png'],
    icon: 'FileImage',
    isReady: true,
    component: lazy(() => import('@/src/tools/image/JpgToPngTool')),
    howToSteps: [
      'Select or drop a .jpg or .jpeg file into the upload zone.',
      'The browser decodes the JPEG and renders it onto a lossless PNG canvas automatically.',
      'Preview the dimensions and click Download PNG.',
    ],
    example: {
      title: 'Converting a JPEG logo scan into PNG for lossless editing',
      inputSummary: 'logo-scan.jpg · 180 KB · 1200 × 800 px',
      outputSummary: 'logo-scan.png · 640 KB · Lossless PNG',
      note: 'PNG files are lossless, so they are typically larger in bytes than compressed JPEGs.',
    },
    limitations: [
      'Converting a JPG to PNG does not automatically remove a solid background or recover lost JPEG compression artifacts.',
      'Lossless PNG output is normally larger in file size than the original lossy JPG.',
    ],
    faqs: [
      {
        question: 'Does JPG to PNG make the background transparent?',
        answer: 'No. JPEG files do not contain an alpha channel, so the converted PNG keeps the original opaque pixels.',
      },
      {
        question: 'Is there a file count or daily limit?',
        answer: 'No. Because conversion runs directly in your browser, you can convert as many files as you need for free.',
      },
    ],
    relatedSlugs: ['png-to-jpg', 'jpg-to-webp', 'image-compressor', 'image-to-base64'],
  },
  {
    id: 4,
    slug: 'png-to-jpg',
    name: 'PNG to JPG Converter',
    category: 'image-tools',
    description: 'Convert PNG graphics to lightweight JPG files with automatic white background fill for transparency.',
    keywords: ['png to jpg', 'png to jpeg', 'transparent png to white background jpg'],
    icon: 'FileImage',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/image/PngToJpgTool')),
    howToSteps: [
      'Upload a .png file (transparent or opaque).',
      'Adjust the JPG quality slider and choose a background fill color (defaults to #FFFFFF white).',
      'Click Download JPG to save the converted image.',
    ],
    example: {
      title: 'Converting a transparent UI screenshot into a lightweight JPG',
      inputSummary: 'dashboard-ui.png · 1.4 MB (with alpha channel)',
      outputSummary: 'dashboard-ui.jpg (90% quality, #FFFFFF fill) · 215 KB',
    },
    limitations: [
      'The JPG format does not support transparency; any transparent area is flattened onto your selected background color.',
    ],
    faqs: [
      {
        question: 'Why does PNG to JPG fill transparent areas with white?',
        answer: 'JPEG does not support an alpha transparency channel. Without filling the canvas first, browsers render transparent pixels as solid black. ToolDeck fills with white (#FFFFFF) by default, and lets you pick another color if needed.',
      },
      {
        question: 'Will converting PNG to JPG reduce file size?',
        answer: 'Yes, for most screenshots and photos, converting to JPG at 85–90% quality cuts file size significantly.',
      },
    ],
    relatedSlugs: ['jpg-to-png', 'png-to-webp', 'image-compressor', 'image-resizer'],
  },
  {
    id: 5,
    slug: 'webp-converter',
    name: 'WebP Converter',
    category: 'image-tools',
    description: 'Convert PNG, JPG, GIF, BMP, or SVG images into modern WebP format for faster websites.',
    keywords: ['webp converter', 'convert to webp', 'image to webp'],
    icon: 'FileImage',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/image/WebpConverterTool')),
    howToSteps: [
      'Upload any supported browser image (JPG, PNG, BMP, GIF, or SVG).',
      'Set your desired WebP quality slider (default 85%).',
      'Check the byte savings and click Download WebP.',
    ],
    example: {
      title: 'Preparing hero assets in WebP for Core Web Vitals',
      inputSummary: 'landing-hero.png · 1.85 MB',
      outputSummary: 'landing-hero.webp (85% quality) · 240 KB · -87% reduction',
    },
    limitations: [
      'Animated GIFs are converted to a single static WebP frame because HTML5 Canvas renders the first frame.',
    ],
    faqs: [
      {
        question: 'Does WebP preserve PNG transparency?',
        answer: 'Yes. WebP supports full alpha channel transparency at a fraction of PNG file size.',
      },
      {
        question: 'Are WebP images supported by modern browsers?',
        answer: 'Yes, Chrome, Safari, Firefox, Edge, and mobile browsers all support WebP natively.',
      },
    ],
    relatedSlugs: ['png-to-webp', 'jpg-to-webp', 'image-compressor', 'image-resizer'],
  },
  {
    id: 6,
    slug: 'image-cropper',
    name: 'Image Cropper',
    category: 'image-tools',
    description: 'Crop images visually with a draggable selection box, corner resize handle, and social aspect presets.',
    keywords: ['crop image', 'photo cropper', '1:1 crop', '16:9 crop'],
    icon: 'Crop',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/image/ImageCropperTool')),
    howToSteps: [
      'Upload an image to load it onto the interactive crop canvas.',
      'Choose an aspect ratio preset (Free, 1:1, 16:9, 4:3, 3:2, or 9:16).',
      'Drag the crop box to reposition or pull the bottom-right handle to resize, or fine-tune exact pixel offsets.',
      'Click Apply Crop and Download Cropped.',
    ],
    example: {
      title: 'Cropping a wide landscape photograph into a 1:1 profile avatar',
      inputSummary: 'portrait-wide.jpg · 1920 × 1080 px',
      outputSummary: 'portrait-wide-cropped.png · 1000 × 1000 px (1:1 preset)',
    },
    limitations: [
      'Extremely large images are scaled visually to fit your viewport while cropping at full original pixel coordinates.',
    ],
    faqs: [
      {
        question: 'Can I export the cropped image in a specific format?',
        answer: 'Yes, choose PNG, JPG, or WebP from the export format selector before clicking Apply Crop.',
      },
    ],
    relatedSlugs: ['image-resizer', 'image-compressor', 'image-metadata-viewer', 'image-to-pdf'],
  },
  {
    id: 7,
    slug: 'image-to-base64',
    name: 'Image to Base64',
    category: 'image-tools',
    description: 'Convert images into Base64 Data URLs, raw Base64 strings, HTML img snippets, or CSS background rules.',
    keywords: ['image to base64', 'data url generator', 'base64 image'],
    icon: 'FileCode2',
    isReady: true,
    component: lazy(() => import('@/src/tools/image/ImageToBase64Tool')),
    howToSteps: [
      'Drop any image file up to 15 MB into the encoder.',
      'Switch between Data URL, Raw Base64, HTML <img>, or CSS url() output tabs.',
      'Click Copy String or Download .TXT.',
    ],
    example: {
      title: 'Inlining a crisp SVG or small PNG icon directly into CSS',
      inputSummary: 'badge-icon.png · 2.1 KB',
      outputSummary: 'data:image/png;base64,iVBORw0KGgo... · 2,848 chars',
    },
    limitations: [
      'Base64 encoding increases payload size by roughly 33%; avoid embedding large multi-megabyte photos directly in HTML or CSS.',
    ],
    faqs: [
      {
        question: 'When should I use Base64 images?',
        answer: 'Base64 Data URLs are ideal for tiny UI icons, email templates, or offline single-file HTML bundles under ~15 KB.',
      },
    ],
    relatedSlugs: ['image-compressor', 'image-metadata-viewer', 'jpg-to-png', 'webp-converter'],
  },
  {
    id: 8,
    slug: 'image-metadata-viewer',
    name: 'Image Metadata Viewer',
    category: 'image-tools',
    description: 'Inspect image pixel dimensions, aspect ratio, megapixels, MIME type, file size, and JPEG EXIF headers locally.',
    keywords: ['image metadata', 'exif viewer', 'image dimensions checker'],
    icon: 'Info',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/image/ImageMetadataViewerTool')),
    howToSteps: [
      'Drop or upload an image file.',
      'Review the decoded dimensions, aspect ratio, byte size, and MIME type immediately.',
      'For JPEG photos with camera metadata, inspect the extracted EXIF header section or click Copy Metadata JSON.',
    ],
    example: {
      title: 'Checking aspect ratio and camera EXIF before publishing',
      inputSummary: 'street-photo.jpg · 3.8 MB',
      outputSummary: '4032 × 3024 px · 12.19 MP · 4:3 (1.33) · EXIF Make/Model & Date',
    },
    limitations: [
      'Most messaging apps and social platforms strip EXIF headers before download, so only original camera JPEGs typically retain Make/Model/Date tags.',
      'ToolDeck reads standard IFD0 JPEG EXIF tags cleanly in-browser without loading heavy binary libraries.',
    ],
    faqs: [
      {
        question: 'Why does EXIF say "No JPEG APP1 EXIF camera tags found"?',
        answer: 'PNG, WebP, screenshots, and images downloaded from social apps usually do not store camera EXIF headers.',
      },
    ],
    relatedSlugs: ['pdf-metadata-viewer', 'image-resizer', 'image-cropper', 'image-compressor'],
  },
  {
    id: 9,
    slug: 'png-to-webp',
    name: 'PNG to WebP Converter',
    category: 'image-tools',
    description: 'Convert lossless or transparent PNG files to WebP with major byte savings and alpha preservation.',
    keywords: ['png to webp', 'transparent webp', 'convert png to webp'],
    icon: 'FileImage',
    isReady: true,
    component: lazy(() => import('@/src/tools/image/PngToWebpTool')),
    howToSteps: [
      'Drop a .png image file.',
      'Adjust the WebP quality slider (85% is ideal for crisp UI graphics).',
      'Download your WebP file.',
    ],
    example: {
      title: 'Optimizing transparent UI illustrations for production',
      inputSummary: 'feature-card.png · 940 KB',
      outputSummary: 'feature-card.webp · 142 KB · -85% reduction (transparency preserved)',
    },
    limitations: [
      'Only accepts PNG files; use the general WebP Converter for other formats.',
    ],
    faqs: [
      {
        question: 'Does PNG to WebP keep transparent backgrounds?',
        answer: 'Yes, transparency is preserved cleanly.',
      },
    ],
    relatedSlugs: ['webp-converter', 'jpg-to-webp', 'png-to-jpg', 'image-compressor'],
  },
  {
    id: 10,
    slug: 'jpg-to-webp',
    name: 'JPG to WebP Converter',
    category: 'image-tools',
    description: 'Convert JPG and JPEG photos to modern WebP format to speed up page loads without visible quality loss.',
    keywords: ['jpg to webp', 'jpeg to webp', 'convert jpg to webp'],
    icon: 'FileImage',
    isReady: true,
    component: lazy(() => import('@/src/tools/image/JpgToWebpTool')),
    howToSteps: [
      'Select a .jpg or .jpeg photo.',
      'Fine-tune the WebP quality slider and inspect the live size comparison.',
      'Click Download WebP.',
    ],
    example: {
      title: 'Converting JPEG photography for a fast e-commerce catalog',
      inputSummary: 'catalog-item.jpg · 780 KB',
      outputSummary: 'catalog-item.webp (85% quality) · 295 KB · -62% reduction',
    },
    limitations: [
      'Only accepts JPEG files; EXIF metadata is stripped during Canvas re-encoding.',
    ],
    faqs: [
      {
        question: 'Is WebP smaller than JPG at similar visual quality?',
        answer: 'Typically yes—WebP achieves 25–35% smaller file sizes than equivalent JPEG quality.',
      },
    ],
    relatedSlugs: ['webp-converter', 'png-to-webp', 'jpg-to-png', 'image-compressor'],
  },

  // 11-20: PDF Tools (100% Functional)
  {
    id: 11,
    slug: 'pdf-merger',
    name: 'PDF Merger',
    category: 'pdf-tools',
    description: 'Combine multiple PDF documents into a single ordered PDF file directly in your browser.',
    keywords: ['merge pdf', 'combine pdf', 'join pdf files'],
    icon: 'Files',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/pdf/PdfMergerTool')),
    howToSteps: [
      'Upload 2 or more PDF files.',
      'Use the up/down arrow buttons to arrange the documents in your exact desired order.',
      'Click Merge PDFs and download the combined PDF.',
    ],
    example: {
      title: 'Combining an invoice, contract, and receipt into one packet',
      inputSummary: 'contract.pdf (4p) + invoice.pdf (1p) + receipt.pdf (1p)',
      outputSummary: 'merged-document.pdf · 6 pages',
    },
    limitations: [
      'Password-encrypted PDFs must be unlocked before merging in the browser.',
      'Merging dozens of very large (>50 MB) scanned PDFs may hit browser tab RAM limits.',
    ],
    faqs: [
      {
        question: 'Does merging PDFs upload my contracts anywhere?',
        answer: 'Never. Merging happens locally using pdf-lib inside your browser memory.',
      },
      {
        question: 'Can I reorder files before merging?',
        answer: 'Yes. Use the arrow controls next to each queued PDF to adjust its position.',
      },
    ],
    relatedSlugs: ['pdf-splitter', 'pdf-page-extractor', 'image-to-pdf', 'pdf-compressor'],
  },
  {
    id: 12,
    slug: 'pdf-splitter',
    name: 'PDF Splitter',
    category: 'pdf-tools',
    description: 'Split a multi-page PDF by custom page ranges, fixed intervals, or individual pages with ZIP download.',
    keywords: ['split pdf', 'separate pdf pages', 'pdf range splitter'],
    icon: 'Scissors',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/pdf/PdfSplitterTool')),
    howToSteps: [
      'Drop a multi-page PDF file.',
      'Choose Split by Ranges (e.g. 1-3, 4-6), Every N Pages, or All Pages Individually.',
      'Click Split PDF and download individual PDFs or all parts bundled as a ZIP archive.',
    ],
    example: {
      title: 'Separating a 6-page report into two 3-page handouts',
      inputSummary: 'annual-report.pdf (6 pages) · Ranges: 1-3, 4-6',
      outputSummary: 'annual-report-split-1.pdf (3p) & annual-report-split-2.pdf (3p) in ZIP',
    },
    limitations: [
      'Encrypted/password-protected PDFs cannot be split without unlocking first.',
    ],
    faqs: [
      {
        question: 'How do I download all split PDFs at once?',
        answer: 'When your split produces 2 or more PDF files, a Download All as ZIP button appears automatically.',
      },
    ],
    relatedSlugs: ['pdf-page-extractor', 'pdf-merger', 'pdf-page-counter', 'pdf-rotate-pages'],
  },
  {
    id: 13,
    slug: 'pdf-compressor',
    name: 'PDF Compressor',
    category: 'pdf-tools',
    description: 'Optimize PDF structure losslessly or rasterize heavy scanned pages with adjustable DPI and JPEG quality.',
    keywords: ['compress pdf', 'reduce pdf size', 'optimize pdf'],
    icon: 'FileArchive',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/pdf/PdfCompressorTool')),
    howToSteps: [
      'Upload a PDF document.',
      'Choose Structure Optimization (keeps vector text sharp) or Scan & Image Compression (re-encodes pages as compressed JPEGs).',
      'Click Compress PDF, check the size reduction, and download.',
    ],
    example: {
      title: 'Shrinking a bloated 8 MB scanned document for email attachment limits',
      inputSummary: 'scanned-forms.pdf · 8.2 MB (10 pages)',
      outputSummary: 'scanned-forms-compressed.pdf (Scan mode, 65% quality) · 1.4 MB · -83% saved',
    },
    limitations: [
      'Lossless structure optimization only trims redundant objects/metadata—PDFs that are already well-packed may see minimal reduction.',
      'Scan & Image Compression rasterizes pages via Canvas, which achieves dramatic size drops on scans but flattens selectable text.',
    ],
    faqs: [
      {
        question: 'Which compression mode should I choose?',
        answer: 'Use Structure Optimization for digital text documents you still want searchable, and Scan & Image Compression for large photo/scanner PDFs.',
      },
    ],
    relatedSlugs: ['pdf-merger', 'pdf-to-image', 'image-compressor', 'pdf-metadata-viewer'],
  },
  {
    id: 14,
    slug: 'pdf-to-image',
    name: 'PDF to Image',
    category: 'pdf-tools',
    description: 'Render PDF pages into crisp PNG or JPG images via HTML5 Canvas with individual or ZIP download.',
    keywords: ['pdf to image', 'pdf to png', 'pdf to jpg', 'render pdf'],
    icon: 'FileOutput',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/pdf/PdfToImageTool')),
    howToSteps: [
      'Upload any unencrypted PDF document.',
      'Select PNG or JPG output and choose a resolution scale (1.0×, 1.5×, or 2.0×).',
      'Save individual page images or click Download All as ZIP.',
    ],
    example: {
      title: 'Exporting presentation slides from a PDF deck as PNGs',
      inputSummary: 'pitch-deck.pdf · 8 pages · Scale 1.5× PNG',
      outputSummary: 'pitch-deck-images.zip containing 8 high-resolution PNG files',
    },
    limitations: [
      'Rendering 50+ pages at 2.0× scale consumes significant browser memory; use 1.0× or 1.5× for long documents.',
    ],
    faqs: [
      {
        question: 'Is PNG or JPG better for PDF pages?',
        answer: 'Choose PNG for crisp text, charts, and diagrams; choose JPG if your PDF contains mostly photographs and you want smaller image files.',
      },
    ],
    relatedSlugs: ['image-to-pdf', 'pdf-compressor', 'pdf-page-counter', 'image-compressor'],
  },
  {
    id: 15,
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    category: 'pdf-tools',
    description: 'Convert single or multiple JPG, PNG, and WebP images into a clean multi-page PDF with custom page size.',
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'photos to pdf'],
    icon: 'FileInput',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/pdf/ImageToPdfTool')),
    howToSteps: [
      'Drop one or more JPG, PNG, or WebP images.',
      'Reorder images using the arrow controls and select A4, US Letter, or Fit Page.',
      'Click Create PDF and download your combined PDF.',
    ],
    example: {
      title: 'Packaging 4 receipt photos into one A4 expense PDF',
      inputSummary: '4 × receipt.jpg (portrait & landscape mix)',
      outputSummary: 'images-combined.pdf · 4 A4 pages auto-oriented per image',
    },
    limitations: [
      'Each image is placed on its own page; complex multi-image collage grids per page are not currently included.',
    ],
    faqs: [
      {
        question: 'Can I mix PNG, JPG, and WebP images in the same PDF?',
        answer: 'Yes. WebP images are automatically decoded to PNG locally before embedding into the PDF.',
      },
    ],
    relatedSlugs: ['pdf-to-image', 'pdf-merger', 'image-resizer', 'pdf-compressor'],
  },
  {
    id: 16,
    slug: 'pdf-page-counter',
    name: 'PDF Page Counter',
    category: 'pdf-tools',
    description: 'Count pages across single or multiple PDFs instantly and view file size and page dimensions.',
    keywords: ['pdf page counter', 'count pdf pages', 'batch pdf page count'],
    icon: 'Hash',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/pdf/PdfPageCounterTool')),
    howToSteps: [
      'Select or drop one or many PDF files at once.',
      'View the instant summary table with page count, file size, and first-page dimensions.',
      'Click Copy Table to paste the summary into spreadsheets or emails.',
    ],
    example: {
      title: 'Auditing total page volume across 3 client PDFs',
      inputSummary: 'brief.pdf + appendix.pdf + slides.pdf',
      outputSummary: '3 files · 42 total pages · 4.8 MB combined',
    },
    limitations: [
      'Encrypted PDFs cannot be parsed without first removing password protection.',
    ],
    faqs: [
      {
        question: 'Can I count pages for multiple PDFs at the same time?',
        answer: 'Yes. Drop multiple PDFs together to get per-file counts and a combined total.',
      },
    ],
    relatedSlugs: ['pdf-metadata-viewer', 'pdf-splitter', 'pdf-page-extractor', 'pdf-merger'],
  },
  {
    id: 17,
    slug: 'pdf-to-word',
    name: 'PDF to Word',
    category: 'pdf-tools',
    description: 'Extract structured text from PDF documents and export a clean Word-compatible .doc file or plain text.',
    keywords: ['pdf to word', 'pdf to doc', 'extract pdf text to word'],
    icon: 'FileText',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/pdf/PdfToWordTool')),
    howToSteps: [
      'Upload a text-based PDF document.',
      'Inspect the extracted page-by-page text preview.',
      'Click Download Word (.doc) or Export Plain Text (.txt).',
    ],
    example: {
      title: 'Pulling editable text out of a policy PDF into Microsoft Word',
      inputSummary: 'employee-handbook.pdf (5 pages, digital text)',
      outputSummary: 'employee-handbook.doc · Clean HTML-backed Word document',
    },
    limitations: [
      '100% browser-based extraction cannot perform OCR on flat scanned-image PDFs—pages must contain selectable text layers.',
      'Complex multi-column magazine layouts, floating tables, and exact font styling are simplified into clean sequential paragraphs.',
      'Exports an HTML-structured .doc file supported natively by Microsoft Word, Google Docs, and LibreOffice.',
    ],
    faqs: [
      {
        question: 'Why are images or complex tables not preserved identically?',
        answer: 'Client-side browser extraction focuses on clean, private text recovery without server-side layout reconstruction engines. For exact visual preservation, keep a copy of the original PDF.',
      },
      {
        question: 'Can I open the exported .doc file in Google Docs or Word?',
        answer: 'Yes. Microsoft Word, LibreOffice Writer, and Google Docs open HTML-MIME .doc files cleanly.',
      },
    ],
    relatedSlugs: ['pdf-metadata-viewer', 'pdf-page-extractor', 'pdf-to-image', 'pdf-page-counter'],
  },
  {
    id: 18,
    slug: 'pdf-rotate-pages',
    name: 'PDF Rotate Pages',
    category: 'pdf-tools',
    description: 'Rotate all pages or specific page ranges by 90°, 180°, or 270° clockwise and save the updated PDF.',
    keywords: ['rotate pdf', 'fix upside down pdf', 'rotate pdf pages'],
    icon: 'RotateCw',
    isReady: true,
    component: lazy(() => import('@/src/tools/pdf/PdfRotatePagesTool')),
    howToSteps: [
      'Drop the PDF document containing sideways or upside-down pages.',
      'Select 90°, 180°, or 270° clockwise rotation.',
      'Choose All Pages or enter specific pages like 1, 3-5, then click Rotate & Prepare PDF.',
    ],
    example: {
      title: 'Fixing a landscape table scanned sideways on page 3',
      inputSummary: 'report.pdf (6 pages) · Rotate page 3 by 90°',
      outputSummary: 'report-rotated-90.pdf · Page 3 rotated permanently',
    },
    limitations: [
      'Rotation updates the PDF page orientation flag cleanly without re-encoding text or graphics.',
    ],
    faqs: [
      {
        question: 'Can I rotate only one or two pages instead of the whole PDF?',
        answer: 'Yes. Click Specific Pages and enter a comma-separated list or range such as 2, 4-5.',
      },
    ],
    relatedSlugs: ['pdf-page-extractor', 'pdf-splitter', 'pdf-merger', 'pdf-page-counter'],
  },
  {
    id: 19,
    slug: 'pdf-page-extractor',
    name: 'PDF Page Extractor',
    category: 'pdf-tools',
    description: 'Extract specific pages such as 1, 3, 5-7 from a PDF into a clean new PDF document.',
    keywords: ['extract pdf pages', 'keep specific pdf pages', 'pdf page selector'],
    icon: 'Layers',
    isReady: true,
    component: lazy(() => import('@/src/tools/pdf/PdfPageExtractorTool')),
    howToSteps: [
      'Upload your PDF document.',
      'Type the page numbers or ranges you want to keep (e.g. 1, 3, 5-7) or click page number buttons directly.',
      'Click Extract Pages and download the new PDF.',
    ],
    example: {
      title: 'Pulling only the signature and summary pages out of a 12-page contract',
      inputSummary: 'agreement.pdf (12 pages) · Selection: 1, 11-12',
      outputSummary: 'agreement-extracted.pdf · 3 pages',
    },
    limitations: [
      'Interactive page-chip toggles are shown for documents up to 40 pages; for larger PDFs, enter ranges directly in the text input.',
    ],
    faqs: [
      {
        question: 'Does extracting pages alter the original PDF file?',
        answer: 'No. Your original file remains untouched on disk; ToolDeck creates a brand-new PDF containing only your selected pages.',
      },
    ],
    relatedSlugs: ['pdf-splitter', 'pdf-merger', 'pdf-rotate-pages', 'pdf-page-counter'],
  },
  {
    id: 20,
    slug: 'pdf-metadata-viewer',
    name: 'PDF Metadata Viewer',
    category: 'pdf-tools',
    description: 'Inspect PDF Title, Author, Subject, Keywords, Creator, Producer, Creation Date, and page count offline.',
    keywords: ['pdf metadata', 'pdf properties', 'pdf author viewer'],
    icon: 'FileSearch',
    isReady: true,
    component: lazy(() => import('@/src/tools/pdf/PdfMetadataViewerTool')),
    howToSteps: [
      'Drop any unencrypted PDF document.',
      'Review the extracted PDF document dictionary fields and page dimensions.',
      'Click Copy Metadata JSON to export the summary.',
    ],
    example: {
      title: 'Auditing creator software and author fields before sharing a public PDF',
      inputSummary: 'whitepaper-final.pdf · 1.2 MB',
      outputSummary: 'Author, Creator, Producer, CreationDate, ModificationDate & 14 pages',
    },
    limitations: [
      'Viewer displays standard PDF Info dictionary fields; custom XMP XML packets are not parsed in this view.',
    ],
    faqs: [
      {
        question: 'Why do some fields show "Not specified"?',
        answer: 'Many PDF export engines omit optional fields like Author, Subject, or Keywords unless explicitly entered.',
      },
    ],
    relatedSlugs: ['pdf-page-counter', 'image-metadata-viewer', 'pdf-compressor', 'pdf-to-word'],
  },

  // 21-30: Text Tools (100% Functional)
  {
    id: 21,
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'text-writing-tools',
    description: 'Count words, characters with and without spaces, sentences, paragraphs, and top keywords in real time.',
    keywords: ['word counter', 'word count', 'sentence counter', 'top keywords'],
    icon: 'AlignLeft',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/text/WordCounterTool')),
    howToSteps: [
      'Type directly or paste your essay, blog post, or report into the text area.',
      'Inspect live counts for words, characters, sentences, and paragraphs at the top.',
      'Toggle stop-word filtering to inspect top recurring keywords, then copy or download the report.',
    ],
    example: {
      title: 'Auditing a blog post draft before publishing',
      inputSummary: '680-word article draft pasted into editor',
      outputSummary: '680 words · 4,120 chars · 34 sentences · 9 paragraphs · Top keywords ranked',
    },
    limitations: [
      'Sentence splitting relies on terminal punctuation (. ! ?), so abbreviations like "Dr." or "U.S." may count as extra sentence breaks.',
    ],
    faqs: [
      {
        question: 'Does the Word Counter store or send my writing anywhere?',
        answer: 'No. Counting and keyword extraction run locally in your browser memory with zero network transmission.',
      },
      {
        question: 'How are top keywords calculated?',
        answer: 'Words are normalized to lowercase, stripped of surrounding punctuation, and ranked by count with an optional filter for common English stop words.',
      },
    ],
    relatedSlugs: ['character-counter', 'word-frequency-counter', 'reading-time-calculator', 'case-converter'],
  },
  {
    id: 22,
    slug: 'character-counter',
    name: 'Character Counter',
    category: 'text-writing-tools',
    description: 'Measure characters with and without spaces, UTF-8 bytes, and live limits for SEO titles, meta descriptions, and social posts.',
    keywords: ['character counter', 'char count', 'meta description length', 'twitter limit'],
    icon: 'Type',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/text/CharacterCounterTool')),
    howToSteps: [
      'Paste your meta title, description, tweet, or caption into the editor.',
      'Check exact character counts with spaces, without spaces, and UTF-8 byte length.',
      'Watch the limit bars for 60-char titles, 160-char descriptions, and 280-char posts.',
    ],
    example: {
      title: 'Checking an SEO meta description before adding it to HTML',
      inputSummary: '"Run 100-in-1 free online tools directly in your browser with zero uploads."',
      outputSummary: '74 characters (with spaces) · 62 (no spaces) · 86 characters left under 160 limit',
    },
    limitations: [
      'UTF-8 byte count may exceed character count when text includes emojis or non-ASCII scripts.',
    ],
    faqs: [
      {
        question: 'What is the ideal length for SEO titles and meta descriptions?',
        answer: 'Aim for 50–60 characters for page titles and 120–160 characters for meta descriptions to minimize search snippet truncation.',
      },
    ],
    relatedSlugs: ['word-counter', 'text-to-slug', 'case-converter', 'reading-time-calculator'],
  },
  {
    id: 23,
    slug: 'case-converter',
    name: 'Case Converter',
    category: 'text-writing-tools',
    description: 'Convert text instantly between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case.',
    keywords: ['case converter', 'title case', 'camelcase', 'snake_case', 'kebab-case'],
    icon: 'Type',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/text/CaseConverterTool')),
    howToSteps: [
      'Paste headlines, paragraphs, or variable names into the input box.',
      'Click any of the 7 case buttons (UPPER, lower, Title, Sentence, camelCase, snake_case, kebab-case).',
      'Copy the converted text or download it as a .txt file.',
    ],
    example: {
      title: 'Converting a product title into programming and editorial formats',
      inputSummary: 'Monthly Revenue Report Summary',
      outputSummary: 'camelCase: monthlyRevenueReportSummary · snake_case: monthly_revenue_report_summary',
    },
    limitations: [
      'Title Case capitalizes every word uniformly; manual adjustments may be needed for style-guide-specific minor words or acronyms like API.',
    ],
    faqs: [
      {
        question: 'Can I convert multiple lines into camelCase or snake_case at once?',
        answer: 'Yes. Line breaks are preserved so each line converts independently into your selected naming style.',
      },
    ],
    relatedSlugs: ['text-to-slug', 'remove-duplicate-lines', 'word-counter', 'text-reverser'],
  },
  {
    id: 24,
    slug: 'remove-duplicate-lines',
    name: 'Remove Duplicate Lines',
    category: 'text-writing-tools',
    description: 'Deduplicate multi-line lists with optional whitespace trimming, blank-line removal, case sensitivity, and A–Z sorting.',
    keywords: ['remove duplicate lines', 'dedupe list', 'unique lines', 'sort lines'],
    icon: 'ListFilter',
    isReady: true,
    component: lazy(() => import('@/src/tools/text/RemoveDuplicateLinesTool')),
    howToSteps: [
      'Paste a list of emails, keywords, URLs, or log entries (one per line).',
      'Toggle Trim whitespace, Remove empty lines, or Case-sensitive matching.',
      'Optionally sort output A–Z or Z–A, then copy or download the cleaned list.',
    ],
    example: {
      title: 'Cleaning a duplicated keyword list exported from a spreadsheet',
      inputSummary: '500 raw lines with trailing spaces and repeated keywords',
      outputSummary: '312 unique lines kept · 188 duplicates removed · sorted A–Z',
    },
    limitations: [
      'Runs in browser tab memory; lists above 250,000 lines may briefly pause older mobile browsers while sorting.',
    ],
    faqs: [
      {
        question: 'Does Remove Duplicate Lines keep the original order?',
        answer: 'Yes, by default it preserves the first occurrence order unless you select Sort A → Z or Sort Z → A.',
      },
    ],
    relatedSlugs: ['line-break-remover', 'word-frequency-counter', 'case-converter', 'text-reverser'],
  },
  {
    id: 25,
    slug: 'text-reverser',
    name: 'Text Reverser',
    category: 'text-writing-tools',
    description: 'Reverse characters, reverse word order per line, or flip entire line sequences locally.',
    keywords: ['text reverser', 'reverse string', 'reverse words', 'reverse lines'],
    icon: 'Repeat',
    isReady: true,
    component: lazy(() => import('@/src/tools/text/TextReverserTool')),
    howToSteps: [
      'Enter or paste your text into the left editor.',
      'Select Reverse Characters, Reverse Words, or Reverse Lines.',
      'Copy or download the reversed output.',
    ],
    example: {
      title: 'Reversing a list order from bottom-to-top',
      inputSummary: 'Line 1\\nLine 2\\nLine 3 (Reverse Lines mode)',
      outputSummary: 'Line 3\\nLine 2\\nLine 1',
    },
    limitations: [
      'Reverse Characters splits by Unicode codepoints so standard emojis remain intact, though complex combined ZWJ emoji sequences may separate.',
    ],
    faqs: [
      {
        question: 'What is the difference between Reverse Words and Reverse Lines?',
        answer: 'Reverse Words flips the order of words inside each line, while Reverse Lines keeps each line intact and flips the vertical line order.',
      },
    ],
    relatedSlugs: ['case-converter', 'remove-duplicate-lines', 'line-break-remover', 'word-counter'],
  },
  {
    id: 26,
    slug: 'text-to-slug',
    name: 'Text to Slug',
    category: 'text-writing-tools',
    description: 'Generate clean, SEO-friendly URL slugs from article titles with accent normalization and separator options.',
    keywords: ['text to slug', 'url slug generator', 'seo slug', 'permalink'],
    icon: 'Link2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/text/TextToSlugTool')),
    howToSteps: [
      'Enter one or multiple article titles (one per line for batch conversion).',
      'Choose hyphen (-) or underscore (_) separator and toggle lowercase or stop-word removal.',
      'Copy the clean slug or download the list.',
    ],
    example: {
      title: 'Creating a clean blog permalink from a headline with punctuation',
      inputSummary: '10 Fast Ways to Optimize Café Photos in 2026!',
      outputSummary: '10-fast-ways-to-optimize-cafe-photos-in-2026',
    },
    limitations: [
      'Non-Latin scripts without Latin transliteration characters are stripped during ASCII URL slug sanitization.',
    ],
    faqs: [
      {
        question: 'Should I use hyphens or underscores in SEO URL slugs?',
        answer: 'Google recommends hyphens (-) as word separators in URLs rather than underscores (_).',
      },
    ],
    relatedSlugs: ['case-converter', 'character-counter', 'word-counter', 'qr-code-generator'],
  },
  {
    id: 27,
    slug: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Generator',
    category: 'text-writing-tools',
    description: 'Generate placeholder paragraphs, sentences, or exact word counts for UI wireframes and editorial layouts.',
    keywords: ['lorem ipsum generator', 'placeholder text', 'dummy text'],
    icon: 'Sparkles',
    isReady: true,
    component: lazy(() => import('@/src/tools/text/LoremIpsumGeneratorTool')),
    howToSteps: [
      'Choose Paragraphs, Sentences, or Words from the output type selector.',
      'Specify how many units to generate and click Generate Placeholder Copy.',
      'Copy the text or export it as a .txt file.',
    ],
    example: {
      title: 'Filling a 3-section landing page wireframe',
      inputSummary: '3 Paragraphs · Start with classic opening enabled',
      outputSummary: '3 balanced paragraphs (~180 words) ready to paste into Figma or HTML',
    },
    limitations: [
      'Single generation is capped at 50 paragraphs, 100 sentences, or 1,000 words to keep browser rendering instant.',
    ],
    faqs: [
      {
        question: 'Can I generate an exact number of words?',
        answer: 'Yes. Switch the Output Type dropdown to Words and enter any count from 1 to 1,000.',
      },
    ],
    relatedSlugs: ['word-counter', 'character-counter', 'reading-time-calculator', 'case-converter'],
  },
  {
    id: 28,
    slug: 'line-break-remover',
    name: 'Text Line Break Remover',
    category: 'text-writing-tools',
    description: 'Join awkward PDF or email line wraps back into smooth paragraphs while optionally keeping blank-line breaks.',
    keywords: ['remove line breaks', 'join lines', 'fix pdf text wrap', 'unwrap text'],
    icon: 'AlignLeft',
    isReady: true,
    component: lazy(() => import('@/src/tools/text/LineBreakRemoverTool')),
    howToSteps: [
      'Paste text copied from a PDF, email client, or terminal with broken mid-sentence wraps.',
      'Choose whether to preserve blank-line paragraph breaks and collapse extra spaces.',
      'Copy or download the clean continuous paragraphs.',
    ],
    example: {
      title: 'Cleaning text copied out of a two-column PDF report',
      inputSummary: 'Broken 60-character wrapped lines separated by single newlines',
      outputSummary: 'Smooth, reflowed paragraphs ready for Word or Google Docs',
    },
    limitations: [
      'Hyphenated word breaks at the end of PDF lines (e.g. "opti-\\nmize") remain joined with a space and may need manual hyphen cleanup.',
    ],
    faqs: [
      {
        question: 'How do I keep paragraphs separated while joining wrapped lines?',
        answer: 'Leave "Preserve blank-line paragraph breaks" checked so single line breaks become spaces while double newlines stay intact.',
      },
    ],
    relatedSlugs: ['pdf-to-word', 'remove-duplicate-lines', 'word-counter', 'case-converter'],
  },
  {
    id: 29,
    slug: 'word-frequency-counter',
    name: 'Word Frequency Counter',
    category: 'text-writing-tools',
    description: 'Analyze word occurrence counts and percentage share in a sortable table with CSV export.',
    keywords: ['word frequency', 'word occurrence counter', 'keyword density table'],
    icon: 'BarChart2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/text/WordFrequencyCounterTool')),
    howToSteps: [
      'Paste your article, transcript, or survey responses into the text area.',
      'Set a minimum word length (e.g. 3+ letters) and toggle case sensitivity if needed.',
      'Review the frequency table or export the full breakdown as CSV.',
    ],
    example: {
      title: 'Checking repetitive phrasing in a 1,200-word product guide',
      inputSummary: '1,200 words · Min length: 4 · Case-insensitive',
      outputSummary: 'Ranked table showing exact count and % share for every unique word',
    },
    limitations: [
      'On-screen table displays the top 100 ranked words for speed; CSV copy and download include all unique words.',
    ],
    faqs: [
      {
        question: 'How is percentage share calculated?',
        answer: 'Each word count is divided by the total number of analyzed tokens meeting your minimum length filter.',
      },
    ],
    relatedSlugs: ['word-counter', 'remove-duplicate-lines', 'reading-time-calculator', 'character-counter'],
  },
  {
    id: 30,
    slug: 'reading-time-calculator',
    name: 'Reading Time Calculator',
    category: 'text-writing-tools',
    description: 'Estimate article reading time and narration speaking duration with customizable WPM sliders.',
    keywords: ['reading time calculator', 'speaking time', 'words per minute', 'wpm'],
    icon: 'BookOpen',
    isReady: true,
    component: lazy(() => import('@/src/tools/text/ReadingTimeCalculatorTool')),
    howToSteps: [
      'Paste your blog article, newsletter, or video script.',
      'Select a reading WPM preset (150, 200, 260) or drag the custom WPM sliders.',
      'Copy or download the reading and speaking duration summary.',
    ],
    example: {
      title: 'Timing a 650-word YouTube voiceover script',
      inputSummary: '650 words · Speaking pace: 130 WPM',
      outputSummary: 'Reading: 3 min 15 sec (200 WPM) · Speaking: 5 min 0 sec (130 WPM)',
    },
    limitations: [
      'Actual presentation pacing varies with pauses, charts, code blocks, and dense technical terminology.',
    ],
    faqs: [
      {
        question: 'What is the average adult reading speed?',
        answer: 'Silent adult reading averages roughly 200–230 words per minute, whereas clear spoken narration averages 120–140 words per minute.',
      },
    ],
    relatedSlugs: ['word-counter', 'character-counter', 'word-frequency-counter', 'lorem-ipsum-generator'],
  },

  // 31-40: Utility & Calculators (100% Functional)
  {
    id: 31,
    slug: 'age-calculator',
    name: 'Age Calculator',
    category: 'calculators-finance',
    description: 'Calculate exact chronological age in years, months, and days plus total days lived and next birthday countdown.',
    keywords: ['age calculator', 'birthday countdown', 'exact age in days'],
    icon: 'Calendar',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/AgeCalculatorTool')),
    howToSteps: [
      'Select your Date of Birth using the calendar picker.',
      'Keep today selected as the target date, or pick any past or future date.',
      'Review the exact years/months/days breakdown and next birthday countdown.',
    ],
    example: {
      title: 'Finding exact age and days until next birthday',
      inputSummary: 'DOB: 1996-05-14 · As of: 2026-11-24',
      outputSummary: '30 years, 6 months, 10 days · 11,151 total days · 171 days to next birthday',
    },
    limitations: [
      'Calculations use Gregorian calendar dates in your local timezone without time-of-day hour offsets.',
    ],
    faqs: [
      {
        question: 'How does the Age Calculator handle leap-year birthdays (Feb 29)?',
        answer: 'In non-leap years, the countdown automatically resolves Feb 29 birthdays against February 28.',
      },
    ],
    relatedSlugs: ['date-difference-calculator', 'percentage-calculator', 'discount-calculator', 'compound-interest-calculator'],
  },
  {
    id: 32,
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculators-finance',
    description: 'Solve X% of Y, find what percent X is of Y, and calculate percentage increase or decrease instantly.',
    keywords: ['percentage calculator', 'percent change', 'percent increase', 'percent of'],
    icon: 'Percent',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/PercentageCalculatorTool')),
    howToSteps: [
      'Choose any of the three live calculation rows on screen.',
      'Enter your numbers into the numeric fields.',
      'Copy all three results or download a .txt summary.',
    ],
    example: {
      title: 'Measuring quarter-over-quarter traffic growth',
      inputSummary: 'From 120 to 156',
      outputSummary: '+30% increase',
    },
    limitations: [
      'Dividing by 0 in "X is what % of Y" or starting from 0 in "% change" is mathematically undefined and flagged inline.',
    ],
    faqs: [
      {
        question: 'How is percentage increase or decrease computed?',
        answer: 'It uses ((New Value - Old Value) / |Old Value|) × 100 so both positive growth and negative drops are clear.',
      },
    ],
    relatedSlugs: ['discount-calculator', 'compound-interest-calculator', 'age-calculator', 'unit-converter'],
  },
  {
    id: 33,
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'social-media-utilities',
    description: 'Create custom QR codes for URLs or text with custom size, foreground/background colors, and PNG or SVG download.',
    keywords: ['qr code generator', 'svg qr code', 'png qr code', 'offline qr'],
    icon: 'QrCode',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/QrCodeGeneratorTool')),
    howToSteps: [
      'Type or paste any URL, Wi-Fi string, or text payload.',
      'Adjust output pixel size (128–1024 px), error correction level, and foreground/background colors.',
      'Download as raster PNG or infinitely scalable SVG.',
    ],
    example: {
      title: 'Generating a high-contrast vector QR code for print flyers',
      inputSummary: 'https://tooldeck.app · 320 px · EC Level M',
      outputSummary: 'Crisp downloadable SVG & PNG QR code',
    },
    limitations: [
      'Using low contrast between foreground and background colors can prevent smartphone cameras from scanning reliably—keep dark-on-light contrast high.',
    ],
    faqs: [
      {
        question: 'Do QR codes generated here ever expire?',
        answer: 'No. These are static direct-payload QR codes generated locally—there is no URL shortener or tracking redirect that can expire.',
      },
    ],
    relatedSlugs: ['text-to-slug', 'password-generator', 'base64-encoder-decoder', 'image-to-base64'],
  },
  {
    id: 34,
    slug: 'password-generator',
    name: 'Password Generator',
    category: 'security-privacy-tools',
    description: 'Generate cryptographically random passwords in your browser with customizable length, character sets, and entropy meter.',
    keywords: ['password generator', 'random password', 'strong password', 'crypto'],
    icon: 'KeyRound',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/PasswordGeneratorTool')),
    howToSteps: [
      'Drag the length slider between 6 and 64 characters.',
      'Toggle Uppercase, Lowercase, Numbers, and Symbols.',
      'Check the entropy bit strength meter, click Copy, or click New for another password.',
    ],
    example: {
      title: 'Creating a 16-character mixed-symbol account password',
      inputSummary: 'Length: 16 · Upper + Lower + Numbers + Symbols',
      outputSummary: '~104 bits entropy (Very Strong) generated via window.crypto.getRandomValues',
    },
    limitations: [
      'Generated passwords exist only in your current browser memory and are never saved to localStorage or transmitted.',
    ],
    faqs: [
      {
        question: 'Is this password generator truly random?',
        answer: 'Yes. It uses the browser Web Crypto API (crypto.getRandomValues) with unbiased rejection sampling rather than Math.random().',
      },
    ],
    relatedSlugs: ['base64-encoder-decoder', 'qr-code-generator', 'json-formatter', 'character-counter'],
  },
  {
    id: 35,
    slug: 'unit-converter',
    name: 'Unit Converter',
    category: 'converters-units',
    description: 'Convert Length, Weight, Temperature, Area, Speed, and Digital Storage units with a full reference conversion table.',
    keywords: ['unit converter', 'meters to feet', 'kg to lbs', 'celsius to fahrenheit', 'mb to gb'],
    icon: 'Ruler',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/UnitConverterTool')),
    howToSteps: [
      'Select a category tab (Length, Weight, Temperature, Area, Speed, or Storage).',
      'Enter your number and choose your source and target units (or click the swap button).',
      'Inspect the full equivalent values table below and copy or download the result.',
    ],
    example: {
      title: 'Converting metric distance to US customary units',
      inputSummary: '10 Meters (m) → Feet (ft)',
      outputSummary: '32.808399 Feet (ft)',
    },
    limitations: [
      'Digital storage uses binary IEC base-1024 units (1 KB = 1,024 bytes), which may differ from decimal base-1000 hard-drive marketing labels.',
    ],
    faqs: [
      {
        question: 'Are temperature formulas exact?',
        answer: 'Yes. Fahrenheit, Celsius, and Kelvin conversions use exact offset formulas rather than simple multiplicative ratios.',
      },
    ],
    relatedSlugs: ['percentage-calculator', 'discount-calculator', 'age-calculator', 'image-resizer'],
  },
  {
    id: 36,
    slug: 'json-formatter',
    name: 'JSON Formatter',
    category: 'developer-code-tools',
    description: 'Beautify, minify, and validate JSON syntax locally with line and column error reporting.',
    keywords: ['json formatter', 'json validator', 'json beautifier', 'minify json'],
    icon: 'Braces',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/JsonFormatterTool')),
    howToSteps: [
      'Paste raw or minified JSON into the left editor.',
      'Choose 2-space or 4-space indentation and click Beautify JSON, Minify, or Validate.',
      'Copy the formatted JSON or download it as a .json file.',
    ],
    example: {
      title: 'Formatting a compact API response for debugging',
      inputSummary: '{"suite":"ToolDeck","clientSide":true}',
      outputSummary: 'Clean 2-space indented JSON verified with zero syntax errors',
    },
    limitations: [
      'Follows strict RFC 8259 JSON syntax (no trailing commas, single-quoted keys, or JS comments).',
    ],
    faqs: [
      {
        question: 'Does the JSON Formatter tell me where an error is?',
        answer: 'Yes. If JSON parsing fails, the exact line and column or character offset reported by the JS engine is displayed.',
      },
    ],
    relatedSlugs: ['base64-encoder-decoder', 'case-converter', 'remove-duplicate-lines', 'word-counter'],
  },
  {
    id: 37,
    slug: 'base64-encoder-decoder',
    name: 'Base64 Encoder/Decoder',
    category: 'developer-code-tools',
    description: 'Encode UTF-8 text into Base64 strings or decode Base64 payloads safely in your browser.',
    keywords: ['base64 encoder', 'base64 decoder', 'utf8 base64', 'decode base64'],
    icon: 'Binary',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/utilities/Base64EncoderDecoderTool')),
    howToSteps: [
      'Select Encode (Text → Base64) or Decode (Base64 → Text).',
      'Paste your string into the input box; output updates automatically.',
      'Copy or download the encoded/decoded text.',
    ],
    example: {
      title: 'Encoding a UTF-8 API header string safely',
      inputSummary: 'Hello ToolDeck 🚀',
      outputSummary: 'SGVsbG8gVG9vbERlY2sg8J+agA==',
    },
    limitations: [
      'For encoding binary image files into Data URLs, use the dedicated Image to Base64 tool instead.',
    ],
    faqs: [
      {
        question: 'Why does standard btoa() fail on emojis and accents, and how does ToolDeck fix it?',
        answer: 'Browser btoa() only accepts single-byte Latin1 characters. ToolDeck encodes strings through TextEncoder UTF-8 bytes first so emojis and international text encode and decode reliably.',
      },
    ],
    relatedSlugs: ['image-to-base64', 'json-formatter', 'password-generator', 'qr-code-generator'],
  },
  {
    id: 38,
    slug: 'discount-calculator',
    name: 'Discount Calculator',
    category: 'calculators-finance',
    description: 'Compute discounted sale prices, exact dollar savings, and optional sales tax breakdown.',
    keywords: ['discount calculator', 'sale price calculator', 'tax and discount'],
    icon: 'Tag',
    isReady: true,
    component: lazy(() => import('@/src/tools/utilities/DiscountCalculatorTool')),
    howToSteps: [
      'Enter the Original Price in dollars.',
      'Enter the Discount percentage (0–100%) and optional Sales Tax percentage.',
      'Review Final Price, Savings, Subtotal, and Tax Amount, then copy or download.',
    ],
    example: {
      title: 'Calculating final checkout cost on a 25% off item with 8.25% tax',
      inputSummary: 'Original: $120.00 · Discount: 25% · Tax: 8.25%',
      outputSummary: 'Save $30.00 · Subtotal $90.00 · Tax $7.43 · Final Price $97.43',
    },
    limitations: [
      'Applies sales tax after discount (standard retail rule in most jurisdictions); pre-tax coupon rules may vary locally.',
    ],
    faqs: [
      {
        question: 'Can I calculate a discount without sales tax?',
        answer: 'Yes. Set the Sales Tax (%) field to 0 to view the pure discounted price.',
      },
    ],
    relatedSlugs: ['percentage-calculator', 'compound-interest-calculator', 'age-calculator', 'unit-converter'],
  },
  {
    id: 39,
    slug: 'date-difference-calculator',
    name: 'Date Difference Calculator',
    category: 'calculators-finance',
    description: 'Find exact days, weeks, calendar months, and Monday–Friday business days between any two dates.',
    keywords: ['date difference', 'days between dates', 'business days calculator'],
    icon: 'Clock',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/utilities/DateDifferenceCalculatorTool')),
    howToSteps: [
      'Pick a Start Date and End Date.',
      'Optionally check "Include end date" if counting inclusive project days.',
      'View total days, weeks, months, weekend days, and Monday–Friday business days.',
    ],
    example: {
      title: 'Counting weekdays in a full calendar year',
      inputSummary: '2026-01-01 to 2026-12-31 (inclusive)',
      outputSummary: '365 days · 52w 1d · 261 business days · 104 weekend days',
    },
    limitations: [
      'Business day count excludes Saturdays and Sundays but does not subtract country-specific public holidays.',
    ],
    faqs: [
      {
        question: 'What does "Include end date" do?',
        answer: 'It adds 1 day to the difference so start and end dates are both counted (useful for leave requests or sprint planning).',
      },
    ],
    relatedSlugs: ['age-calculator', 'compound-interest-calculator', 'percentage-calculator', 'reading-time-calculator'],
  },
  {
    id: 40,
    slug: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    category: 'calculators-finance',
    description: 'Project investment growth across annual, quarterly, monthly, or daily compounding with a year-by-year table.',
    keywords: ['compound interest calculator', 'investment growth', 'compounding schedule'],
    icon: 'TrendingUp',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/utilities/CompoundInterestCalculatorTool')),
    howToSteps: [
      'Enter your starting Principal, Annual Interest Rate (%), and investment duration in Years.',
      'Choose Compounding Frequency (Annually, Semi-Annually, Quarterly, Monthly, or Daily).',
      'Inspect total interest earned and export the year-by-year table as CSV.',
    ],
    example: {
      title: 'Modeling $10,000 invested at 7% compounded monthly for 10 years',
      inputSummary: 'Principal: $10,000 · Rate: 7% · Years: 10 · Monthly',
      outputSummary: 'Final Balance: $20,096.61 · Total Interest Earned: +$10,096.61',
    },
    limitations: [
      'Assumes a fixed nominal interest rate with no recurring deposits, inflation adjustment, fees, or taxes.',
    ],
    faqs: [
      {
        question: 'How much difference does monthly vs annual compounding make?',
        answer: 'More frequent compounding earns interest on previously credited interest sooner—at 7% over 10 years, monthly compounding yields ~$425 more per $10,000 than annual compounding.',
      },
    ],
    relatedSlugs: ['percentage-calculator', 'discount-calculator', 'date-difference-calculator', 'age-calculator'],
  },

  // 41-50: AI Prompt Engineering (100% Client-Side Rule-Based Builders)
  {
    id: 41,
    slug: 'ai-prompt-generator',
    name: 'AI Prompt Generator',
    category: 'productivity-data-tools',
    description: 'Build structured role, objective, context, tone, and output-format prompts ready for ChatGPT, Claude, or Gemini.',
    keywords: ['ai prompt generator', 'prompt builder', 'chatgpt prompt maker', 'structured prompt'],
    icon: 'Wand2',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-prompts/AiPromptGeneratorTool')),
    howToSteps: [
      'Specify the AI persona/role, tone, and desired output format.',
      'Enter your core task, background context, and guardrails.',
      'Copy or download the structured prompt and paste it into ChatGPT, Claude, or Gemini.',
    ],
    example: {
      title: 'Structuring a SaaS onboarding audit prompt',
      inputSummary: 'Role: Senior Product Strategist · Tone: Direct & Concise · Format: Markdown',
      outputSummary: '4-section prompt with Role, Objective, Context, and Assumption Guardrails',
    },
    limitations: [
      'Runs 100% locally using deterministic prompt templates—it generates prompts for external LLMs rather than calling a paid AI API.',
    ],
    faqs: [
      {
        question: 'Does this tool send my prompt to an AI server?',
        answer: 'No. Everything is assembled inside your browser using structured templates with zero API keys or server calls.',
      },
    ],
    relatedSlugs: ['ai-prompt-improver', 'ai-role-prompt-generator', 'prompt-template-builder', 'chatgpt-prompt-formatter'],
  },
  {
    id: 42,
    slug: 'ai-prompt-improver',
    name: 'AI Prompt Improver',
    category: 'developer-code-tools',
    description: 'Upgrade rough 1-line prompts with step-by-step reasoning, constraints, edge-case rules, and completeness diagnostics.',
    keywords: ['prompt improver', 'optimize prompt', 'enhance ai prompt', 'prompt optimizer'],
    icon: 'Sparkles',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-prompts/AiPromptImproverTool')),
    howToSteps: [
      'Paste your rough draft prompt and optional target audience.',
      'Check the Prompt Completeness Audit and toggle reasoning, constraint, or verification modules.',
      'Copy the upgraded prompt for better first-pass LLM output.',
    ],
    example: {
      title: 'Turning a vague copywriting request into a structured brief',
      inputSummary: '"Write a landing page hero section for my bookkeeping app."',
      outputSummary: 'Multi-section prompt enforcing audience alignment, step-by-step outline, and anti-fluff rules',
    },
    limitations: [
      'Applies rule-based structural engineering locally without calling an external LLM.',
    ],
    faqs: [
      {
        question: 'Why do structured constraints improve AI responses?',
        answer: 'Specifying audience, reasoning sequence, and verification rules reduces generic filler and ambiguous interpretations.',
      },
    ],
    relatedSlugs: ['ai-prompt-generator', 'ai-prompt-rewriter', 'prompt-expander', 'claude-prompt-formatter'],
  },
  {
    id: 43,
    slug: 'ai-prompt-rewriter',
    name: 'AI Prompt Rewriter',
    category: 'text-writing-tools',
    description: 'Rewrite wordy conversational prompts for high clarity, ultra conciseness, strict factual rules, or executive briefs.',
    keywords: ['prompt rewriter', 'tighten prompt', 'concise prompt', 'strict prompt rules'],
    icon: 'Repeat',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-prompts/AiPromptRewriterTool')),
    howToSteps: [
      'Paste a conversational or unfocused prompt.',
      'Pick a rewrite mode: High Clarity, Ultra Concise, Strict Rules, or Executive Brief.',
      'Copy or download the cleaned directive.',
    ],
    example: {
      title: 'Stripping filler from a database comparison request',
      inputSummary: '"Hey could you please maybe write me a really good comparison of PostgreSQL and SQLite..."',
      outputSummary: 'Direct specification removing filler words and enforcing structured output rules',
    },
    limitations: [
      'Uses deterministic text cleanup and mode templates locally rather than semantic paraphrasing via an LLM API.',
    ],
    faqs: [
      {
        question: 'When should I choose Strict Rules mode?',
        answer: 'Use Strict Rules when extracting facts, parsing logs, or running classification where conversational preamble and hallucinated details must be suppressed.',
      },
    ],
    relatedSlugs: ['ai-prompt-improver', 'ai-prompt-generator', 'prompt-expander', 'ai-prompt-token-estimator'],
  },
  {
    id: 44,
    slug: 'prompt-expander',
    name: 'Prompt Expander',
    category: 'productivity-data-tools',
    description: 'Expand a 1-line idea into a comprehensive multi-section specification prompt with deliverables, examples, and risk checks.',
    keywords: ['prompt expander', 'expand idea to prompt', 'detailed prompt builder'],
    icon: 'Maximize2',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-prompts/PromptExpanderTool')),
    howToSteps: [
      'Enter a short 1-line idea and select the primary domain.',
      'Choose Standard or Comprehensive depth.',
      'Copy or download the full specification prompt.',
    ],
    example: {
      title: 'Expanding a 7-word operations idea into a blueprint prompt',
      inputSummary: '"Build a weekly customer churn audit workflow" · Product & Strategy',
      outputSummary: '5-part prompt requesting scope, phased blueprint, dependencies, risks, and worked example',
    },
    limitations: [
      'Expands structure deterministically from your seed phrase; domain-specific facts should still be added if proprietary.',
    ],
    faqs: [
      {
        question: 'Can I edit sections after expanding?',
        answer: 'Yes. Copy the output directly into your prompt editor or Prompt Library Manager to customize further.',
      },
    ],
    relatedSlugs: ['ai-prompt-generator', 'task-breakdown-prompt-builder', 'ai-research-prompt-builder', 'prompt-library-manager'],
  },
  {
    id: 45,
    slug: 'prompt-translator',
    name: 'Prompt Translator',
    category: 'text-writing-tools',
    description: 'Structure high-precision AI translation prompts with register, cultural adaptation, glossary terms, and formatting rules.',
    keywords: ['translation prompt', 'ai localization prompt', 'glossary translation prompt'],
    icon: 'Languages',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-prompts/PromptTranslatorTool')),
    howToSteps: [
      'Pick Source and Target languages plus the desired tone/register.',
      'Paste the source text and any do-not-translate brand glossary terms.',
      'Copy the structured localization prompt into ChatGPT, Claude, or Gemini.',
    ],
    example: {
      title: 'Localizing SaaS UI copy from English to Spanish',
      inputSummary: 'English -> Spanish · Neutral Business · Preserve {{var}} placeholders',
      outputSummary: 'Complete translation prompt locking brand names and Markdown formatting',
    },
    limitations: [
      'Generates a structured translation prompt for LLMs rather than performing machine translation directly.',
    ],
    faqs: [
      {
        question: 'Why wrap translation text inside a structured prompt?',
        answer: 'Explicit glossary rules and placeholder preservation prevent AI models from accidentally translating brand names or breaking template variables.',
      },
    ],
    relatedSlugs: ['ai-prompt-generator', 'prompt-template-builder', 'claude-prompt-formatter', 'chatgpt-prompt-formatter'],
  },
  {
    id: 46,
    slug: 'prompt-template-builder',
    name: 'Prompt Template Builder',
    category: 'productivity-data-tools',
    description: 'Write reusable prompts with {{variable}} placeholders and fill detected form fields dynamically in real time.',
    keywords: ['prompt template builder', 'mustache prompt variables', 'reusable prompt variables'],
    icon: 'LayoutTemplate',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-prompts/PromptTemplateBuilderTool')),
    howToSteps: [
      'Write or paste a prompt containing {{variable_name}} placeholders.',
      'Fill in the automatically generated input fields on the right.',
      'Copy or download the live interpolated prompt.',
    ],
    example: {
      title: 'Creating a repeatable launch announcement prompt',
      inputSummary: 'Template with {{role}}, {{industry}}, {{deliverable}}, {{word_limit}}',
      outputSummary: 'Cleanly substituted prompt ready for immediate use',
    },
    limitations: [
      'Supports flat {{variable}} substitution; conditional blocks or loops are not evaluated.',
    ],
    faqs: [
      {
        question: 'How are variables detected?',
        answer: 'Any alphanumeric placeholder inside double curly braces like {{audience}} automatically creates a matching text field.',
      },
    ],
    relatedSlugs: ['prompt-library-manager', 'ai-prompt-generator', 'few-shot-prompt-builder', 'chatgpt-prompt-formatter'],
  },
  {
    id: 47,
    slug: 'ai-role-prompt-generator',
    name: 'AI Role Prompt Generator',
    category: 'text-writing-tools',
    description: 'Craft system persona prompts defining expertise level, operating guardrails, communication style, and assignment.',
    keywords: ['ai role prompt', 'system persona generator', 'custom instructions builder'],
    icon: 'UserCheck',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-prompts/AiRolePromptGeneratorTool')),
    howToSteps: [
      'Load a quick role preset or type a custom persona title and expertise level.',
      'Specify strict operating rules and preferred response style.',
      'Copy the generated system prompt into Custom Instructions or a chat session.',
    ],
    example: {
      title: 'Setting up a Staff Security Reviewer persona',
      inputSummary: 'Principal Software Architect · Focus on CSRF and session safety',
      outputSummary: 'Reusable system prompt establishing tone, rigor, and verification behavior',
    },
    limitations: [
      'Persona prompts guide tone and focus but cannot override underlying model safety limits or missing input context.',
    ],
    faqs: [
      {
        question: 'Where should I paste a Role Prompt?',
        answer: 'Paste it into ChatGPT Custom Instructions, Claude Project instructions, Gemini Gems, or the first system message of an API playground.',
      },
    ],
    relatedSlugs: ['ai-prompt-generator', 'chatgpt-prompt-formatter', 'claude-prompt-formatter', 'ai-coding-prompt-builder'],
  },
  {
    id: 48,
    slug: 'few-shot-prompt-builder',
    name: 'Few-Shot Prompt Builder',
    category: 'developer-code-tools',
    description: 'Assemble dynamic Input -> Output training examples plus a final query in Markdown, Claude XML, or Messages JSON.',
    keywords: ['few-shot prompt builder', 'in-context examples', 'json messages prompt'],
    icon: 'ListOrdered',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-prompts/FewShotPromptBuilderTool')),
    howToSteps: [
      'Enter your system instruction and add Input -> Output example pairs.',
      'Type the final new test query.',
      'Switch between Markdown, XML, or Messages JSON and copy or download.',
    ],
    example: {
      title: 'Building a 2-shot support ticket classifier',
      inputSummary: '2 ticket-to-JSON examples + 1 unseen feature request query',
      outputSummary: 'Formatted few-shot prompt enforcing consistent JSON schema output',
    },
    limitations: [
      'Adding too many long examples increases token consumption—verify total size with the Token Estimator.',
    ],
    faqs: [
      {
        question: 'How many few-shot examples work best?',
        answer: 'Usually 2 to 5 diverse, edge-case-covering examples are enough to lock output structure reliably.',
      },
    ],
    relatedSlugs: ['ai-prompt-token-estimator', 'claude-prompt-formatter', 'chatgpt-prompt-formatter', 'json-formatter'],
  },
  {
    id: 49,
    slug: 'task-breakdown-prompt-builder',
    name: 'Task Breakdown Prompt Builder',
    category: 'productivity-data-tools',
    description: 'Build chain-of-thought step-by-step execution prompts with phased checklists, bottlenecks, and verification gates.',
    keywords: ['task breakdown prompt', 'chain of thought prompt', 'project blueprint prompt'],
    icon: 'ListFilter',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-prompts/TaskBreakdownPromptBuilderTool')),
    howToSteps: [
      'Describe your project goal and choose how many phases (3–8) to generate.',
      'Add team, timeline, or tooling constraints.',
      'Copy the step-by-step reasoning prompt.',
    ],
    example: {
      title: 'Planning a zero-downtime REST API migration',
      inputSummary: '5 Phases · Solo engineer · Include risks & verification gates',
      outputSummary: 'Sequential execution prompt with dependency order and effort % splits',
    },
    limitations: [
      'Generates the planning prompt locally; timeline estimates produced by an AI model should still be reviewed by your team.',
    ],
    faqs: [
      {
        question: 'Why include verification gates in a breakdown prompt?',
        answer: 'Verification gates force the model to define concrete success checks after each milestone instead of producing vague checklists.',
      },
    ],
    relatedSlugs: ['prompt-expander', 'ai-agent-workflow-prompt-builder', 'ai-coding-prompt-builder', 'study-plan-generator'],
  },
  {
    id: 50,
    slug: 'ai-prompt-token-estimator',
    name: 'AI Prompt Token Estimator',
    category: 'developer-code-tools',
    description: 'Estimate prompt token counts, character ratios, UTF-8 bytes, and context-window usage % locally.',
    keywords: ['token estimator', 'prompt token counter', 'llm context window calculator'],
    icon: 'Cpu',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-prompts/AiPromptTokenEstimatorTool')),
    howToSteps: [
      'Paste any prompt, code snippet, or document context.',
      'Compare the subword heuristic estimate with Chars/4 and Words x 1.33.',
      'Check remaining capacity across 8K to 1M token context windows.',
    ],
    example: {
      title: 'Checking prompt length before pasting a large log file',
      inputSummary: '24 words · 138 characters',
      outputSummary: '~32 tokens · 0.03% of a 128K context window',
    },
    limitations: [
      'Heuristic tokenization approximates BPE/SentencePiece averages; exact counts differ slightly between OpenAI, Anthropic, and Google tokenizers.',
    ],
    faqs: [
      {
        question: 'How accurate is the 4-characters-per-token rule?',
        answer: 'For plain English prose, 4 characters per token is usually within 10–15%, whereas dense JSON or code often uses slightly more tokens per character.',
      },
    ],
    relatedSlugs: ['word-counter', 'character-counter', 'few-shot-prompt-builder', 'json-formatter'],
  },

  // 51-60: AI Productivity & Creative Tools
  {
    id: 51,
    slug: 'prompt-library-manager',
    name: 'Prompt Library Manager',
    category: 'productivity-data-tools',
    description: 'Save, tag, search, edit, and export/import your personal prompt collection privately in browser localStorage.',
    keywords: ['prompt library', 'save prompts locally', 'prompt manager json', 'localstorage prompts'],
    icon: 'BookmarkCheck',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-productivity/PromptLibraryManagerTool')),
    howToSteps: [
      'Add a new prompt with a title, tag, and reusable prompt body.',
      'Search by keyword or filter by tag buttons to copy any prompt in one click.',
      'Export your library as a JSON backup or import an existing JSON collection.',
    ],
    example: {
      title: 'Organizing engineering and SEO prompts offline',
      inputSummary: '3 starter prompts saved in localStorage + custom tags',
      outputSummary: 'Searchable library with portable JSON backup export',
    },
    limitations: [
      'Prompts are stored in your current browser localStorage—clearing site data removes them unless you export a JSON backup.',
    ],
    faqs: [
      {
        question: 'Can I move my prompt library to another computer?',
        answer: 'Yes. Click Export JSON to save a backup file, then use Import JSON on your other browser.',
      },
    ],
    relatedSlugs: ['prompt-template-builder', 'ai-prompt-generator', 'chatgpt-prompt-formatter', 'claude-prompt-formatter'],
  },
  {
    id: 52,
    slug: 'chatgpt-prompt-formatter',
    name: 'ChatGPT Prompt Formatter',
    category: 'developer-code-tools',
    description: 'Format system instructions, task goals, fenced context blocks, and output rules into Markdown or System/User JSON.',
    keywords: ['chatgpt prompt formatter', 'system user prompt', 'custom gpt formatter'],
    icon: 'Terminal',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-productivity/ChatGptPromptFormatterTool')),
    howToSteps: [
      'Fill in System Role, User Task, Context Data, and Output Rules.',
      'Switch between Markdown (for ChatGPT web) or System/User JSON array.',
      'Copy or download your formatted prompt.',
    ],
    example: {
      title: 'Formatting funnel metrics for ChatGPT analysis',
      inputSummary: 'System analyst role + fenced metrics block + priority table rule',
      outputSummary: 'Clean Markdown prompt or valid JSON messages array',
    },
    limitations: [
      'Formats text locally; paste the generated output into ChatGPT or an OpenAI-compatible playground.',
    ],
    faqs: [
      {
        question: 'Why fence reference data in triple backticks?',
        answer: 'Fencing raw logs, CSVs, or copy keeps instructions cleanly separated from input data.',
      },
    ],
    relatedSlugs: ['claude-prompt-formatter', 'gemini-prompt-formatter', 'few-shot-prompt-builder', 'json-formatter'],
  },
  {
    id: 53,
    slug: 'claude-prompt-formatter',
    name: 'Claude Prompt Formatter',
    category: 'developer-code-tools',
    description: 'Structure <role>, <context>, <instructions>, <examples>, and <output_format> XML tags tailored for Anthropic Claude.',
    keywords: ['claude prompt formatter', 'xml tags prompt', 'anthropic prompt structure'],
    icon: 'Code2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-productivity/ClaudePromptFormatterTool')),
    howToSteps: [
      'Populate the XML section fields (role, context, instructions, examples, output format).',
      'Optionally include a <thinking_guidance> scratchpad directive.',
      'Copy or download the XML-tagged prompt.',
    ],
    example: {
      title: 'Structuring an API documentation review for Claude',
      inputSummary: 'Role + Context + 3 Instructions + Bad/Good Example pair',
      outputSummary: 'Clean XML-delimited prompt ready to paste into Claude',
    },
    limitations: [
      'Purely formats XML-structured text locally; avoid pasting unescaped closing tags inside your content.',
    ],
    faqs: [
      {
        question: 'Why does Claude work especially well with XML tags?',
        answer: 'Explicit XML delimiters help Claude distinguish instructions, background documents, examples, and expected output tags without confusion.',
      },
    ],
    relatedSlugs: ['chatgpt-prompt-formatter', 'gemini-prompt-formatter', 'few-shot-prompt-builder', 'ai-role-prompt-generator'],
  },
  {
    id: 54,
    slug: 'gemini-prompt-formatter',
    name: 'Gemini Prompt Formatter',
    category: 'developer-code-tools',
    description: 'Assemble multimodal references, task objectives, output schemas, and strict grounding constraints for Google Gemini.',
    keywords: ['gemini prompt formatter', 'multimodal prompt builder', 'grounding prompt'],
    icon: 'Sparkles',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-productivity/GeminiPromptFormatterTool')),
    howToSteps: [
      'Select the input modality (Text, Image/Screenshot, Audio/Video, or Codebase).',
      'Describe attached media notes, primary objective, and output table/schema.',
      'Copy the grounded Gemini prompt.',
    ],
    example: {
      title: 'Auditing a mobile checkout screenshot for accessibility',
      inputSummary: 'Image / Screenshot Analysis · Grounding enabled · Table schema',
      outputSummary: 'Structured Gemini prompt preventing ungrounded visual guesses',
    },
    limitations: [
      'Generates the prompt text only; attach your actual image or file inside Gemini when pasting.',
    ],
    faqs: [
      {
        question: 'What does the grounding constraint do?',
        answer: 'It instructs the model to report "Not visible in provided input" when text or UI elements are unreadable instead of guessing.',
      },
    ],
    relatedSlugs: ['claude-prompt-formatter', 'chatgpt-prompt-formatter', 'ai-prompt-generator', 'ai-research-prompt-builder'],
  },
  {
    id: 55,
    slug: 'ai-image-prompt-builder',
    name: 'AI Image Prompt Builder',
    category: 'social-media-utilities',
    description: 'Combine subject, art style, lighting, camera lens, aspect ratio, and negative rules for Midjourney, Imagen, or Flux.',
    keywords: ['ai image prompt builder', 'midjourney prompt generator', 'photography prompt'],
    icon: 'Image',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiImagePromptBuilderTool')),
    howToSteps: [
      'Choose Standard Natural Prompt or Midjourney (--ar / --no flags).',
      'Describe your main subject and pick Style, Lighting, Lens, and Aspect Ratio.',
      'Copy the assembled prompt into your preferred image generator.',
    ],
    example: {
      title: 'Building a studio ceramic product shot prompt',
      inputSummary: 'Studio Product Shot · Softbox · 85mm · 4:3 · --no text overlays',
      outputSummary: 'Single-line formatted prompt ready for Midjourney or Imagen',
    },
    limitations: [
      'Builds text prompts only; it does not render AI images directly in the browser.',
    ],
    faqs: [
      {
        question: 'When should I switch to Midjourney flag mode?',
        answer: 'Use Midjourney mode when pasting into Midjourney so aspect ratio (--ar) and exclusions (--no) use exact flag syntax.',
      },
    ],
    relatedSlugs: ['ai-logo-prompt-builder', 'ai-video-prompt-builder', 'image-resizer', 'image-cropper'],
  },
  {
    id: 56,
    slug: 'ai-video-prompt-builder',
    name: 'AI Video Prompt Builder',
    category: 'social-media-utilities',
    description: 'Structure scene setting, subject motion, camera movement, lighting, pacing, and shot duration for AI video tools.',
    keywords: ['ai video prompt builder', 'veo prompt', 'sora prompt', 'runway prompt'],
    icon: 'Video',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiVideoPromptBuilderTool')),
    howToSteps: [
      'Describe the physical environment and the subject action.',
      'Pick camera motion, pacing, and shot duration (4–10 seconds).',
      'Copy the cohesive shot prompt for Veo, Sora, Runway, or Kling.',
    ],
    example: {
      title: 'Crafting a smooth forest trail tracking shot',
      inputSummary: 'Misty cedar forest · Trail runner · Lateral tracking · 6 seconds',
      outputSummary: 'Continuous single-shot video prompt specifying physics and lighting',
    },
    limitations: [
      'Generates text prompts locally; video rendering happens inside your chosen external video platform.',
    ],
    faqs: [
      {
        question: 'Why specify single continuous shot and pacing?',
        answer: 'AI video models hold visual consistency far better when camera motion and pacing describe one continuous shot rather than multiple jump cuts.',
      },
    ],
    relatedSlugs: ['ai-image-prompt-builder', 'youtube-title-description-builder', 'ai-logo-prompt-builder', 'social-media-caption-generator'],
  },
  {
    id: 57,
    slug: 'ai-logo-prompt-builder',
    name: 'AI Logo Prompt Builder',
    category: 'social-media-utilities',
    description: 'Generate clean 2D vector logo prompts with brand name, industry, mark style, palette, and flat-design rules.',
    keywords: ['ai logo prompt builder', 'vector logo prompt', 'brand mark prompt'],
    icon: 'Palette',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiLogoPromptBuilderTool')),
    howToSteps: [
      'Enter your brand name, industry, and preferred color palette.',
      'Pick an icon style and typography treatment.',
      'Keep Flat 2D Vector Rules checked and copy the prompt.',
    ],
    example: {
      title: 'Prompting a minimal monogram logo for a clean-tech startup',
      inputSummary: 'Northwind Labs · Minimal geometric monogram · Navy & Cobalt',
      outputSummary: 'Clean vector logo prompt excluding 3D mockups and drop shadows',
    },
    limitations: [
      'Text-to-image outputs are raster previews—trace final concepts into SVG in a vector editor before print use.',
    ],
    faqs: [
      {
        question: 'Why exclude 3D mockups from logo prompts?',
        answer: 'Flat centered marks on solid backgrounds are much cleaner to trace into scalable SVG assets than angled wall or stationery mockups.',
      },
    ],
    relatedSlugs: ['ai-image-prompt-builder', 'qr-code-generator', 'png-to-webp', 'image-resizer'],
  },
  {
    id: 58,
    slug: 'ai-coding-prompt-builder',
    name: 'AI Coding Prompt Builder',
    category: 'developer-code-tools',
    description: 'Create rigorous engineering prompts specifying tech stack, architecture constraints, error handling, and unit tests.',
    keywords: ['ai coding prompt', 'developer prompt builder', 'code review prompt'],
    icon: 'Code2',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiCodingPromptBuilderTool')),
    howToSteps: [
      'Select your target tech stack and describe the feature, refactor, or bug fix.',
      'Specify architecture standards, error-handling rules, and test requirements.',
      'Copy or download the Markdown spec for Claude, ChatGPT, or Gemini.',
    ],
    example: {
      title: 'Specifying an AbortController search hook in React',
      inputSummary: 'TypeScript + React 19 · Explicit error states · Vitest tests',
      outputSummary: 'Complete engineering prompt prohibiting "// TODO" placeholders',
    },
    limitations: [
      'Generates specifications only; always review and test generated code locally before committing.',
    ],
    faqs: [
      {
        question: 'What reduces broken or incomplete AI code snippets?',
        answer: 'Explicitly listing error-handling paths, test requirements, and banning placeholder comments significantly improves code completeness.',
      },
    ],
    relatedSlugs: ['json-formatter', 'claude-prompt-formatter', 'ai-agent-workflow-prompt-builder', 'few-shot-prompt-builder'],
  },
  {
    id: 59,
    slug: 'ai-research-prompt-builder',
    name: 'AI Research Prompt Builder',
    category: 'productivity-data-tools',
    description: 'Design deep-research prompts with source quality rules, citation formatting, synthesis structure, and fact guardrails.',
    keywords: ['ai research prompt', 'deep research prompt builder', 'citation prompt'],
    icon: 'Microscope',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiResearchPromptBuilderTool')),
    howToSteps: [
      'Enter your research question or comparative hypothesis.',
      'Define acceptable source criteria, citation format, and synthesis outline.',
      'Copy or download the Markdown research brief.',
    ],
    example: {
      title: 'Researching Serverless Postgres vs Self-Hosted VPS costs',
      inputSummary: 'Primary pricing docs + benchmarks · Inline citations [1]',
      outputSummary: 'Structured brief forcing separation of verified figures and estimates',
    },
    limitations: [
      'Always verify citations and URLs returned by external AI tools against original primary sources.',
    ],
    faqs: [
      {
        question: 'Why require separating verified data from estimates?',
        answer: 'It stops AI summaries from blending hard benchmark numbers together with extrapolated guesses.',
      },
    ],
    relatedSlugs: ['gemini-prompt-formatter', 'task-breakdown-prompt-builder', 'blog-outline-generator', 'ai-prompt-generator'],
  },
  {
    id: 60,
    slug: 'ai-agent-workflow-prompt-builder',
    name: 'AI Agent Workflow Prompt Builder',
    category: 'productivity-data-tools',
    description: 'Draft autonomous or human-in-the-loop agent system specs with triggers, tool schemas, execution loops, and fallbacks.',
    keywords: ['ai agent prompt builder', 'agent workflow spec', 'tool calling prompt'],
    icon: 'Bot',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-productivity/AiAgentWorkflowPromptBuilderTool')),
    howToSteps: [
      'Define the agent name, primary goal, and incoming trigger payload.',
      'List available tool functions and strict escalation/fallback rules.',
      'Copy or download the Markdown agent specification.',
    ],
    example: {
      title: 'Specifying a Support Triage Coordinator agent',
      inputSummary: '3 read/draft tools · Escalate billing disputes > $200 to Tier-2',
      outputSummary: 'Structured agent loop enforcing read-before-write and human escalation',
    },
    limitations: [
      'Produces agent system prompt documentation locally; tool execution requires your backend or agent runtime.',
    ],
    faqs: [
      {
        question: 'Why define fallback rules inside an agent prompt?',
        answer: 'Explicit escalation thresholds prevent automated workflows from taking irreversible actions when data is missing or tools fail.',
      },
    ],
    relatedSlugs: ['ai-coding-prompt-builder', 'task-breakdown-prompt-builder', 'claude-prompt-formatter', 'json-formatter'],
  },

  // 61-70: AI Writing & Content Tools
  {
    id: 61,
    slug: 'ai-email-prompt-builder',
    name: 'AI Email Prompt Builder',
    category: 'text-writing-tools',
    description: 'Build structured email writing prompts for cold outreach, follow-ups, customer apologies, and product announcements.',
    keywords: ['ai email prompt', 'cold outreach prompt', 'follow up email template'],
    icon: 'Mail',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-writing/AiEmailPromptBuilderTool')),
    howToSteps: [
      'Pick a template tab (Cold Outreach, Follow-Up, Customer Apology, or Product Announcement).',
      'Customize recipient role, scenario details, call-to-action, and word cap.',
      'Copy the prompt into your AI assistant to generate crisp subject lines and body copy.',
    ],
    example: {
      title: 'Drafting a concise B2B cold outreach prompt',
      inputSummary: 'Cold Outreach · Under 140 words · 15-minute intro call CTA',
      outputSummary: 'Structured prompt requesting 2 subject lines and a spam-free email draft',
    },
    limitations: [
      'Generates structured writing prompts locally rather than sending emails directly.',
    ],
    faqs: [
      {
        question: 'Why cap outreach emails under 150 words?',
        answer: 'Shorter, scannable emails with one clear ask get higher read rates on mobile inboxes.',
      },
    ],
    relatedSlugs: ['cover-letter-prompt-builder', 'social-media-caption-generator', 'word-counter', 'reading-time-calculator'],
  },
  {
    id: 62,
    slug: 'blog-outline-generator',
    name: 'Blog Outline Generator',
    category: 'seo-marketing-tools',
    description: 'Generate structured H1/H2/H3 SEO article outlines locally by search intent (How-To, Comparison, Listicle, Pillar Guide).',
    keywords: ['blog outline generator', 'seo article outline', 'h2 h3 heading planner'],
    icon: 'FileEdit',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-writing/BlogOutlineGeneratorTool')),
    howToSteps: [
      'Enter your article topic, primary keyword, and target audience.',
      'Select the matching search intent format (How-To, Comparison, Listicle, or Pillar Guide).',
      'Copy or download the ready-to-write Markdown H2/H3 outline.',
    ],
    example: {
      title: 'Structuring a technical tutorial on browser PDF processing',
      inputSummary: 'Topic: Client-Side PDF Processing · Format: How-To Tutorial',
      outputSummary: '6-section Markdown outline with H2s, H3s, and FAQ prompts',
    },
    limitations: [
      'Uses rule-based editorial templates locally; customize headings to reflect real search-volume keywords and original insights.',
    ],
    faqs: [
      {
        question: 'Can I download the outline as Markdown?',
        answer: 'Yes. Click Download .MD to save the H1/H2/H3 structure directly to your writing workspace.',
      },
    ],
    relatedSlugs: ['word-counter', 'reading-time-calculator', 'text-to-slug', 'youtube-title-description-builder'],
  },
  {
    id: 63,
    slug: 'social-media-caption-generator',
    name: 'Social Media Caption Generator',
    category: 'social-media-utilities',
    description: 'Format hook, bullet takeaways, call-to-action, and hashtags with live character limits for LinkedIn, X, Instagram, and Facebook.',
    keywords: ['social media caption generator', 'linkedin post formatter', 'x character limit'],
    icon: 'Share2',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-writing/SocialMediaCaptionGeneratorTool')),
    howToSteps: [
      'Select LinkedIn, X (Twitter), Instagram, or Facebook.',
      'Enter your opening hook, line-by-line takeaways, CTA, and keywords for hashtags.',
      'Watch the live character counter and copy or download your formatted caption.',
    ],
    example: {
      title: 'Formatting a LinkedIn product privacy post',
      inputSummary: 'Hook + 3 takeaways + question CTA + 4 hashtags',
      outputSummary: 'Scannable post well within LinkedIn’s 3,000-character ceiling',
    },
    limitations: [
      'Does not auto-schedule or publish posts to social accounts—copy and paste into your scheduler.',
    ],
    faqs: [
      {
        question: 'How does X (Twitter) mode differ?',
        answer: 'X mode keeps formatting tight against the 280-character limit and trims takeaways to keep posts concise.',
      },
    ],
    relatedSlugs: ['character-counter', 'youtube-title-description-builder', 'qr-code-generator', 'product-description-generator'],
  },
  {
    id: 64,
    slug: 'product-description-generator',
    name: 'Product Description Generator',
    category: 'seo-marketing-tools',
    description: 'Turn raw product features into customer-focused benefit bullets and structured e-commerce Markdown descriptions.',
    keywords: ['product description generator', 'ecommerce copy builder', 'features to benefits'],
    icon: 'ShoppingBag',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-writing/ProductDescriptionGeneratorTool')),
    howToSteps: [
      'Enter the product name, target buyer, and specifications.',
      'List pairs using "Feature -> Customer Benefit" on each line.',
      'Copy or download the formatted e-commerce description.',
    ],
    example: {
      title: 'Writing copy for an insulated travel mug',
      inputSummary: '3 Feature -> Benefit lines + capacity/weight specs',
      outputSummary: 'Clean Markdown overview, benefit bullets, and specs block',
    },
    limitations: [
      'Uses deterministic copy structuring locally; double-check physical dimensions and claims before publishing.',
    ],
    faqs: [
      {
        question: 'Why map every feature to a benefit?',
        answer: 'Shoppers scan for what a feature does for their daily routine rather than raw material names alone.',
      },
    ],
    relatedSlugs: ['blog-outline-generator', 'social-media-caption-generator', 'word-counter', 'discount-calculator'],
  },
  {
    id: 65,
    slug: 'youtube-title-description-builder',
    name: 'YouTube Title and Description Builder',
    category: 'social-media-utilities',
    description: 'Generate click-worthy video title formulas with character lengths alongside SEO descriptions and chapter timestamps.',
    keywords: ['youtube title generator', 'youtube description builder', 'video chapters formatter'],
    icon: 'Youtube',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-writing/YoutubeTitleDescriptionBuilderTool')),
    howToSteps: [
      'Enter your core video topic and the viewer outcome.',
      'Review the 4 generated title options and their character counts.',
      'Fill in your 00:00 chapter timestamps and links, then copy or download.',
    ],
    example: {
      title: 'Packaging metadata for a React PDF tutorial',
      inputSummary: 'Topic + 4 timestamps + 2 resource links',
      outputSummary: '4 title variations (under 70 chars) plus YouTube-ready description & chapters',
    },
    limitations: [
      'YouTube requires chapters to start at 00:00 with at least 3 timestamps in ascending order.',
    ],
    faqs: [
      {
        question: 'What is the ideal YouTube title length?',
        answer: 'Keeping titles under 60–65 characters prevents truncation in mobile search results and suggested feeds.',
      },
    ],
    relatedSlugs: ['reading-time-calculator', 'social-media-caption-generator', 'character-counter', 'ai-video-prompt-builder'],
  },
  {
    id: 66,
    slug: 'resume-bullet-improver',
    name: 'Resume Bullet Improver',
    category: 'text-writing-tools',
    description: 'Flag passive resume phrases locally and assemble quantified STAR / XYZ achievement bullets with strong action verbs.',
    keywords: ['resume bullet improver', 'star resume builder', 'xyz formula resume'],
    icon: 'Briefcase',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-writing/ResumeBulletImproverTool')),
    howToSteps: [
      'Optionally paste an existing bullet to check for weak passive phrases or missing metrics.',
      'Select a strong action verb and enter what you built plus your measurable impact.',
      'Copy your polished bullet or use the generated AI variations prompt.',
    ],
    example: {
      title: 'Upgrading a vague frontend performance bullet',
      inputSummary: 'Verb: Optimized · checkout bundle splitting · cutting LCP by 42%',
      outputSummary: 'Quantified action-first bullet ready for a technical resume',
    },
    limitations: [
      'Only include accurate, verifiable metrics from your own work—never inflate or fabricate numbers.',
    ],
    faqs: [
      {
        question: 'What is the Google XYZ resume formula?',
        answer: 'It structures bullets as "Accomplished [X] as measured by [Y], by doing [Z]" so impact is clear in one glance.',
      },
    ],
    relatedSlugs: ['cover-letter-prompt-builder', 'word-counter', 'character-counter', 'ai-email-prompt-builder'],
  },
  {
    id: 67,
    slug: 'cover-letter-prompt-builder',
    name: 'Cover Letter Prompt Builder',
    category: 'text-writing-tools',
    description: 'Structure tailored cover letter prompts anchored strictly in your verified achievements and target job priorities.',
    keywords: ['cover letter prompt builder', 'job application prompt', 'tailored cover letter'],
    icon: 'FileText',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-writing/CoverLetterPromptBuilderTool')),
    howToSteps: [
      'Enter the target Job Role and Company Name.',
      'List your verified achievements and key priorities from the job listing.',
      'Copy the prompt into ChatGPT, Claude, or Gemini and review the draft carefully.',
    ],
    example: {
      title: 'Creating a Senior Frontend Engineer application prompt',
      inputSummary: 'Role + Company + 3 verified metrics + anti-cliché rules',
      outputSummary: '250–320 word cover letter prompt prohibiting fabricated claims',
    },
    limitations: [
      'Generates a structured AI prompt rather than submitting job applications; always proofread final letters.',
    ],
    faqs: [
      {
        question: 'Why prohibit clichés like "I am writing to express my interest"?',
        answer: 'Opening directly with relevant impact or why the company’s product matters saves hiring managers time.',
      },
    ],
    relatedSlugs: ['resume-bullet-improver', 'ai-email-prompt-builder', 'word-counter', 'reading-time-calculator'],
  },
  {
    id: 68,
    slug: 'meeting-summary-template-builder',
    name: 'Meeting Summary Template Builder',
    category: 'productivity-data-tools',
    description: 'Organize meeting attendees, agenda topics, key decisions, and an action-item owner table in clean Markdown.',
    keywords: ['meeting summary template', 'meeting notes formatter', 'action items table'],
    icon: 'Users',
    isReady: true,
    component: lazy(() => import('@/src/tools/ai-writing/MeetingSummaryTemplateBuilderTool')),
    howToSteps: [
      'Fill in the meeting title, date, attendees, agenda, and key decisions.',
      'Add action item rows with Task, Owner, and Due Date.',
      'Copy or download the formatted Markdown summary.',
    ],
    example: {
      title: 'Documenting a Q4 launch readiness sync',
      inputSummary: '4 attendees · 2 key decisions · 2 owner-assigned action items',
      outputSummary: 'Clean Markdown document with aligned action-item table',
    },
    limitations: [
      'Formats notes manually entered in the browser; does not transcribe audio recordings.',
    ],
    faqs: [
      {
        question: 'Where can I paste the Markdown summary?',
        answer: 'GitHub, Notion, Linear, Obsidian, Confluence, and Slack all handle Markdown headings and tables cleanly.',
      },
    ],
    relatedSlugs: ['study-plan-generator', 'prompt-library-manager', 'date-difference-calculator', 'line-break-remover'],
  },
  {
    id: 69,
    slug: 'quiz-flashcard-generator',
    name: 'Quiz and Flashcard Generator',
    category: 'productivity-data-tools',
    description: 'Turn "Term: Definition" notes into an interactive flip-card study deck, multiple-choice quiz, and Anki CSV export.',
    keywords: ['flashcard generator', 'quiz maker from notes', 'anki csv export', 'study deck'],
    icon: 'GraduationCap',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/ai-writing/QuizFlashcardGeneratorTool')),
    howToSteps: [
      'Paste study notes formatted as "Term: Definition" or "Question -> Answer" one per line.',
      'Flip through Interactive Flashcards, shuffle the deck, or switch to Multiple-Choice Quiz mode.',
      'Copy the deck or export an Anki-ready .CSV file.',
    ],
    example: {
      title: 'Studying distributed systems terminology',
      inputSummary: '4 Term: Definition lines',
      outputSummary: 'Interactive 4-card flip deck + self-scoring quiz + Anki CSV',
    },
    limitations: [
      'Deterministic parser expects "Term: Definition", "Term -> Answer", or "Term - Definition" delimiters; multiple-choice mode needs at least 2 cards.',
    ],
    faqs: [
      {
        question: 'Can I import the downloaded CSV into Anki?',
        answer: 'Yes. Each row outputs clean quoted "Front","Back" columns compatible with Anki and Quizlet CSV imports.',
      },
    ],
    relatedSlugs: ['study-plan-generator', 'reading-time-calculator', 'word-counter', 'remove-duplicate-lines'],
  },
  {
    id: 70,
    slug: 'study-plan-generator',
    name: 'Study Plan Generator',
    category: 'productivity-data-tools',
    description: 'Build a balanced day-by-day study schedule across weeks, daily hours, and syllabus topics with CSV and Markdown export.',
    keywords: ['study plan generator', 'exam schedule maker', 'day by day study timetable'],
    icon: 'CalendarDays',
    isReady: true,
    popular: true,
    component: lazy(() => import('@/src/tools/ai-writing/StudyPlanGeneratorTool')),
    howToSteps: [
      'Enter your exam or skill goal, start date, total weeks, study days per week, and hours per day.',
      'List your syllabus topics one per line.',
      'Review the dated schedule table, then copy Markdown or download CSV.',
    ],
    example: {
      title: 'Planning a 3-week cloud certification sprint',
      inputSummary: '3 weeks · 5 days/week · 2 hrs/day · 7 syllabus topics',
      outputSummary: '15 dated study sessions (30 total hours) with Practice & Mock Test phases',
    },
    limitations: [
      'Distributes topics evenly across sessions without weighting topic difficulty automatically—adjust hours manually for harder units.',
    ],
    faqs: [
      {
        question: 'Does the schedule reserve time for review and practice tests?',
        answer: 'Yes. The final session of each study week focuses on Active Recall & Practice, and the last 15% of sessions shift to Mock Test & Final Review.',
      },
    ],
    relatedSlugs: ['quiz-flashcard-generator', 'date-difference-calculator', 'meeting-summary-template-builder', 'task-breakdown-prompt-builder'],
  },

  // 71-80: SEO & Digital Marketing Tools (100% Functional)
  {
    id: 71,
    slug: 'meta-title-generator',
    name: 'Meta Title Generator',
    category: 'seo-marketing-tools',
    description: 'Craft click-worthy SEO title tags with real-time Canvas pixel width checks and proven search templates.',
    keywords: ['meta title generator', 'seo title checker', 'title tag pixel width'],
    icon: 'Search',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/MetaTitleGeneratorTool')),
    howToSteps: [
      'Enter your target keyword, value proposition, brand name, and current year.',
      'Click any formula template to load it into the editor or write your own custom title.',
      'Keep character count between 30–60 characters and pixel width under 580–600px.',
      'Copy the title or HTML <title> tag or download as .TXT.',
    ],
    example: {
      title: 'Optimizing a SaaS landing page title for Google Desktop',
      inputSummary: 'Keyword: Free Online PDF Merger · Brand: ToolDeck',
      outputSummary: 'Free Online PDF Merger – Zero File Uploads | ToolDeck (53 chars · ~495px)',
    },
    limitations: [
      'Google dynamically rewrites title tags for certain search queries depending on user intent.',
      'Pixel width is measured against Google Desktop 20px Arial font metrics.',
    ],
    faqs: [
      {
        question: 'Why does pixel width matter more than character count for SEO titles?',
        answer: 'Google truncates SERP titles based on pixel container width (~600px on desktop), not raw character count. Wide letters like "W" and "M" occupy far more space than "i" or "l".',
      },
      {
        question: 'Should I put my primary keyword at the front of the title?',
        answer: 'Yes. Front-loading your primary keyword improves scannability for searchers and avoids truncation hiding your main topic.',
      },
    ],
    relatedSlugs: ['meta-description-generator', 'serp-snippet-preview', 'open-graph-generator', 'content-brief-builder'],
  },
  {
    id: 72,
    slug: 'meta-description-generator',
    name: 'Meta Description Generator',
    category: 'seo-marketing-tools',
    description: 'Write high-CTR 155-character meta descriptions using proven conversion templates and live length counters.',
    keywords: ['meta description generator', 'seo snippet writer', '155 character meta'],
    icon: 'FileText',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/MetaDescriptionGeneratorTool')),
    howToSteps: [
      'Enter your page topic, target audience, primary benefit, and call-to-action.',
      'Select a copy template or edit directly in the final description box.',
      'Aim for 120–155 characters so Google displays the full summary without clipping.',
      'Copy the HTML meta tag or download a text copy.',
    ],
    example: {
      title: 'Drafting a concise product page meta description',
      inputSummary: 'Topic: PDF Splitter · Benefit: split pages locally in seconds',
      outputSummary: 'Split PDF files by page range locally in your browser with zero uploads. Fast, free, and private. Try it now. (110 chars)',
    },
    limitations: [
      'Search engines may pull on-page body excerpts instead of the meta description for long-tail queries.',
    ],
    faqs: [
      {
        question: 'What is the ideal meta description length?',
        answer: 'Most SEO practitioners target 120 to 155 characters so the full message renders cleanly on both desktop and mobile SERPs.',
      },
    ],
    relatedSlugs: ['meta-title-generator', 'serp-snippet-preview', 'open-graph-generator', 'product-description-generator'],
  },
  {
    id: 73,
    slug: 'content-brief-builder',
    name: 'Content Brief Builder',
    category: 'seo-marketing-tools',
    description: 'Structure complete SEO content briefs with target keyword, search intent, H2 headings, and NLP terms exported as Markdown.',
    keywords: ['seo content brief', 'article brief builder', 'nlp keyword brief'],
    icon: 'FileEdit',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/ContentBriefBuilderTool')),
    howToSteps: [
      'Specify the primary keyword, search intent, target audience, and word count goal.',
      'List your required H2 subheadings and semantic NLP terms one per line.',
      'Copy the structured Markdown brief or download it as a .MD file for writers.',
    ],
    example: {
      title: 'Preparing a technical SEO guide brief',
      inputSummary: 'Keyword: core web vitals optimization · Intent: Informational · 1,800 words',
      outputSummary: 'Complete Markdown brief with H2 outline, target NLP vocabulary, and internal link checklist',
    },
    limitations: [
      'Does not scrape live competitor SERPs automatically; supply your own researched NLP terms and H2 headings.',
    ],
    faqs: [
      {
        question: 'Can I import the exported .MD brief into Notion or Google Docs?',
        answer: 'Yes. Markdown pastes cleanly into Notion, GitHub, and modern CMS editors.',
      },
    ],
    relatedSlugs: ['blog-outline-generator', 'meta-title-generator', 'schema-faq-jsonld-generator', 'word-counter'],
  },
  {
    id: 74,
    slug: 'schema-faq-jsonld-generator',
    name: 'FAQ Schema Generator',
    category: 'seo-marketing-tools',
    description: 'Build valid Schema.org FAQPage JSON-LD structured data scripts dynamically from question-and-answer rows.',
    keywords: ['faq schema generator', 'faqpage json-ld', 'structured data builder'],
    icon: 'Braces',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/FaqSchemaGeneratorTool')),
    howToSteps: [
      'Add one or more Question and Answer pairs using the dynamic row controls.',
      'Review the auto-generated Schema.org FAQPage JSON-LD <script> block.',
      'Copy the script tag into your HTML <head> or download the .JSONLD file.',
    ],
    example: {
      title: 'Adding FAQ structured data to a product landing page',
      inputSummary: '3 customer support Q&A pairs',
      outputSummary: 'Valid <script type="application/ld+json"> FAQPage object ready for Rich Results Test',
    },
    limitations: [
      'Google restricts FAQ rich result displays primarily to authoritative government and health websites, though structured data still aids search engine comprehension.',
    ],
    faqs: [
      {
        question: 'Does every FAQ in the JSON-LD need to be visible on the page?',
        answer: 'Yes. Search engine guidelines require structured FAQ questions and answers to match content visible to users on the same page.',
      },
    ],
    relatedSlugs: ['schema-markup-generator', 'meta-title-generator', 'serp-snippet-preview', 'json-formatter'],
  },
  {
    id: 75,
    slug: 'robots-txt-generator',
    name: 'Robots.txt Generator',
    category: 'seo-marketing-tools',
    description: 'Generate clean robots.txt crawler directives with User-agent presets, Allow/Disallow paths, crawl-delay, and sitemap URLs.',
    keywords: ['robots.txt generator', 'crawler directives', 'disallow paths seo'],
    icon: 'ShieldCheck',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/RobotsTxtGeneratorTool')),
    howToSteps: [
      'Choose a target User-agent (*, Googlebot, Bingbot, or GPTBot) and optional Crawl-delay.',
      'List Allow paths and Disallow paths one per line (such as /admin/ or /private/).',
      'Include your full XML Sitemap URL, then copy or download robots.txt.',
    ],
    example: {
      title: 'Blocking staging directories while exposing the XML sitemap',
      inputSummary: 'User-agent: * · Disallow: /admin/, /api/ · Sitemap: https://example.com/sitemap.xml',
      outputSummary: 'Standards-compliant robots.txt ready to place at your domain root',
    },
    limitations: [
      'Robots.txt controls crawling, not indexing—use a noindex meta tag or X-Robots-Tag header to block sensitive pages from appearing in search results.',
    ],
    faqs: [
      {
        question: 'Where must robots.txt be hosted?',
        answer: 'It must be served from the root of your host domain, such as https://yourdomain.com/robots.txt.',
      },
    ],
    relatedSlugs: ['xml-sitemap-generator', 'serp-snippet-preview', 'schema-markup-generator', 'utm-campaign-url-builder'],
  },
  {
    id: 76,
    slug: 'xml-sitemap-generator',
    name: 'XML Sitemap Generator',
    category: 'seo-marketing-tools',
    description: 'Convert a list of website URLs into a valid UTF-8 sitemap.xml file with lastmod, changefreq, and priority tags.',
    keywords: ['xml sitemap generator', 'sitemap.xml maker', 'search console sitemap'],
    icon: 'FileCode2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/XmlSitemapGeneratorTool')),
    howToSteps: [
      'Paste one full https:// URL per line into the input box.',
      'Select default changefreq, priority, and optional lastmod date.',
      'Copy the valid XML markup or click Download sitemap.xml.',
    ],
    example: {
      title: 'Building a sitemap for a static marketing site',
      inputSummary: '25 canonical https:// URLs · changefreq: weekly · priority: 0.8',
      outputSummary: 'Valid sitemaps.org 0.9 XML document ready for Google Search Console submission',
    },
    limitations: [
      'Standard sitemaps support up to 50,000 URLs or 50 MB uncompressed per file; larger sites should split into a sitemap index.',
    ],
    faqs: [
      {
        question: 'Does the generator automatically skip duplicate or invalid URLs?',
        answer: 'Yes. Lines without valid http:// or https:// syntax are flagged and skipped, and duplicate URLs are deduplicated automatically.',
      },
    ],
    relatedSlugs: ['robots-txt-generator', 'meta-title-generator', 'utm-campaign-url-builder', 'schema-markup-generator'],
  },
  {
    id: 77,
    slug: 'schema-markup-generator',
    name: 'Schema Markup Generator',
    category: 'seo-marketing-tools',
    description: 'Generate valid Schema.org JSON-LD scripts for Article, Product, LocalBusiness, and Organization pages locally.',
    keywords: ['schema markup generator', 'json-ld generator', 'product schema', 'localbusiness schema'],
    icon: 'Code2',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/SchemaMarkupGeneratorTool')),
    howToSteps: [
      'Select your Schema.org entity type: Article, Product, LocalBusiness, or Organization.',
      'Fill in the structured properties such as headline, price, SKU, or street address.',
      'Copy the ready-to-embed <script type="application/ld+json"> tag or download .JSONLD.',
    ],
    example: {
      title: 'Creating Product Offer JSON-LD for an e-commerce SKU',
      inputSummary: 'Product: Ergonomic Keyboard · $149.00 USD · InStock',
      outputSummary: 'Formatted Schema.org Product JSON-LD script block',
    },
    limitations: [
      'Validate final rendered pages with Google Rich Results Test after deploying to ensure CMS templates do not escape quotes.',
    ],
    faqs: [
      {
        question: 'Which structured data format does Google recommend?',
        answer: 'Google explicitly recommends JSON-LD placed inside a <script type="application/ld+json"> tag because it separates structured data from HTML layout.',
      },
    ],
    relatedSlugs: ['schema-faq-jsonld-generator', 'open-graph-generator', 'meta-title-generator', 'json-formatter'],
  },
  {
    id: 78,
    slug: 'open-graph-generator',
    name: 'Open Graph Generator',
    category: 'seo-marketing-tools',
    description: 'Create Open Graph (og:title, og:description, og:image) and X/Twitter Card meta tags with a live social share card preview.',
    keywords: ['open graph generator', 'og meta tags', 'twitter card generator', 'social preview'],
    icon: 'Share2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/OpenGraphGeneratorTool')),
    howToSteps: [
      'Enter your page title, summary description, canonical URL, and 1200×630 image URL.',
      'Choose your og:type (website, article, product) and Twitter card format.',
      'Inspect the live social card preview, then copy or download the HTML meta tags.',
    ],
    example: {
      title: 'Configuring link previews for LinkedIn, Slack, and X',
      inputSummary: 'og:type: website · summary_large_image · 1200×630 cover URL',
      outputSummary: 'Complete Open Graph + Twitter meta tag block with properly escaped HTML attributes',
    },
    limitations: [
      'Preview cards display the image URL string without fetching external remote URLs to preserve browser privacy and avoid CORS issues.',
    ],
    faqs: [
      {
        question: 'What image dimensions work best for og:image?',
        answer: 'A 1200 × 630 px image (1.91:1 aspect ratio) displays crisply across LinkedIn, Facebook, Slack, Discord, and X.',
      },
    ],
    relatedSlugs: ['serp-snippet-preview', 'meta-title-generator', 'meta-description-generator', 'utm-campaign-url-builder'],
  },
  {
    id: 79,
    slug: 'serp-snippet-preview',
    name: 'SERP Snippet Preview',
    category: 'seo-marketing-tools',
    description: 'Preview live Google Desktop and Mobile search results with real Canvas pixel-width truncation warnings.',
    keywords: ['serp snippet preview', 'google search preview', 'title pixel width checker'],
    icon: 'Search',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/SerpSnippetPreviewTool')),
    howToSteps: [
      'Enter your SEO title, canonical page URL, and meta description.',
      'Switch between Desktop (600px) and Mobile (360px) viewports.',
      'Check the pixel truncation alerts and copy your final title and meta HTML.',
    ],
    example: {
      title: 'Checking whether a blog post title clips on Google Mobile',
      inputSummary: 'Title: 59 chars (548px) · URL: https://tooldeck.app/tools/pdf-merger',
      outputSummary: 'Breadcrumb preview + pixel telemetry confirming zero ellipsis truncation',
    },
    limitations: [
      'Simulates standard organic blue-link snippets; sitelinks, star ratings, or AI overviews vary by query.',
    ],
    faqs: [
      {
        question: 'How does the date prefix simulation help?',
        answer: 'When Google displays a publication date before your meta description, it consumes roughly 15–18 characters of your 920px budget.',
      },
    ],
    relatedSlugs: ['meta-title-generator', 'meta-description-generator', 'open-graph-generator', 'utm-campaign-url-builder'],
  },
  {
    id: 80,
    slug: 'utm-campaign-url-builder',
    name: 'UTM Link Builder',
    category: 'seo-marketing-tools',
    description: 'Build properly encoded Google Analytics UTM tracking URLs with source, medium, campaign, term, and content parameters.',
    keywords: ['utm link builder', 'utm campaign generator', 'analytics tracking url'],
    icon: 'Link2',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/seo/UtmLinkBuilderTool')),
    howToSteps: [
      'Enter your destination URL and required utm_source, utm_medium, and utm_campaign values.',
      'Optionally add utm_term and utm_content for ad group or link placement tracking.',
      'Toggle lowercase snake_case normalization to keep analytics reports clean, then copy the URL.',
    ],
    example: {
      title: 'Tagging a spring launch email newsletter link',
      inputSummary: 'URL: https://example.com/landing · source: newsletter · medium: email',
      outputSummary: 'https://example.com/landing?utm_source=newsletter&utm_medium=email&utm_campaign=spring_launch_2026',
    },
    limitations: [
      'Never use UTM tags on internal website navigation links because doing so resets active user sessions in analytics tools.',
    ],
    faqs: [
      {
        question: 'Why normalize UTM parameters to lowercase?',
        answer: 'Analytics platforms treat "Email" and "email" as separate channels; lowercase normalization prevents fragmented reporting.',
      },
    ],
    relatedSlugs: ['url-encoder-decoder', 'qr-code-generator', 'serp-snippet-preview', 'open-graph-generator'],
  },

  // 81-90: Developer Tools (100% Functional)
  {
    id: 81,
    slug: 'html-formatter',
    name: 'HTML Formatter',
    category: 'developer-code-tools',
    description: 'Beautify minified or messy HTML markup with clean tag nesting, void-element awareness, and 2- or 4-space indentation.',
    keywords: ['html formatter', 'html beautifier', 'pretty print html'],
    icon: 'Code2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/HtmlFormatterTool')),
    howToSteps: [
      'Paste raw or minified HTML into the left editor.',
      'Select 2-space or 4-space indentation.',
      'Copy the formatted HTML or download it as formatted.html.',
    ],
    example: {
      title: 'Expanding compressed single-line email or template HTML',
      inputSummary: '1-line minified HTML document (340 bytes)',
      outputSummary: 'Properly indented multi-line HTML tree preserving <script> and <style> blocks',
    },
    limitations: [
      'Assumes generally balanced HTML tags; severely malformed unclosed non-void tags may shift indentation depth.',
    ],
    faqs: [
      {
        question: 'Does the formatter keep void tags like <img> and <meta> unnested?',
        answer: 'Yes. HTML5 void elements such as br, hr, img, input, link, and meta do not increment indentation depth.',
      },
    ],
    relatedSlugs: ['html-minifier', 'css-formatter', 'js-formatter', 'html-entity-encoder'],
  },
  {
    id: 82,
    slug: 'css-formatter',
    name: 'CSS Formatter',
    category: 'developer-code-tools',
    description: 'Beautify compressed CSS stylesheets into readable, properly indented rule blocks locally in your browser.',
    keywords: ['css formatter', 'css beautifier', 'pretty print css'],
    icon: 'Code2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/CssFormatterTool')),
    howToSteps: [
      'Paste minified or unformatted CSS into the input box.',
      'Choose 2-space or 4-space indentation.',
      'Copy the beautified CSS or download formatted.css.',
    ],
    example: {
      title: 'Unpacking a production CSS bundle snippet for debugging',
      inputSummary: 'Single-line minified stylesheet with @media rules',
      outputSummary: 'Cleanly indented selectors, properties, and nested media query blocks',
    },
    limitations: [
      'Designed for standard CSS syntax and @media/@supports rules rather than SCSS mixins.',
    ],
    faqs: [
      {
        question: 'Are quoted strings inside CSS content properties preserved?',
        answer: 'Yes. The tokenizer skips over quoted strings and comments so colons and semicolons inside quotes stay intact.',
      },
    ],
    relatedSlugs: ['css-minifier', 'css-gradient-generator', 'css-box-shadow-generator', 'html-formatter'],
  },
  {
    id: 83,
    slug: 'js-formatter',
    name: 'JavaScript Formatter',
    category: 'developer-code-tools',
    description: 'Format minified or inconsistent JavaScript code with clean braces, spacing, and loop-header preservation.',
    keywords: ['javascript formatter', 'js beautifier', 'pretty print js'],
    icon: 'FileCode2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/JsFormatterTool')),
    howToSteps: [
      'Paste raw or single-line JavaScript code into the editor.',
      'Pick 2-space or 4-space indentation.',
      'Copy the formatted code or download formatted.js.',
    ],
    example: {
      title: 'Formatting an inline helper function for code review',
      inputSummary: 'Single-line calculateTotal() function with nested for-loop',
      outputSummary: 'Indented multi-line JavaScript preserving for(...) loop headers on one line',
    },
    limitations: [
      'Lightweight rule-based formatter; not a full AST parser for TypeScript generics or JSX.',
    ],
    faqs: [
      {
        question: 'Will strings or template literals be broken during formatting?',
        answer: 'No. Single-quoted, double-quoted, and backtick template strings are scanned intact without inserting line breaks.',
      },
    ],
    relatedSlugs: ['js-minifier', 'json-formatter', 'html-formatter', 'regex-tester'],
  },
  {
    id: 84,
    slug: 'html-minifier',
    name: 'HTML Minifier',
    category: 'developer-code-tools',
    description: 'Compress HTML markup by stripping comments and redundant inter-tag whitespace while measuring exact byte savings.',
    keywords: ['html minifier', 'compress html', 'reduce html size'],
    icon: 'Minimize2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/HtmlMinifierTool')),
    howToSteps: [
      'Paste formatted HTML markup into the source panel.',
      'Choose whether to strip standard HTML comments (<!-- ... -->).',
      'Review original bytes, minified bytes, and savings %, then copy or download.',
    ],
    example: {
      title: 'Shrinking an inline HTML email template',
      inputSummary: '312 bytes indented HTML with comments',
      outputSummary: '214 bytes minified HTML (-31% saved)',
    },
    limitations: [
      'Preserves <pre>, <textarea>, <script>, and <style> content structure while safely minifying inline <style> and <script> blocks.',
    ],
    faqs: [
      {
        question: 'Does the minifier touch text inside <pre> tags?',
        answer: 'No. Content inside <pre> and <textarea> blocks is protected so intentional whitespace and line breaks remain intact.',
      },
    ],
    relatedSlugs: ['html-formatter', 'css-minifier', 'js-minifier', 'html-entity-encoder'],
  },
  {
    id: 85,
    slug: 'css-minifier',
    name: 'CSS Minifier',
    category: 'developer-code-tools',
    description: 'Compress CSS rules by removing comments, redundant spaces, and trailing semicolons with live byte-savings telemetry.',
    keywords: ['css minifier', 'compress css', 'minify stylesheet'],
    icon: 'Minimize2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/CssMinifierTool')),
    howToSteps: [
      'Paste your CSS stylesheet into the left editor.',
      'Inspect the instant minified output and byte reduction percentage.',
      'Copy the compressed CSS or download styles.min.css.',
    ],
    example: {
      title: 'Minifying custom component styles for production',
      inputSummary: '268 bytes formatted CSS with comments',
      outputSummary: '164 bytes minified CSS (-39% saved)',
    },
    limitations: [
      'Does not perform property merging or vendor-prefix autoprefixing.',
    ],
    faqs: [
      {
        question: 'Is it safe to remove the final semicolon before a closing brace?',
        answer: 'Yes. In CSS syntax, the final declaration inside a rule block does not require a trailing semicolon before }.',
      },
    ],
    relatedSlugs: ['css-formatter', 'html-minifier', 'js-minifier', 'css-gradient-generator'],
  },
  {
    id: 86,
    slug: 'js-minifier',
    name: 'JavaScript Minifier',
    category: 'developer-code-tools',
    description: 'Strip JavaScript line/block comments and redundant whitespace safely while preserving strings and template literals.',
    keywords: ['javascript minifier', 'js minifier', 'compress js'],
    icon: 'Minimize2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/JsMinifierTool')),
    howToSteps: [
      'Paste JavaScript source code into the input editor.',
      'View the compressed output and byte savings percentage immediately.',
      'Copy the minified script or download bundle.min.js.',
    ],
    example: {
      title: 'Compressing a small analytics snippet before embedding',
      inputSummary: '264 bytes commented JS helper',
      outputSummary: '158 bytes compressed JS (-40% saved)',
    },
    limitations: [
      'Performs safe comment and whitespace compression without variable mangling or tree-shaking; ensure statements end with semicolons for best results.',
    ],
    faqs: [
      {
        question: 'Does this minifier rename my variable names?',
        answer: 'No. It preserves all identifier names so stack traces remain readable and runtime behavior is unaffected.',
      },
    ],
    relatedSlugs: ['js-formatter', 'html-minifier', 'css-minifier', 'json-formatter'],
  },
  {
    id: 87,
    slug: 'regex-tester',
    name: 'Regex Tester',
    category: 'developer-code-tools',
    description: 'Test JavaScript regular expressions with g, i, m, s flags, live match highlighting, capture groups, and common presets.',
    keywords: ['regex tester', 'regular expression debugger', 'regex capture groups'],
    icon: 'FileSearch',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/RegexTesterTool')),
    howToSteps: [
      'Enter a regular expression pattern or load a preset (Email, URL, ISO Date, Hex Color).',
      'Toggle regex flags g, i, m, and s as needed.',
      'Inspect highlighted matches and extracted capture groups ($1, $2, ...), then copy the regex literal.',
    ],
    example: {
      title: 'Extracting domain parts from email addresses',
      inputSummary: 'Pattern: ([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}) · Flag: g',
      outputSummary: '2 highlighted matches with $1 username and $2 domain capture groups',
    },
    limitations: [
      'Match output is capped at 250 matches per evaluation to prevent browser freezes on overly broad zero-width patterns.',
    ],
    faqs: [
      {
        question: 'Which regex engine does this tester use?',
        answer: 'It runs directly on your browser native ECMAScript RegExp engine, guaranteeing 100% compatibility with JavaScript and TypeScript.',
      },
    ],
    relatedSlugs: ['json-formatter', 'url-encoder-decoder', 'js-formatter', 'word-frequency-counter'],
  },
  {
    id: 88,
    slug: 'markdown-live-preview',
    name: 'Markdown Previewer',
    category: 'developer-code-tools',
    description: 'Write GitHub-flavored Markdown and inspect a live, DOMPurify-sanitized HTML preview side by side with HTML export.',
    keywords: ['markdown previewer', 'gfm markdown editor', 'markdown to html'],
    icon: 'FileText',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/MarkdownPreviewerTool')),
    howToSteps: [
      'Write or paste GitHub-Flavored Markdown (headings, tables, task lists, code blocks) in the editor.',
      'Preview the live DOMPurify-sanitized HTML rendering on the right.',
      'Copy the sanitized HTML fragment or download a standalone .HTML document.',
    ],
    example: {
      title: 'Previewing release notes with tables and task lists',
      inputSummary: 'Markdown draft with H1/H2, checkboxes, GFM table, and fenced code',
      outputSummary: 'Clean, XSS-sanitized HTML output ready for blogs or documentation',
    },
    limitations: [
      'Raw <script>, <style>, and <iframe> tags are intentionally stripped by DOMPurify for browser security.',
    ],
    faqs: [
      {
        question: 'Is the rendered HTML safe against XSS?',
        answer: 'Yes. Every rendered output passes through DOMPurify with unsafe protocols and executable tags forbidden.',
      },
    ],
    relatedSlugs: ['html-formatter', 'html-entity-encoder', 'word-counter', 'content-brief-builder'],
  },
  {
    id: 89,
    slug: 'url-encoder-decoder',
    name: 'URL Encoder & Decoder',
    category: 'developer-code-tools',
    description: 'Percent-encode or decode URLs and query parameter strings locally with an automatic query parameter breakdown table.',
    keywords: ['url encoder', 'url decoder', 'percent encoding', 'encodeURIComponent'],
    icon: 'Link2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/UrlEncoderDecoderTool')),
    howToSteps: [
      'Select Encode or Decode mode and choose Component (param value) or Full URI scope.',
      'Paste your URL or string into the input box.',
      'Inspect any parsed query parameters and copy the transformed string.',
    ],
    example: {
      title: 'Encoding query strings with spaces and ampersands',
      inputSummary: 'free pdf merger & dark=true (Component mode)',
      outputSummary: 'free%20pdf%20merger%20%26%20dark%3Dtrue',
    },
    limitations: [
      'Decoding malformed partial percent sequences (e.g. a lone %2) raises a validation warning rather than failing silently.',
    ],
    faqs: [
      {
        question: 'When should I use Component vs Full URI?',
        answer: 'Use Component (encodeURIComponent) when encoding individual query parameter values so characters like & and = are escaped. Use Full URI (encodeURI) when encoding a complete URL whose structure should remain intact.',
      },
    ],
    relatedSlugs: ['utm-campaign-url-builder', 'base64-encoder-decoder', 'html-entity-encoder', 'regex-tester'],
  },
  {
    id: 90,
    slug: 'html-entity-encoder',
    name: 'HTML Entity Encoder & Decoder',
    category: 'developer-code-tools',
    description: 'Escape HTML characters (<, >, &, quotes) into named entities or decode numeric and named HTML entities back to plain text.',
    keywords: ['html entity encoder', 'html escape', 'decode html entities'],
    icon: 'Code2',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/developer/HtmlEntityEncoderDecoderTool')),
    howToSteps: [
      'Switch between Encode Entities and Decode Entities mode.',
      'Optionally enable numeric encoding for non-ASCII symbols like © or —.',
      'Copy the escaped HTML or decoded plain text in one click.',
    ],
    example: {
      title: 'Escaping code snippets before embedding in HTML docs',
      inputSummary: '<div class="banner">Pricing & FAQ</div>',
      outputSummary: '&lt;div class=&quot;banner&quot;&gt;Pricing &amp; FAQ&lt;/div&gt;',
    },
    limitations: [
      'Named entity decoding covers common HTML entities (&amp;, &lt;, &gt;, &quot;, &apos;, &nbsp;, &copy;, &mdash;, etc.) plus all numeric decimal and hex entities.',
    ],
    faqs: [
      {
        question: 'Does decoding HTML entities execute scripts in my browser?',
        answer: 'No. Entities are decoded via pure string/code-point mapping without ever assigning to innerHTML.',
      },
    ],
    relatedSlugs: ['html-formatter', 'url-encoder-decoder', 'markdown-live-preview', 'base64-encoder-decoder'],
  },

  // 91-100: Design, Business & Productivity Tools (100% Functional)
  {
    id: 91,
    slug: 'color-hex-rgb-hsl-converter',
    name: 'Color Picker & HEX/RGB Converter',
    category: 'converters-units',
    description: 'Pick colors visually and convert seamlessly between HEX, RGB, and HSL with an instant lightness scale palette.',
    keywords: ['color picker', 'hex to rgb converter', 'hsl color converter'],
    icon: 'Palette',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/ColorPickerConverterTool')),
    howToSteps: [
      'Use the native color swatch picker or enter a value in HEX, RGB, or HSL.',
      'All three color spaces update synchronously as you adjust any channel.',
      'Click any lightness scale swatch to inspect shades or copy any CSS color string.',
    ],
    example: {
      title: 'Translating a brand HEX color into HSL variables',
      inputSummary: '#2563EB',
      outputSummary: 'rgb(37, 99, 235) · hsl(221, 83%, 53%)',
    },
    limitations: [
      'Operates in the standard sRGB gamut (8-bit per channel) used across web CSS.',
    ],
    faqs: [
      {
        question: 'Can I paste 3-digit shorthand HEX values like #09f?',
        answer: 'Yes. Valid 3-digit and 6-digit HEX codes are automatically expanded and synced to RGB and HSL.',
      },
    ],
    relatedSlugs: ['color-contrast-checker', 'css-gradient-generator', 'css-box-shadow-generator', 'unit-converter'],
  },
  {
    id: 92,
    slug: 'color-contrast-checker',
    name: 'Color Contrast Checker',
    category: 'converters-units',
    description: 'Verify foreground and background color combinations against WCAG 2.1 AA and AAA accessibility contrast ratios.',
    keywords: ['color contrast checker', 'wcag contrast calculator', 'aa aaa accessibility'],
    icon: 'ShieldCheck',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/ColorContrastCheckerTool')),
    howToSteps: [
      'Select or type foreground text and background HEX colors.',
      'Use Swap to reverse foreground and background colors quickly.',
      'Check live WCAG AA (4.5:1 / 3.0:1) and AAA (7.0:1 / 4.5:1) pass/fail badges and copy the report.',
    ],
    example: {
      title: 'Checking Slate-900 text on a Slate-50 card background',
      inputSummary: 'Foreground #0F172A · Background #F8FAFC',
      outputSummary: '17.13:1 Contrast Ratio — Passes WCAG AA & AAA for Normal and Large text',
    },
    limitations: [
      'Evaluates solid opaque sRGB HEX pairs; semi-transparent overlays depend on composited backdrop colors.',
    ],
    faqs: [
      {
        question: 'What contrast ratio is required for WCAG 2.1 AA compliance?',
        answer: 'Body text requires at least 4.5:1, while large text (18pt regular or 14pt bold) and UI boundaries require at least 3.0:1.',
      },
    ],
    relatedSlugs: ['color-hex-rgb-hsl-converter', 'css-gradient-generator', 'css-formatter', 'css-box-shadow-generator'],
  },
  {
    id: 93,
    slug: 'css-gradient-generator',
    name: 'CSS Gradient Generator',
    category: 'developer-code-tools',
    description: 'Design custom linear and radial CSS gradients with angle sliders and multi-stop color controls ready to copy.',
    keywords: ['css gradient generator', 'linear gradient maker', 'radial gradient css'],
    icon: 'Layers',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/CssGradientGeneratorTool')),
    howToSteps: [
      'Toggle between Linear and Radial gradient modes.',
      'Adjust the angle slider and add, remove, or reposition up to 6 color stops.',
      'Preview the live banner gradient and copy the generated background CSS rule.',
    ],
    example: {
      title: 'Building a 135deg multi-stop SaaS hero gradient',
      inputSummary: '135deg · #2563eb 0% · #7c3aed 50% · #ec4899 100%',
      outputSummary: 'background: linear-gradient(135deg, #2563eb 0%, #7c3aed 50%, #ec4899 100%);',
    },
    limitations: [
      'Generates standard CSS Color 3 linear/radial syntax; conic gradients are not included.',
    ],
    faqs: [
      {
        question: 'Do the generated CSS gradients require vendor prefixes?',
        answer: 'No. Standard linear-gradient() and radial-gradient() syntax has full support across all modern browsers.',
      },
    ],
    relatedSlugs: ['css-box-shadow-generator', 'color-hex-rgb-hsl-converter', 'color-contrast-checker', 'css-formatter'],
  },
  {
    id: 94,
    slug: 'css-box-shadow-generator',
    name: 'CSS Box Shadow Generator',
    category: 'developer-code-tools',
    description: 'Visually tune CSS box-shadow offsets, blur, spread, color, opacity, and inset mode with instant CSS copy.',
    keywords: ['css box shadow generator', 'shadow builder css', 'ui elevation css'],
    icon: 'Layers',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/CssBoxShadowGeneratorTool')),
    howToSteps: [
      'Drag the X offset, Y offset, blur radius, spread radius, and opacity sliders.',
      'Pick a shadow color and toggle Inset Shadow if designing recessed inputs.',
      'Copy the generated box-shadow CSS rule directly into your stylesheet.',
    ],
    example: {
      title: 'Crafting a soft elevated SaaS card shadow',
      inputSummary: 'X: 0px · Y: 14px · Blur: 32px · Spread: -6px · Opacity: 0.2',
      outputSummary: 'box-shadow: 0px 14px 32px -6px rgba(15, 23, 42, 0.2);',
    },
    limitations: [
      'Generates a single-layer box-shadow rule; stack comma-separated shadows manually in CSS for multi-tier elevation.',
    ],
    faqs: [
      {
        question: 'What does a negative spread radius do?',
        answer: 'Negative spread pulls the shadow inward slightly, creating a natural floating shadow directly beneath the bottom edge of a card.',
      },
    ],
    relatedSlugs: ['css-gradient-generator', 'css-formatter', 'css-minifier', 'color-hex-rgb-hsl-converter'],
  },
  {
    id: 95,
    slug: 'invoice-generator',
    name: 'Invoice Generator',
    category: 'calculators-finance',
    description: 'Create itemized business invoices with tax, discount, and payment notes and export directly as a clean PDF via jsPDF.',
    keywords: ['free invoice generator', 'pdf invoice maker', 'client billing generator'],
    icon: 'FileText',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/InvoiceGeneratorTool')),
    howToSteps: [
      'Fill in invoice number, currency, dates, and business/client details.',
      'Add itemized rows with quantity and unit rate; set tax % and optional discount %.',
      'Download a clean A4 invoice PDF or print directly from your browser.',
    ],
    example: {
      title: 'Billing a client for consulting & schema implementation',
      inputSummary: '2 line items · 8.5% tax · Invoice INV-2026-042',
      outputSummary: 'Downloadable itemized A4 PDF invoice ($1,312.85 total due)',
    },
    limitations: [
      'Invoice records stay strictly in browser session memory and are not saved to a cloud accounting ledger.',
    ],
    faqs: [
      {
        question: 'Are invoice numbers or client emails stored on ToolDeck servers?',
        answer: 'No. PDF rendering runs 100% locally via jsPDF inside your browser.',
      },
    ],
    relatedSlugs: ['receipt-generator', 'discount-calculator', 'percentage-calculator', 'date-difference-calculator'],
  },
  {
    id: 96,
    slug: 'receipt-generator',
    name: 'Receipt Generator',
    category: 'calculators-finance',
    description: 'Generate clean itemized payment receipts with live thermal-style preview and instant jsPDF receipt export.',
    keywords: ['receipt generator', 'pdf receipt maker', 'payment receipt builder'],
    icon: 'Calculator',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/ReceiptGeneratorTool')),
    howToSteps: [
      'Enter merchant name, customer name, receipt number, date, and payment method.',
      'Add purchased items, quantities, prices, and local tax rate.',
      'Inspect the live receipt preview and click Download Receipt PDF or Print.',
    ],
    example: {
      title: 'Issuing a retail purchase receipt for a customer',
      inputSummary: '2 items · 9.25% tax · Visa •••• 4242',
      outputSummary: 'Compact thermal-formatted PDF receipt ($50.26 total paid)',
    },
    limitations: [
      'Designed as an informational payment receipt template; confirm local tax ID disclosure rules for official POS compliance.',
    ],
    faqs: [
      {
        question: 'Can I print receipts directly to a thermal or desktop printer?',
        answer: 'Yes. Use Download Receipt PDF for archival/email or Print Receipt to trigger your system print dialog.',
      },
    ],
    relatedSlugs: ['invoice-generator', 'discount-calculator', 'percentage-calculator', 'barcode-generator'],
  },
  {
    id: 97,
    slug: 'business-name-generator',
    name: 'Business Name Generator',
    category: 'seo-marketing-tools',
    description: 'Brainstorm brandable startup and business name ideas with naming styles and domain-handle previews.',
    keywords: ['business name generator', 'startup name ideas', 'brand domain brainstorm'],
    icon: 'Sparkles',
    isReady: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/BusinessNameGeneratorTool')),
    howToSteps: [
      'Enter your core keyword and industry or niche.',
      'Choose a naming style (Modern Tech, Two-Word Compound, Classic, or Playful) and preview TLD (.com, .io, .app, .co).',
      'Click Shuffle Combinations to cycle fresh pairings and click any card to copy.',
    ],
    example: {
      title: 'Brainstorming names for a cloud analytics startup',
      inputSummary: 'Keyword: Cloud · Industry: Analytics · Style: Modern Tech',
      outputSummary: '18 brand names with formatted .com domain slug previews',
    },
    limitations: [
      'Domain extensions are formatting previews only; verify live registrar and trademark availability before registering.',
    ],
    faqs: [
      {
        question: 'Does this generator check live WHOIS domain availability?',
        answer: 'No. Because ToolDeck runs offline without external paid APIs, it previews clean domain formats locally so you can verify availability at your preferred registrar.',
      },
    ],
    relatedSlugs: ['text-to-slug', 'meta-title-generator', 'product-description-generator', 'ai-logo-prompt-builder'],
  },
  {
    id: 98,
    slug: 'barcode-generator',
    name: 'Barcode Generator',
    category: 'social-media-utilities',
    description: 'Generate crisp Code 128B, EAN-13, and UPC-A barcodes locally on HTML5 Canvas with PNG and vector SVG downloads.',
    keywords: ['barcode generator', 'code 128 generator', 'ean13 barcode', 'upca svg'],
    icon: 'QrCode',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/BarcodeGeneratorTool')),
    howToSteps: [
      'Select Code 128B (alphanumeric), EAN-13, or UPC-A.',
      'Type your SKU or numeric product code (check digits are calculated automatically if omitted).',
      'Adjust bar module width and height, then download crisp PNG or scalable SVG.',
    ],
    example: {
      title: 'Generating a scannable Code 128 inventory label',
      inputSummary: 'Format: Code 128B · Data: TOOLDECK-2026',
      outputSummary: 'High-contrast barcode canvas + vector SVG with human-readable label',
    },
    limitations: [
      'EAN-13 requires 12–13 digits and UPC-A requires 11–12 digits; use Code 128B for letters, hyphens, and general SKUs.',
    ],
    faqs: [
      {
        question: 'Are generated barcodes scannable by physical laser and phone scanners?',
        answer: 'Yes. Bar patterns follow official Code 128B, EAN-13, and UPC-A encoding specifications with quiet zones and check-digit verification.',
      },
    ],
    relatedSlugs: ['qr-code-generator', 'receipt-generator', 'invoice-generator', 'csv-to-json-converter'],
  },
  {
    id: 99,
    slug: 'csv-to-json-converter',
    name: 'CSV to JSON Converter',
    category: 'productivity-data-tools',
    description: 'Parse CSV or TSV spreadsheets into clean, typed JSON arrays directly in your browser using PapaParse.',
    keywords: ['csv to json converter', 'parse csv browser', 'papaparse csv'],
    icon: 'Table2',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/CsvToJsonConverterTool')),
    howToSteps: [
      'Drop a .CSV or .TSV file or paste raw CSV rows into the editor.',
      'Toggle header row mapping, numeric/boolean auto-typing, and minified JSON output.',
      'Copy the converted JSON array or download converted.json.',
    ],
    example: {
      title: 'Converting a customer export CSV into typed JSON records',
      inputSummary: '3 CSV rows with id, name, plan, monthly_usd, active columns',
      outputSummary: 'Typed JSON array preserving numbers and booleans cleanly',
    },
    limitations: [
      'In-browser parsing works smoothly up to 25 MB files depending on available device memory.',
    ],
    faqs: [
      {
        question: 'Does PapaParse handle commas inside quoted CSV cells?',
        answer: 'Yes. RFC 4180 quoted fields, embedded commas, and escaped quotes are parsed accurately.',
      },
    ],
    relatedSlugs: ['json-to-csv-exporter', 'json-formatter', 'remove-duplicate-lines', 'barcode-generator'],
  },
  {
    id: 100,
    slug: 'json-to-csv-exporter',
    name: 'JSON to CSV Converter',
    category: 'productivity-data-tools',
    description: 'Flatten nested JSON object arrays into clean, spreadsheet-ready CSV or TSV downloads locally via PapaParse.',
    keywords: ['json to csv converter', 'flatten json to csv', 'export json spreadsheet'],
    icon: 'FileSpreadsheet',
    isReady: true,
    popular: true,
    recentlyAdded: true,
    component: lazy(() => import('@/src/tools/design-business/JsonToCsvConverterTool')),
    howToSteps: [
      'Upload a .JSON file or paste an array of JSON objects.',
      'Keep Flatten Nested Objects enabled to turn nested keys (like customer.name) into columns.',
      'Pick Comma, Semicolon, or Tab delimiter, then copy or download the CSV/TSV file.',
    ],
    example: {
      title: 'Flattening nested API JSON payloads for Excel',
      inputSummary: 'Array of customer records with nested customer.name and customer.country fields',
      outputSummary: 'Clean 5-column CSV ready to open in Excel or Google Sheets',
    },
    limitations: [
      'Deeply nested arrays inside object properties are serialized as compact JSON strings within their CSV cell.',
    ],
    faqs: [
      {
        question: 'How are nested objects handled during conversion?',
        answer: 'When Flatten Nested Objects is checked, nested properties are recursively joined with dots (e.g., customer.country) so every nested value gets its own column.',
      },
    ],
    relatedSlugs: ['csv-to-json-converter', 'json-formatter', 'invoice-generator', 'study-plan-generator'],
  },
];

export const ALL_TOOLS: ToolDefinition[] = LIVE_TOOLS;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return ALL_TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return ALL_TOOLS.filter((t) => t.category === categorySlug);
}

export function getRelatedTools(tool: ToolDefinition, limit = 6): ToolDefinition[] {
  const bySlug = tool.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t && t.slug !== tool.slug));

  const sameCat = ALL_TOOLS.filter(
    (t) => t.category === tool.category && t.slug !== tool.slug && !bySlug.some((b) => b.slug === t.slug)
  );

  return [...bySlug, ...sameCat].slice(0, limit);
}

export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_TOOLS;
  return ALL_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q)) ||
      t.category.toLowerCase().includes(q)
  );
}
