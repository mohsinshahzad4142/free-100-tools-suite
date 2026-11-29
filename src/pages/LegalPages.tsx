import { SEOHead } from '@/src/components/SEOHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';

interface LegalLayoutProps {
  title: string;
  description: string;
  path: string;
  updatedAt: string;
  children: React.ReactNode;
}

function LegalLayout({ title, description, path, updatedAt, children }: LegalLayoutProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      <SEOHead
        title={`${title} – ToolDeck`}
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
      description="Read ToolDeck's privacy policy: 100% client-side file processing with zero file uploads, transparent localStorage usage, and AdSense disclosures."
      path="/privacy-policy"
      updatedAt="November 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Client-Side File Processing Guarantee
        </h2>
        <p>
          ToolDeck operates strictly in your web browser. When you select an image or PDF document for compression, resizing, cropping, merging, splitting, text extraction, or metadata inspection, the file bytes are read locally via HTML5 FileReader, Canvas, and WebAssembly APIs. Your files are never uploaded to, stored on, or inspected by ToolDeck servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Information Stored Locally (localStorage)
        </h2>
        <p>
          ToolDeck uses browser <code className="font-mono text-xs">localStorage</code> solely to remember user interface preferences, such as your chosen Light or Dark color theme (<code className="font-mono text-xs">tooldeck_theme</code>). You can clear this preference at any time through your browser settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Advertising &amp; Third-Party Services (Google AdSense)
        </h2>
        <p>
          ToolDeck is designed to support non-intrusive display advertising such as Google AdSense to keep all 100 tools free. When advertising partners are enabled on a deployment, those partners may use cookies or web beacons to serve relevant ads and measure aggregated ad performance in accordance with Google&apos;s Privacy &amp; Terms. Users in applicable jurisdictions can manage consent preferences or opt out of personalized advertising via Google Ad Settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          4. Contact Regarding Privacy
        </h2>
        <p>
          If you have questions about how ToolDeck handles browser privacy, please reach out via our Contact Us page.
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      description="Terms of Service governing the free use of ToolDeck's browser-based productivity and file utility tools."
      path="/terms-of-service"
      updatedAt="November 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using ToolDeck, you agree to use the tools responsibly and in compliance with applicable laws. All utilities are provided free of charge for personal, educational, and commercial workflows.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. User Responsibility &amp; Backups
        </h2>
        <p>
          Because ToolDeck processes files inside your browser tab, you retain full ownership and responsibility for the files you process. Always keep backups of critical original documents before modifying, compressing, or converting them.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. No Warranty
        </h2>
        <p>
          ToolDeck is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of uninterrupted availability or suitability for mission-critical legal or archival workflows.
        </p>
      </section>
    </LegalLayout>
  );
}

export function DisclaimerPage() {
  return (
    <LegalLayout
      title="Disclaimer"
      description="Technical accuracy, browser processing limitations, and general disclaimer for ToolDeck utilities."
      path="/disclaimer"
      updatedAt="November 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Client-Side Processing Accuracy
        </h2>
        <p>
          Every tool on ToolDeck executes using client-side browser APIs. Output fidelity—such as PDF-to-Word text extraction, PDF rasterization, or Canvas image compression—depends on input file structure and your browser&apos;s available memory and codec support.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Not Professional Legal, Financial, or Security Advice
        </h2>
        <p>
          Any calculators, metadata inspectors, or upcoming financial/SEO tools on ToolDeck are provided strictly for informational and productivity convenience and do not constitute certified financial, legal, or cybersecurity advice.
        </p>
      </section>
    </LegalLayout>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      description="Details on browser localStorage preferences and optional third-party advertising cookies on ToolDeck."
      path="/cookie-policy"
      updatedAt="November 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          1. Essential Browser Storage
        </h2>
        <p>
          ToolDeck does not set tracking cookies for user accounts or analytics. We store a single functional preference key (<code className="font-mono text-xs">tooldeck_theme</code>) in browser <code className="font-mono text-xs">localStorage</code> to remember Light or Dark mode across visits.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          2. Advertising Cookies
        </h2>
        <p>
          If Google AdSense or compatible display ad partners are activated on a live deployment, Google may store cookies such as <code className="font-mono text-xs">NID</code> or <code className="font-mono text-xs">IDE</code> to measure impressions, prevent fraud, and personalize ads where permitted by local law.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          3. Managing Cookies
        </h2>
        <p>
          You may disable or clear cookies and site storage at any time inside your browser&apos;s Privacy &amp; Security settings without breaking any client-side image or PDF tool.
        </p>
      </section>
    </LegalLayout>
  );
}
