import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { getCategoryBySlug } from '@/src/data/categories';

export default function UpcomingToolPlaceholder({ tool }: { tool: ToolDefinition }) {
  const category = getCategoryBySlug(tool.category);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-6 sm:p-8 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <Layers className="w-6 h-6" aria-hidden="true" />
      </div>

      <div className="space-y-2 max-w-xl mx-auto">
        <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Tool #{String(tool.id).padStart(2, '0')} · {category?.name} · Ready for Batch Update
        </p>
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          {tool.name} is Scheduled in the Next Rollout Batch
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The URL route, SEO schema, documentation, and internal links for <strong>{tool.name}</strong> are live and indexed. Tools 01–70 (Image, PDF, Text, Utility/Calculator, Prompt Engineering, and AI Writing/Study tools) are 100% operational right now while tools 71–100 roll out in our final batch.
        </p>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/category/image-tools"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          Try Live Image Tools
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/category/productivity-data-tools"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Try Prompt &amp; Study Tools
        </Link>
        <Link
          to="/category/text-writing-tools"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Try Live Text Tools
        </Link>
      </div>
    </div>
  );
}
