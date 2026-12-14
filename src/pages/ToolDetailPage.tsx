import { Suspense, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { getCategoryBySlug } from '@/src/data/categories';
import { getRelatedTools, getToolBySlug } from '@/src/data/toolsRegistry';
import { SEOHead } from '@/src/components/SEOHead';
import { ToolPageShell } from '@/src/components/ToolPageShell';
import NotFoundPage from '@/src/pages/NotFoundPage';
import {
  buildToolSeoTitle,
  normalizeMetaDescription,
  resolveToolFaqs,
} from '@/src/utils/seoHelpers';

function ToolWorkspaceFallback() {
  return (
    <div className="space-y-4 py-8 animate-pulse" aria-busy="true" aria-label="Loading tool workspace">
      <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="h-10 w-44 rounded-lg bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

export default function ToolDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;

  const category = tool ? getCategoryBySlug(tool.category) : undefined;
  const relatedTools = useMemo(() => (tool ? getRelatedTools(tool, 6) : []), [tool]);
  const resolvedFaqs = useMemo(
    () => (tool ? resolveToolFaqs(tool, category?.name) : []),
    [tool, category?.name]
  );

  if (!tool) {
    return <NotFoundPage />;
  }

  const ToolComponent = tool.component;
  const seoTitle = buildToolSeoTitle(tool.name);
  const seoDescription = normalizeMetaDescription(tool.description);

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={`/tools/${tool.slug}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: category?.name || 'Tools', path: `/category/${tool.category}` },
          { name: tool.name, path: `/tools/${tool.slug}` },
        ]}
        faqs={resolvedFaqs}
        webAppSchema={{
          name: tool.name,
          description: seoDescription,
          applicationCategory: 'UtilitiesApplication',
        }}
      />

      <ToolPageShell tool={tool} relatedTools={relatedTools} faqs={resolvedFaqs}>
        <Suspense fallback={<ToolWorkspaceFallback />}>
          <ToolComponent tool={tool} />
        </Suspense>
      </ToolPageShell>
    </>
  );
}
