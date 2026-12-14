import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildCategorySeoTitle,
  buildToolSeoTitle,
  loadSiteData,
  normalizeMetaDescription,
  resolveToolFaqs,
} from './seo-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('[prerender-meta] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');
const { siteUrl, siteName, supportEmail, categories, tools } = loadSiteData(rootDir);

function escapeAttr(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

const HOME_FAQS = [
  {
    question: 'Are ToolDeck utilities completely free to use?',
    answer:
      'Yes. Every tool on ToolDeck is free with no paywalls, watermarks, or account registration required.',
  },
  {
    question: 'Do you upload my images or PDF documents to a server?',
    answer:
      'No. All active tools run 100% client-side inside your web browser using HTML5 Canvas, Web APIs, pdf-lib, and pdfjs-dist. Your files stay on your device.',
  },
  {
    question: 'Are all 100 tools active right now?',
    answer:
      'Yes. All 100 tools across Image, PDF, Text & Writing, Calculators & Finance, Converters, AI Prompt Engineering, SEO & Digital Marketing, Developer Code Tools, and Design & Business workflows are 100% live and free to use in your browser.',
  },
  {
    question: 'Can I use ToolDeck on mobile phones and tablets?',
    answer:
      'Yes. ToolDeck is built mobile-first with responsive controls and works across modern iOS Safari, Android Chrome, and desktop browsers.',
  },
];

function injectRouteMeta(baseHtml, routeSpec) {
  const { title, description, canonicalPath, ogType = 'website', schemas = [], noindex = false } = routeSpec;
  const fullUrl = canonicalPath === '/' ? `${siteUrl}/` : `${siteUrl}${canonicalPath}`;
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';

  // Strip existing SEO tags from template <head> before injecting route-specific metadata
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, '')
    .replace(/<meta\s+name=["']robots["'][^>]*>\s*/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>\s*/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>\s*/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');

  const headTags = [
    `<title>${escapeText(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    !noindex ? `<link rel="canonical" href="${escapeAttr(fullUrl)}" />` : '',
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:url" content="${escapeAttr(fullUrl)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(siteName)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    ...schemas.map(
      (s) => `<script type="application/ld+json" data-tooldeck-jsonld="true">${safeJsonLd(s)}</script>`
    ),
  ]
    .filter(Boolean)
    .join('\n    ');

  html = html.replace(/<head>/i, `<head>\n    ${headTags}`);
  return html;
}

const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));

const routes = [];

// 1. Homepage
const homeDesc =
  'Use 100 free browser-based image, PDF, text, SEO, developer, and finance tools locally. Zero server file uploads, no sign-up, and instant output.';
routes.push({
  outPath: path.join(distDir, 'index.html'),
  canonicalPath: '/',
  title: `${siteName} – 100-in-1 Free Online Browser Tools`,
  description: homeDesc,
  schemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      url: `${siteUrl}/`,
      description: homeDesc,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/tools?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteName,
      url: `${siteUrl}/`,
      email: supportEmail,
      description:
        'Privacy-first 100-in-1 browser productivity suite running client-side tools with zero server file uploads.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
  ],
});

// 2. All Tools Directory
const allToolsDesc =
  'Browse all 100 browser-based tools across Image, PDF, Text, Developer, SEO, Finance, Converters, Security, and Data workflows with zero uploads.';
routes.push({
  outPath: path.join(distDir, 'tools', 'index.html'),
  canonicalPath: '/tools',
  title: `All 100 Free Online Tools Directory | ${siteName}`,
  description: allToolsDesc,
  schemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All 100 Free Online Tools Directory',
      description: allToolsDesc,
      url: `${siteUrl}/tools`,
      isPartOf: { '@type': 'WebSite', name: siteName, url: `${siteUrl}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${siteUrl}/tools` },
      ],
    },
  ],
});

// 3. 10 Category Pages
for (const cat of categories) {
  const catTools = tools.filter((t) => t.category === cat.slug);
  const catTitle = buildCategorySeoTitle(cat.name, siteName);
  const catDesc = normalizeMetaDescription(cat.description);
  const catPath = `/category/${cat.slug}`;
  routes.push({
    outPath: path.join(distDir, 'category', cat.slug, 'index.html'),
    canonicalPath: catPath,
    title: catTitle,
    description: catDesc,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: cat.name,
        description: catDesc,
        url: `${siteUrl}${catPath}`,
        isPartOf: { '@type': 'WebSite', name: siteName, url: `${siteUrl}/` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: catTools.length,
          itemListElement: catTools.map((t, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${siteUrl}/tools/${t.slug}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${siteUrl}/tools` },
          { '@type': 'ListItem', position: 3, name: cat.name, item: `${siteUrl}${catPath}` },
        ],
      },
    ],
  });
}

