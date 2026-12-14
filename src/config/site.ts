export const SITE_CONFIG = {
  /**
   * Centralized canonical domain URL used across <link rel="canonical">,
   * Open Graph metadata, JSON-LD schemas, robots.txt, and sitemap.xml.
   * Replace this single constant with your live production domain.
   */
  siteUrl: 'https://tooldeck.app',
  siteName: 'ToolDeck',
  tagline: '100-in-1 Free Online Tools & Browser Productivity Suite',
  supportEmail: 'support@tooldeck.app',
  privacyEmail: 'privacy@tooldeck.app',
  defaultOgType: 'website' as const,
} as const;

export const SITE_URL = SITE_CONFIG.siteUrl;
