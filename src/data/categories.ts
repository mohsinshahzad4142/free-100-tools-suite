import type { CategoryInfo } from '@/src/types/tool';

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Images',
    description: 'Compress, resize, crop, convert formats, and inspect image metadata using HTML5 Canvas.',
    seoIntro:
      'Process PNG, JPG, and WebP graphics directly inside your browser with zero server uploads. Adjust compression quality, lock aspect ratios, crop interactively, or extract Base64 strings and EXIF headers locally.',
    iconName: 'Image',
    toolRange: 'Tools 01–10',
  },
  {
    slug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDFs',
    description: 'Merge, split, compress, rotate, extract pages, inspect metadata, and convert PDFs offline.',
    seoIntro:
      'Manipulate PDF documents privately on your own device using client-side WebAssembly and Canvas rendering. Combine reports, extract page ranges, rotate scanned pages, and export page images without uploading confidential files.',
    iconName: 'FileText',
    toolRange: 'Tools 11–20',
  },
  {
    slug: 'text-writing-tools',
    name: 'Text & Writing Tools',
    shortName: 'Writing',
    description: 'Word counters, case converters, duplicate removers, reading timers, and AI writing prompt builders.',
    seoIntro:
      'Clean, format, compare, and analyze copy, essays, emails, and structured prose in seconds with local browser utilities.',
    iconName: 'Type',
    toolRange: 'Writing Suite',
  },
  {
    slug: 'developer-code-tools',
    name: 'Developer & Code Tools',
    shortName: 'Developer',
    description: 'HTML/CSS/JS formatters & minifiers, JSON beautifier, regex tester, Markdown preview, and CSS generators.',
    seoIntro:
      'Format, minify, encode, and debug HTML, CSS, JavaScript, JSON, Markdown, and regular expressions locally without sending proprietary code to external servers.',
    iconName: 'Code2',
    toolRange: 'Dev & Code',
  },
  {
    slug: 'seo-marketing-tools',
    name: 'SEO & Marketing Tools',
    shortName: 'SEO',
    description: 'SERP snippet previews, meta title/description, JSON-LD schema, XML sitemaps, robots.txt, and UTM builders.',
    seoIntro:
      'Audit Google search snippets, generate valid Schema.org JSON-LD markup, build XML sitemaps and robots.txt rules, and create campaign UTM URLs locally.',
    iconName: 'Search',
    toolRange: 'SEO Suite',
  },
  {
    slug: 'calculators-finance',
    name: 'Calculators & Finance',
    shortName: 'Finance',
    description: 'Invoice & receipt PDF generators, compound interest, discounts, percentages, age, and date math.',
    seoIntro:
      'Generate itemized PDF invoices and receipts, model compound interest, and calculate tax, discount, and date differences with instant clarity.',
    iconName: 'Calculator',
    toolRange: 'Finance & Math',
  },
  {
    slug: 'converters-units',
    name: 'Converters & Units',
    shortName: 'Converters',
    description: 'Unit converters, HEX/RGB/HSL color pickers, and WCAG 2.1 AA/AAA color contrast checkers.',
    seoIntro:
      'Convert length, weight, temperature, storage, and CSS color formats accurately while verifying accessible contrast ratios in one place.',
    iconName: 'ArrowLeftRight',
    toolRange: 'Units & Color',
  },
  {
    slug: 'security-privacy-tools',
    name: 'Security & Privacy Tools',
    shortName: 'Security',
    description: 'Cryptographic client-side password generator with customizable length, character sets, and strength scoring.',
    seoIntro:
      'Generate high-entropy credentials locally via the browser Web Crypto API with zero server transmission.',
    iconName: 'ShieldCheck',
    toolRange: 'Security',
  },
  {
    slug: 'social-media-utilities',
    name: 'Social & Creator Utilities',
    shortName: 'Creators',
    description: 'QR code and barcode generators, YouTube & social caption builders, and visual AI prompt makers.',
    seoIntro:
      'Generate scannable QR codes and Code 128/EAN-13/UPC-A barcodes, craft creator captions, and structure image or video prompts quickly.',
    iconName: 'Share2',
    toolRange: 'Creator Suite',
  },
  {
    slug: 'productivity-data-tools',
    name: 'Productivity & Data Tools',
    shortName: 'Data',
    description: 'CSV/JSON converters, prompt library manager, study plans, flashcard generators, and meeting templates.',
    seoIntro:
      'Transform CSV and JSON datasets via PapaParse, organize reusable prompt templates in localStorage, and build flashcards and study plans locally.',
    iconName: 'Table2',
    toolRange: 'Data & Study',
  },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
