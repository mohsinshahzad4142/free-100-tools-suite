import { Link } from 'react-router-dom';
import { SEOHead } from '@/src/components/SEOHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { SITE_CONFIG } from '@/src/config/site';

interface LegalLayoutProps {
  title: string;
  seoTitle: string;
  description: string;
  path: string;
  updatedAt: string;
  children: React.ReactNode;
}

function LegalLayout({ title, seoTitle, description, path, updatedAt, children }: LegalLayoutProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      <SEOHead
        title={seoTitle}
        description={description}
        canonicalPath={path}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: title, path },
        ]}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: title, path },
        ]}
      />

      <header className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h1>
        <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          Last Updated: {updatedAt}
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </article>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      seoTitle="Privacy Policy – Zero-Upload Browser Tools | ToolDeck"
      description="Read ToolDeck's privacy policy covering 100% local browser processing, zero file uploads, localStorage preferences, and Google AdSense disclosures."
      path="/privacy-policy"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Client-Side File Processing Guarantee
        </h2>
        <p>
          {SITE_CONFIG.siteName} operates strictly inside your web browser. When you open any of our 100 tools—whether compressing images, merging PDFs, formatting code, checking WCAG color contrast, generating barcodes, or converting CSV/JSON datasets—your files and pasted text are processed locally via HTML5 Canvas, FileReader, Web Crypto, and browser JavaScript APIs. Your files and inputs are never uploaded to, transmitted to, or stored on {SITE_CONFIG.siteName} servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Browser Storage (localStorage)
        </h2>
        <p>
          {SITE_CONFIG.siteName} uses browser <code className="font-mono text-xs">localStorage</code> strictly for local user convenience: remembering your Light or Dark theme (<code className="font-mono text-xs">tooldeck_theme</code>) and saving custom entries inside tools explicitly designed for local persistence, such as the Prompt Library Manager. This data stays exclusively on your device and can be cleared at any time through your browser settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Analytics &amp; Advertising (Google AdSense &amp; DoubleClick Cookie)
        </h2>
        <p>
          To keep all 100 utilities completely free without paywalls or registration, {SITE_CONFIG.siteName} may display privacy-compliant advertising via Google AdSense and third-party ad networks, alongside aggregated traffic measurement (such as standard server access logs or privacy-friendly analytics that never inspect file contents).
        </p>
        <p>
          Third-party vendors, including Google, use cookies—including the Google DoubleClick DART cookie—to serve advertisements based on a user&apos;s prior visits to this website or other websites on the internet. Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit history. You may opt out of personalized advertising at any time by visiting{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline"
          >
            Google Ads Settings
          </a>{' '}
          or learn more via{' '}
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline"
          >
            Google Advertising Policies
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          4. Your Privacy Rights &amp; Contact
        </h2>
        <p>
          Because {SITE_CONFIG.siteName} does not collect user accounts or host uploaded files, we hold no personal file archives to sell or share. For privacy questions under GDPR, CCPA, or general inquiries, contact{' '}
          <a href={`mailto:${SITE_CONFIG.privacyEmail}`} className="text-blue-600 dark:text-blue-400 underline">
            {SITE_CONFIG.privacyEmail}
          </a>{' '}
          or visit our{' '}
          <Link to="/contact" className="text-blue-600 dark:text-blue-400 underline">
            Contact Us
          </Link>{' '}
          page.
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      seoTitle="Terms of Service – Free Online Browser Tools | ToolDeck"
      description="Review the Terms of Service governing free personal, educational, and commercial use of all 100 privacy-first browser-based utilities on ToolDeck."
      path="/terms-of-service"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using {SITE_CONFIG.siteName}, you agree to these Terms of Service and all applicable local laws. All 100 browser utilities are provided free of charge for personal, academic, and commercial productivity workflows.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Intellectual Property &amp; User Files
        </h2>
        <p>
          You retain 100% ownership and legal responsibility for all images, PDF documents, code snippets, invoices, and datasets you process inside your browser. {SITE_CONFIG.siteName} claims no license or rights over any output you create. Always keep backup copies of important original documents before modifying or converting them.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Acceptable Use &amp; Service Availability
        </h2>
        <p>
          You agree not to automate abusive scraping, attempt to disrupt site availability, or circumvent browser security controls. While we test every utility thoroughly, {SITE_CONFIG.siteName} is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of uninterrupted uptime or error-free output for mission-critical legal or compliance filings.
        </p>
      </section>
    </LegalLayout>
  );
}

export function DisclaimerPage() {
  return (
    <LegalLayout
      title="Disclaimer"
      seoTitle="Disclaimer – Technical & Processing Scope | ToolDeck"
      description="Understand technical accuracy, client-side browser memory limits, and informational scope across all 100 browser-based tools offered on ToolDeck."
      path="/disclaimer"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Client-Side Processing Accuracy
        </h2>
        <p>
          Every tool on {SITE_CONFIG.siteName} executes locally using client-side browser APIs. Output fidelity—such as PDF text extraction, Canvas image re-encoding, code minification, or barcode rendering—depends on your input structure, device memory, and browser engine capabilities. Always verify exported files before final publication or printing.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Not Certified Legal, Financial, Tax, or Security Advice
        </h2>
        <p>
          Calculators, invoice and receipt templates, WCAG contrast audits, SEO schema generators, and security utilities on {SITE_CONFIG.siteName} are provided strictly for productivity convenience and educational reference. They do not replace certified accounting, tax compliance, legal counsel, or formal penetration testing.
        </p>
      </section>
    </LegalLayout>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      seoTitle="Cookie Policy – Storage & AdSense Disclosures | ToolDeck"
      description="Learn how ToolDeck uses functional browser localStorage for theme preferences and explains third-party Google AdSense advertising cookies clearly."
      path="/cookie-policy"
      updatedAt="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Essential Browser Storage (No Account Cookies)
        </h2>
        <p>
          {SITE_CONFIG.siteName} does not require user accounts and sets no first-party tracking cookies. We use browser <code className="font-mono text-xs">localStorage</code> purely for functional preferences such as saving your Light or Dark theme (<code className="font-mono text-xs">tooldeck_theme</code>) and optional user-created prompt templates saved on your device.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Third-Party Advertising Cookies (Google AdSense)
        </h2>
        <p>
          When Google AdSense is active, Google and approved advertising partners may set cookies (including DoubleClick <code className="font-mono text-xs">IDE</code> and <code className="font-mono text-xs">NID</code> cookies) to deliver non-intrusive ads, limit ad frequency, prevent invalid traffic, and measure ad performance in compliance with applicable privacy laws.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Managing or Disabling Cookies
        </h2>
        <p>
          You can disable cookies, revoke consent, or clear site data at any time through your browser&apos;s Privacy &amp; Security settings or via{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline"
          >
            Google Ad Settings
          </a>
          . All 100 client-side tools continue to work normally even with third-party cookies blocked.
        </p>
      </section>
    </LegalLayout>
  );
}
