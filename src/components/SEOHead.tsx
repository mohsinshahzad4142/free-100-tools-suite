import { useEffect } from 'react';
import type { ToolFAQ } from '@/src/types/tool';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  breadcrumbs?: BreadcrumbItem[];
  faqs?: ToolFAQ[];
  webAppSchema?: {
    name: string;
    description: string;
    applicationCategory?: string;
  };
  noindex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SEOHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  breadcrumbs,
  faqs,
  webAppSchema,
  noindex = false,
}: SEOHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const pathname = canonicalPath ?? window.location.pathname;
    const fullUrl = `${origin}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');

    upsertLink('canonical', fullUrl);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:site_name', 'ToolDeck');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    const schemas: Record<string, unknown>[] = [];

    if (webAppSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: webAppSchema.name,
        url: fullUrl,
        applicationCategory: webAppSchema.applicationCategory || 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires HTML5 Canvas and JavaScript',
        description: webAppSchema.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: `${origin}${item.path}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const existingScripts = document.querySelectorAll('script[data-tooldeck-jsonld="true"]');
    existingScripts.forEach((s) => s.remove());

    schemas.forEach((schemaObj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-tooldeck-jsonld', 'true');
      script.textContent = JSON.stringify(schemaObj);
      document.head.appendChild(script);
    });

    return () => {
      const cleanupScripts = document.querySelectorAll('script[data-tooldeck-jsonld="true"]');
      cleanupScripts.forEach((s) => s.remove());
    };
  }, [title, description, canonicalPath, ogType, breadcrumbs, faqs, webAppSchema, noindex]);

  return null;
}
