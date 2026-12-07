import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { filterBlogPosts } from '../utils/portfolioLogic';

export function BlogPage() {
  const { blogPosts, navigate } = usePortfolio();
  const [category, setCategory] = useState('All');
  const [tag, setTag] = useState('All');
  const [search, setSearch] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(blogPosts.filter((p) => p.isPublished).map((p) => p.category)))],
    [blogPosts]
  );

  const tags = useMemo(
    () =>
      ['All', ...Array.from(new Set(blogPosts.filter((p) => p.isPublished).flatMap((p) => p.tags)))],
    [blogPosts]
  );

  const filtered = useMemo(
    () => filterBlogPosts(blogPosts, category, tag, search),
    [blogPosts, category, tag, search]
  );

  return (
    <main className="py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Technical Knowledge Hub
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Field notes on BGP troubleshooting, MikroTik RouterOS packet flow, GPON optical budgets, and NOC operations.
          </p>
        </div>

        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Article categories">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Filter by tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Tags' : `Tag: ${t}`}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search articles"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No published articles matched your search.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {post.coverImageUrl && (
                    <div className="aspect-[16/10] border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span>{post.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
                      {post.featured && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium">
                            Featured
                          </span>
                        </>
                      )}
                    </p>
                    <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {post.excerpt}
                    </p>
                    {post.tags.length > 0 && (
                      <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                        {post.tags.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => navigate(`/blog/${post.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
