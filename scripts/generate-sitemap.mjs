import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSiteData } from './seo-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

const { siteUrl, categories, tools } = loadSiteData(rootDir);
const lastmod = new Date().toISOString().slice(0, 10);

const legalRoutes = [
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
  '/disclaimer',
  '/cookie-policy',
];

const urls = [
  { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${siteUrl}/tools`, changefreq: 'weekly', priority: '0.9' },
  ...categories.map((cat) => ({
    loc: `${siteUrl}/category/${cat.slug}`,
    changefreq: 'weekly',
    priority: '0.9',
  })),
  ...tools.map((tool) => ({
    loc: `${siteUrl}/tools/${tool.slug}`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  ...legalRoutes.map((route) => ({
    loc: `${siteUrl}${route}`,
    changefreq: 'yearly',
    priority: '0.4',
  })),
];

const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url>\n` +
        `    <loc>${u.loc}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>${u.changefreq}</changefreq>\n` +
        `    <priority>${u.priority}</priority>\n` +
        `  </url>`
    )
    .join('\n') +
  `\n</urlset>\n`;

const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(
  `[generate-sitemap] Generated public/sitemap.xml (${urls.length} URLs: 1 home, 1 directory, ${categories.length} categories, ${tools.length} tools, ${legalRoutes.length} info/legal) and public/robots.txt.`
);
