import { useState, type ReactNode } from 'react';
import { ChevronDown, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ToolDefinition, ToolFAQ } from '@/src/types/tool';
import { getCategoryBySlug } from '@/src/data/categories';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { AdSlot } from '@/src/components/AdSlot';
import { ToolCard } from '@/src/components/ToolCard';
import { IconResolver } from '@/src/components/IconResolver';
import { resolveToolFaqs, resolveToolKeyFeatures } from '@/src/utils/seoHelpers';

interface ToolPageShellProps {
  tool: ToolDefinition;
  relatedTools: ToolDefinition[];
  faqs?: ToolFAQ[];
  children: ReactNode;
}

export function ToolPageShell({ tool, relatedTools, faqs, children }: ToolPageShellProps) {
  const category = getCategoryBySlug(tool.category);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const resolvedFaqs = faqs ?? resolveToolFaqs(tool, category?.name);
  const keyFeatures = resolveToolKeyFeatures(tool);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: category?.name || 'Tools', path: `/category/${tool.category}` },
    { name: tool.name, path: `/tools/${tool.slug}` },
  ];

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <Breadcrumbs items={breadcrumbs} />

      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <IconResolver name={tool.icon} className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{category?.name}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">Tool #{String(tool.id).padStart(2, '0')}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            100% Browser-Based Privacy
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          {tool.name}
        </h1>
        <p className="mt-2.5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl">
          {tool.description} Processed 100% locally in your web browser so files, code, and inputs never touch external servers.
        </p>
      </header>

      <AdSlot slot="leaderboard" className="mb-8" />

      {/* Interactive Tool Workspace */}
      <section
        aria-label={`${tool.name} interactive workspace`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7"
      >
        {children}
      </section>

      <AdSlot slot="in-content" className="my-10" />

      {/* Step-by-Step Guide & Practical Example Use Cases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-4">
            How to Use {tool.name}
          </h2>
          <ol className="space-y-3">
            {tool.howToSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <span className="font-mono tabular-nums text-xs font-semibold text-blue-600 dark:text-blue-400 pt-0.5 shrink-0">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-4">
            Example Use Cases
          </h2>
          <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">
            {tool.example.title}
          </h3>
          <dl className="space-y-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Input</dt>
              <dd className="text-slate-800 dark:text-slate-200 font-mono text-xs sm:text-sm">
                {tool.example.inputSummary}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Output</dt>
              <dd className="text-slate-800 dark:text-slate-200 font-mono text-xs sm:text-sm">
                {tool.example.outputSummary}
              </dd>
            </div>
          </dl>
          {tool.example.note && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {tool.example.note}
            </p>
          )}
        </section>
      </div>

      {/* Key Features & Honest Browser Limitations */}
      <section className="mb-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Key Features &amp; Honest Browser Limitations
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Key Features
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {keyFeatures.map((feat, idx) => (
                <li key={idx}>{feat}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Honest Browser Limitations
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {tool.limitations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mb-4">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          {resolvedFaqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full min-h-[48px] items-center justify-between gap-4 px-5 py-3.5 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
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

      {/* Related Tools Internal Linking */}
      {relatedTools.length > 0 && (
        <section aria-label="Related tools">
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            Related Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
