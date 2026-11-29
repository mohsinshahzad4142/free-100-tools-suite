import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Search, ShieldCheck, Zap, Globe } from 'lucide-react';
import { CATEGORIES } from '@/src/data/categories';
import { ALL_TOOLS, searchTools } from '@/src/data/toolsRegistry';
import { SEOHead } from '@/src/components/SEOHead';
import { AdPlaceholder } from '@/src/components/AdPlaceholder';
import { ToolCard } from '@/src/components/ToolCard';
import { IconResolver } from '@/src/components/IconResolver';
import type { ToolFAQ } from '@/src/types/tool';

const HOME_FAQS: ToolFAQ[] = [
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

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const liveTotal = useMemo(() => ALL_TOOLS.filter((t) => t.isReady).length, []);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query).slice(0, 8);
  }, [query]);

  const popularTools = useMemo(() => {
    const candidates = ALL_TOOLS.filter((t) => t.isReady && t.popular);
    const seenCategories = new Set<string>();
    const picked: typeof candidates = [];
    for (const tool of candidates) {
      if (!seenCategories.has(tool.category)) {
        seenCategories.add(tool.category);
        picked.push(tool);
      }
      if (picked.length === 8) return picked;
    }
    for (const tool of candidates) {
      if (!picked.some((p) => p.slug === tool.slug)) {
        picked.push(tool);
      }
      if (picked.length === 8) break;
    }
    return picked;
  }, []);

  const recentTools = useMemo(
    () =>
      ALL_TOOLS.filter((t) => t.isReady && (t.recentlyAdded || !t.popular))
        .sort((a, b) => b.id - a.id)
        .slice(0, 6),
    []
  );

  return (
    <div>
      <SEOHead
        title="ToolDeck – 100-in-1 Free Online Tools & Productivity Suite"
        description="Run 100-in-1 free online image, PDF, text, developer, and productivity tools directly in your browser. Fast, zero-upload, and privacy-first."
        canonicalPath="/"
        faqs={HOME_FAQS}
        webAppSchema={{
          name: 'ToolDeck',
          description:
            '100-in-1 browser-based productivity suite for images, PDFs, text, developer tools, and converters with zero server uploads.',
          applicationCategory: 'UtilitiesApplication',
        }}
      />

      {/* Hero Section */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-3">
              100% Client-Side Processing · Zero File Uploads · No Account Needed
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.1]">
              100-in-1 Free Online Tools Built for Browser Speed and Privacy
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              Compress images, convert PNG/JPG/WebP, merge or split PDFs, engineer structured AI prompts, analyze copy, format JSON, generate QR codes, and build study plans locally inside your browser.
            </p>
          </div>

          {/* Instant Real-Time Tool Search Bar */}
          <div className="mt-8 max-w-2xl relative">
            <label htmlFor="hero-tool-search" className="sr-only">
              Search 100 tools
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="hero-tool-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 100 tools (e.g. serp preview, regex, invoice, barcode, csv, pdf)..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-3.5 pl-12 pr-4 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
              />
            </div>

            {query.trim().length > 0 && (
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {searchResults.length > 0 ? (
                  searchResults.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <IconResolver
                          name={tool.icon}
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {tool.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          tool.isReady
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {tool.isReady ? 'Live' : 'Queued'}
                      </span>
                    </Link>
                  ))
                ) : (
                  <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    No tools matched &ldquo;{query}&rdquo;. Try browsing all 100 tools.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Browse All 100 Tools
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/category/image-tools"
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Image Tools (01–10)
            </Link>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <Link
              to="/category/pdf-tools"
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              PDF Tools (11–20)
            </Link>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <Link
              to="/category/text-writing-tools"
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Text Tools (21–30)
            </Link>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <Link
              to="/category/productivity-data-tools"
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Prompt &amp; Study Tools
            </Link>
          </div>
        </div>
      </section>

      {/* Architecture Proof Strip */}
      <section aria-label="Platform capabilities" className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Zero Server File Uploads</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sensitive PDFs, photos, and prompt libraries stay exclusively inside your browser memory.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{liveTotal}/100 Live Client-Side Tools</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Lazy-loaded per route across Image, PDF, Text, Prompt Engineering, SEO, Developer, and Business suites.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">100 Indexed Tool Workflows</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Organized into 10 focused categories spanning media, documents, dev, SEO, and data.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-14">
        <AdPlaceholder slot="leaderboard" />

        {/* Popular Tools */}
        <section aria-labelledby="popular-tools-heading">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 id="popular-tools-heading" className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Popular Live Tools
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                High-frequency image, PDF, writing, developer, security, and calculator utilities ready to run now.
              </p>
            </div>
            <Link
              to="/tools"
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all 100 →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>

        {/* 10 Category Cards */}
        <section aria-labelledby="categories-heading">
          <div className="mb-5">
            <h2 id="categories-heading" className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              10 specialized suites covering 100 client-side workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => {
              const catTools = ALL_TOOLS.filter((t) => t.category === cat.slug);
              const liveCount = catTools.filter((t) => t.isReady).length;
              return (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500/60 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
                      <IconResolver
                        name={cat.iconName}
                        className="w-4 h-4 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      <span className="font-mono tabular-nums">{cat.toolRange}</span>
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <p className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {liveCount} live tools
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recently Added Tools */}
        <section aria-labelledby="recent-tools-heading">
          <div className="mb-5">
            <h2 id="recent-tools-heading" className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Recently Added &amp; Specialized Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              SEO schema &amp; SERP previews, HTML/CSS/JS formatters &amp; minifiers, WCAG contrast, barcode, invoice, and CSV/JSON converters.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>

        <AdPlaceholder slot="in-content" />

        {/* FAQ Accordion */}
        <section aria-labelledby="home-faq-heading" className="max-w-3xl">
          <h2 id="home-faq-heading" className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