// 4. All 100 Individual Tool Pages
for (const tool of tools) {
  const cat = catMap[tool.category];
  const toolTitle = buildToolSeoTitle(tool.name, siteName);
  const toolDesc = normalizeMetaDescription(tool.description);
  const toolPath = `/tools/${tool.slug}`;
  const faqs = resolveToolFaqs(tool, cat?.name);

  routes.push({
    outPath: path.join(distDir, 'tools', tool.slug, 'index.html'),
    canonicalPath: toolPath,
    title: toolTitle,
    description: toolDesc,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: tool.name,
        url: `${siteUrl}${toolPath}`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and modern HTML5 browser APIs',
        description: toolDesc,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: cat?.name || 'Tools', item: `${siteUrl}/category/${tool.category}` },
          { '@type': 'ListItem', position: 3, name: tool.name, item: `${siteUrl}${toolPath}` },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  });
}

// 5. Legal & Info Pages
const infoPages = [
  {
    route: '/about',
    name: 'About Us',
    title: `About Us – Privacy-First Browser Suite | ${siteName}`,
    description:
      'Learn how ToolDeck delivers 100 free online tools directly inside your browser using HTML5 Canvas and client-side WebAssembly with zero uploads.',
  },
  {
    route: '/contact',
    name: 'Contact Us',
    title: `Contact Us – Support, Bugs & Feedback | ${siteName}`,
    description:
      'Contact ToolDeck support for bug reports, feature requests, accessibility feedback, advertising questions, or client-side browser privacy inquiries.',
  },
  {
    route: '/privacy-policy',
    name: 'Privacy Policy',
    title: `Privacy Policy – Zero-Upload Browser Tools | ${siteName}`,
    description:
      "Read ToolDeck's privacy policy covering 100% local browser processing, zero file uploads, localStorage preferences, and Google AdSense disclosures.",
  },
  {
    route: '/terms-of-service',
    name: 'Terms of Service',
    title: `Terms of Service – Free Online Browser Tools | ${siteName}`,
    description:
      'Review the Terms of Service governing free personal, educational, and commercial use of all 100 privacy-first browser-based utilities on ToolDeck.',
  },
  {
    route: '/terms',
    name: 'Terms of Service',
    canonicalOverride: '/terms-of-service',
    title: `Terms of Service – Free Online Browser Tools | ${siteName}`,
    description:
      'Review the Terms of Service governing free personal, educational, and commercial use of all 100 privacy-first browser-based utilities on ToolDeck.',
  },
  {
    route: '/disclaimer',
    name: 'Disclaimer',
    title: `Disclaimer – Technical & Processing Scope | ${siteName}`,
    description:
      'Understand technical accuracy, client-side browser memory limits, and informational scope across all 100 browser-based tools offered on ToolDeck.',
  },
  {
    route: '/cookie-policy',
    name: 'Cookie Policy',
    title: `Cookie Policy – Storage & AdSense Disclosures | ${siteName}`,
    description:
      'Learn how ToolDeck uses functional browser localStorage for theme preferences and explains third-party Google AdSense advertising cookies clearly.',
  },
];

for (const page of infoPages) {
  const canonicalPath = page.canonicalOverride || page.route;
  routes.push({
    outPath: path.join(distDir, page.route.replace(/^\/+/, ''), 'index.html'),
    canonicalPath,
    title: page.title,
    description: page.description,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: page.name, item: `${siteUrl}${canonicalPath}` },
        ],
      },
    ],
  });
}

let written = 0;
for (const r of routes) {
  if (r.title.length > 60) {
    throw new Error(`SEO title exceeds 60 chars (${r.title.length}): ${r.title}`);
  }
  if (r.description.length < 140 || r.description.length > 155) {
    throw new Error(`SEO description out of bounds (${r.description.length}) for ${r.canonicalPath}: ${r.description}`);
  }
  const html = injectRouteMeta(templateHtml, r);
  fs.mkdirSync(path.dirname(r.outPath), { recursive: true });
  fs.writeFileSync(r.outPath, html, 'utf8');
  written++;
}

console.log(`[prerender-meta] Wrote static SEO metadata into ${written} HTML route files under dist/.`);
