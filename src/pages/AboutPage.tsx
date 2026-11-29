import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, Layers, ArrowRight } from 'lucide-react';
import { SEOHead } from '@/src/components/SEOHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      <SEOHead
        title="About Us – ToolDeck Privacy-First Browser Suite"
        description="Learn how ToolDeck delivers 100-in-1 free online tools directly in your browser using HTML5 Canvas and client-side WebAssembly with zero file uploads."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />

      <header className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          About ToolDeck
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          ToolDeck was created with one practical rule: everyday file conversions, image optimizations, and PDF tasks should not require uploading private documents to unknown servers.
        </p>
      </header>

      <div className="space-y-8 text-slate-700 dark:text-slate-300 text-base leading-relaxed">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              Zero Server Uploads
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Every image and PDF file is processed locally inside your browser tab memory. Nothing is stored or transmitted to external storage.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              Modern Web Standards
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Built on HTML5 Canvas, FileReader, Web Crypto, pdf-lib, and PDF.js so tools respond instantly without network round-trips.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1.5">
              Transparent Limitations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Every tool page clearly documents what client-side processing handles well—and where desktop or OCR workflows differ.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            Why 100-in-1 Modular Architecture?
          </h2>
          <p>
            Instead of scattering dozens of single-purpose utility websites across different bookmarks, ToolDeck brings 100 focused workflows into one fast, accessible interface. Each tool route is code-split and lazy-loaded, meaning visiting the Image Compressor never downloads PDF or spreadsheet libraries until you actually open them.
          </p>
          <p>
            All 100 utilities across our Image, PDF, Text &amp; Writing, Calculators &amp; Finance, Converters, Prompt Engineering, SEO &amp; Digital Marketing, Developer Code, and Design &amp; Business suites are 100% live and functional directly in your browser.
          </p>
        </section>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Browse All 100 Tools
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Get in Touch
          </Link>
        </div>
      </div>
    </article>
  );
}
