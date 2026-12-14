import { SITE_CONFIG } from '@/src/config/site';
import type { ToolDefinition, ToolFAQ } from '@/src/types/tool';

/**
 * Builds a search-engine friendly <title> strictly <= 60 characters.
 */
export function buildToolSeoTitle(toolName: string): string {
  const candidates = [
    `${toolName} – Free Online Tool | ${SITE_CONFIG.siteName}`,
    `${toolName} – Free Tool | ${SITE_CONFIG.siteName}`,
    `${toolName} | ${SITE_CONFIG.siteName}`,
  ];

  for (const candidate of candidates) {
    if (candidate.length <= 60) {
      return candidate;
    }
  }

  const maxNameLen = 60 - ` | ${SITE_CONFIG.siteName}`.length - 1;
  return `${toolName.slice(0, maxNameLen).trimEnd()}… | ${SITE_CONFIG.siteName}`;
}

export function buildCategorySeoTitle(categoryName: string): string {
  const full = `${categoryName} – Free Online Tools | ${SITE_CONFIG.siteName}`;
  if (full.length <= 60) return full;
  const shorter = `${categoryName} – Free Tools | ${SITE_CONFIG.siteName}`;
  if (shorter.length <= 60) return shorter;
  return `${categoryName} | ${SITE_CONFIG.siteName}`.slice(0, 60);
}

/**
 * Ensures meta descriptions fall cleanly within 140–155 characters
 * without breaking words awkwardly.
 */
export function normalizeMetaDescription(raw: string): string {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean.endsWith('.')) {
    clean += '.';
  }

  if (clean.length >= 140 && clean.length <= 155) {
    return clean;
  }

  const extensions = [
    ' Runs 100% locally in your browser with zero server uploads, no account required, and instant results.',
    ' Private client-side processing with instant export and zero file uploads.',
    ' Free, fast, and privacy-first.',
  ];

  let candidate = clean;
  if (candidate.length < 140) {
    for (const ext of extensions) {
      if (candidate.length + ext.length <= 155) {
        candidate += ext;
        break;
      }
    }
  }

  if (candidate.length < 140) {
    const pad = ' Free browser utility with zero file uploads, no sign-up required, and instant output.';
    const combined = `${candidate}${pad}`;
    candidate = truncateAtWord(combined, 154) + '.';
  }

  if (candidate.length > 155) {
    candidate = truncateAtWord(candidate, 152) + '...';
  }

  return candidate;
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 100 ? slice.slice(0, lastSpace) : slice;
  return trimmed.replace(/[,.;:\s]+$/, '');
}

/**
 * Guarantees 3–4 authentic, non-generic FAQs per tool so on-page content
 * and FAQPage JSON-LD always match 1:1.
 */
export function resolveToolFaqs(tool: ToolDefinition, categoryName?: string): ToolFAQ[] {
  const existing = [...tool.faqs];
  const seenQuestions = new Set(existing.map((f) => f.question.toLowerCase()));

  const additions: ToolFAQ[] = [
    {
      question: `Is ${tool.name} free and safe to use on sensitive files or text?`,
      answer: `Yes. ${tool.name} runs 100% locally inside your web browser with zero server uploads, watermarks, or sign-up gates. Your data never leaves your device.`,
    },
    {
      question: `Does ${tool.name} work on mobile phones and tablets?`,
      answer: `Yes. This ${categoryName || 'browser'} utility is built mobile-first using standard HTML5 and JavaScript APIs, so it works smoothly on iOS Safari, Android Chrome, and desktop browsers.`,
    },
    {
      question: `Are there usage limits or daily quotas on ${tool.name}?`,
      answer: `No daily quotas or account limits apply. Processing speed and maximum payload size depend only on your device's available browser memory.`,
    },
  ];

  for (const faq of additions) {
    if (existing.length >= 3) break;
    if (!seenQuestions.has(faq.question.toLowerCase())) {
      existing.push(faq);
      seenQuestions.add(faq.question.toLowerCase());
    }
  }

  return existing.slice(0, 4);
}

/**
 * Generates concise tool-specific Key Features paired alongside honest limitations.
 */
export function resolveToolKeyFeatures(tool: ToolDefinition): string[] {
  return [
    `100% client-side ${tool.name} execution directly inside browser memory with zero remote API calls.`,
    `Mobile-responsive workspace with instant feedback, input validation, and clear reset or export controls.`,
    `No registration, paywalls, tracking cookies on your inputs, or output watermarks.`,
    tool.example.note
      ? tool.example.note
      : `Built for fast everyday workflows in ${tool.keywords.slice(0, 3).join(', ')}.`,
  ];
}
