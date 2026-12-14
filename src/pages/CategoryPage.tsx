import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, getCategoryBySlug } from '@/src/data/categories';
import { getToolsByCategory } from '@/src/data/toolsRegistry';
import { SEOHead } from '@/src/components/SEOHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { ToolCard } from '@/src/components/ToolCard';
import { AdSlot } from '@/src/components/AdSlot';
import { IconResolver } from '@/src/components/IconResolver';
import NotFoundPage from '@/src/pages/NotFoundPage';
import { buildCategorySeoTitle, normalizeMetaDescription } from '@/src/utils/seoHelpers';

export default function CategoryPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;

  if (!category) {
    return <NotFoundPage />;
  }

  const tools = getToolsByCategory(category.slug);
  const otherCategories = CATEGORIES.filter((c) => c.slug !== category.slug);
  const seoTitle = buildCategorySeoTitle(category.name);
  const seoDescription = normalizeMetaDescription(category.description);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={`/category/${category.slug}`}
        collectionSchema={{
          name: category.name,
          description: seoDescription,
          itemUrls: tools.map((t) => `/tools/${t.slug}`),
        }}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'All Tools', path: '/tools' },
          { name: category.name, path: `/category/${category.slug}` },
        ]}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'All Tools', path: '/tools' },
          { name: category.name, path: `/category/${category.slug}` },
        ]}
      />

      <header className="mb-8">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <IconResolver name={category.iconName} className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span className="font-mono tabular-nums">{category.toolRange}</span>
          <span aria-hidden="true">·</span>
          <span>{tools.length} Tools</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          {category.name}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl">
          {category.seoIntro}
        </p>
      </header>

      <AdSlot slot="leaderboard" className="mb-8" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>

      <section aria-label="Other tool categories" className="pt-8 border-t border-slate-200 dark:border-slate-800">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-4">
          Explore Other Categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {otherCategories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              <span>{cat.name}</span>
              <span className="font-mono text-xs text-slate-400">{cat.toolRange}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
