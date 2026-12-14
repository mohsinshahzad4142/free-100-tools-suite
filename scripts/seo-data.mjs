import fs from 'node:fs';
import path from 'node:path';

export function loadSiteData(rootDir) {
  const siteTs = fs.readFileSync(path.join(rootDir, 'src/config/site.ts'), 'utf8');
  const siteUrlMatch = siteTs.match(/siteUrl:\s*['"]([^'"]+)['"]/);
  const siteNameMatch = siteTs.match(/siteName:\s*['"]([^'"]+)['"]/);
  const supportEmailMatch = siteTs.match(/supportEmail:\s*['"]([^'"]+)['"]/);

  const siteUrl = (siteUrlMatch?.[1] || 'https://tooldeck.app').replace(/\/+$/, '');
  const siteName = siteNameMatch?.[1] || 'ToolDeck';
  const supportEmail = supportEmailMatch?.[1] || 'support@tooldeck.app';

  const catsTs = fs.readFileSync(path.join(rootDir, 'src/data/categories.ts'), 'utf8');
  const cleanedCats = catsTs
    .replace(/^import .*$/gm, '')
    .replace(/:\s*CategoryInfo\[\]/g, '')
    .replace(/export function getCategoryBySlug[\s\S]*$/m, '')
    .replace('export const CATEGORIES =', 'return');
  const categories = new Function(cleanedCats)();

  const regTs = fs.readFileSync(path.join(rootDir, 'src/data/toolsRegistry.ts'), 'utf8');
  const cleanedTools = regTs
    .replace(/^import .*$/gm, '')
    .replace(/:\s*ToolDefinition\[\]/g, '')
    .replace(/lazy\(\(\) => import\([^\)]+\)\)/g, 'null')
    .replace(/export const ALL_TOOLS[\s\S]*$/m, '')
    .replace('const LIVE_TOOLS =', 'return');
  const tools = new Function(cleanedTools)();

  return { siteUrl, siteName, supportEmail, categories, tools };
}

export function buildToolSeoTitle(toolName, siteName = 'ToolDeck') {
  const candidates = [
    `${toolName} – Free Online Tool | ${siteName}`,
    `${toolName} – Free Tool | ${siteName}`,
    `${toolName} | ${siteName}`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= 60) return candidate;
  }
  const maxNameLen = 60 - ` | ${siteName}`.length - 1;
  return `${toolName.slice(0, maxNameLen).trimEnd()}… | ${siteName}`;
}

export function buildCategorySeoTitle(categoryName, siteName = 'ToolDeck') {
  const full = `${categoryName} – Free Online Tools | ${siteName}`;
  if (full.length <= 60) return full;
  const shorter = `${categoryName} – Free Tools | ${siteName}`;
  if (shorter.length <= 60) return shorter;
  return `${categoryName} | ${siteName}`.slice(0, 60);
}

function truncateAtWord(text, maxLen) {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 100 ? slice.slice(0, lastSpace) : slice;
  return trimmed.replace(/[,.;:\s]+$/, '');
}

export function normalizeMetaDescription(raw) {
  let clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean.endsWith('.')) clean += '.';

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
    candidate = `${truncateAtWord(`${candidate}${pad}`, 154)}.`;
  }

  if (candidate.length > 155) {
    candidate = `${truncateAtWord(candidate, 152)}...`;
  }

  return candidate;
}

export function resolveToolFaqs(tool, categoryName) {
  const existing = [...(tool.faqs || [])];
  const seen = new Set(existing.map((f) => f.question.toLowerCase()));
  const additions = [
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
    if (!seen.has(faq.question.toLowerCase())) {
      existing.push(faq);
      seen.add(faq.question.toLowerCase());
    }
  }
  return existing.slice(0, 4);
}
