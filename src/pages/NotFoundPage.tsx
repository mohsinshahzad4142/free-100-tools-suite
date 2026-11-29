import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { SEOHead } from '@/src/components/SEOHead';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 text-center">
      <SEOHead
        title="Page Not Found (404) – ToolDeck"
        description="The requested tool or page could not be found. Browse all 100 free online tools on ToolDeck."
        noindex
      />

      <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">404</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
        The URL you visited does not match an existing tool or category. Browse our full 100-tool directory or return home.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          Browse All 100 Tools
        </Link>
      </div>
    </div>
  );
}
