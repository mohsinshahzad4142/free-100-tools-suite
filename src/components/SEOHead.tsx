import { useEffect } from 'react';
import { SITE_CONFIG } from '@/src/config/site';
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
  websiteSchema?: boolean;
  organizationSchema?: boolean;
  collectionSchema?: {
    name: string;
    description: string;
    itemUrls?: string[];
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

function toCanonicalUrl(path?: string): string {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const raw = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const normalized = raw === '/' ? '/' : `/${raw.replace(/^\/+|\/+$/g, '')}`;
  return `${base}${normalized}`;
}

export function SEOHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  breadcrumbs,
  faqs,
  webAppSchema,
  websiteSchema = false,
  organizationSchema = false,
  collectionSchema,
  noindex = false,
}: SEOHeadProps) {
  useEffect(() => {
    const base = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
    const fullUrl = toCanonicalUrl(canonicalPath);

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'
    );

    if (!noindex) {
      upsertLink('canonical', fullUrl);
    }

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', fullUrl);
    upsertMeta('property', 'og:site_name', SITE_CONFIG.siteName);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    const schemas: Record<string, unknown>[] = [];

    if (websiteSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_CONFIG.siteName,
        url: `${base}/`,
        description,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${base}/tools?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      });
    }

    if (organizationSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_CONFIG.siteName,
        url: `${base}/`,
        email: SITE_CONFIG.supportEmail,
        description:
          'Privacy-first 100-in-1 browser productivity suite running client-side tools with zero server file uploads.',
      });
    }

    if (collectionSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: collectionSchema.name,
        description: collectionSchema.description,
        url: fullUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_CONFIG.siteName,
          url: `${base}/`,
        },
        ...(collectionSchema.itemUrls && collectionSchema.itemUrls.length > 0
          ? {
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: collectionSchema.itemUrls.length,
                itemListElement: collectionSchema.itemUrls.map((url, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  url: `${base}${url.startsWith('/') ? url : `/${url}`}`,
                })),
              },
            }
          : {}),
      });
    }

    if (webAppSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: webAppSchema.name,
        url: fullUrl,
        applicationCategory: webAppSchema.applicationCategory || 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and modern HTML5 browser APIs',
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
          item: toCanonicalUrl(item.path),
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
  }, [
    title,
    description,
    canonicalPath,
    ogType,
    breadcrumbs,
    faqs,
    webAppSchema,
    websiteSchema,
    organizationSchema,
    collectionSchema,
    noindex,
  ]);

  return null;
}
