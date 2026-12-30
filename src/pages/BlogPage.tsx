import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { filterBlogPosts } from '../utils/portfolioLogic';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function BlogPage() {
  const { blogPosts, viewOptions, navigate } = usePortfolio();
  const pageConfig = viewOptions.pages.blog;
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

  if (!pageConfig.enabled) {
    return (
      <main className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
          <h1 className="font-editorial text-2xl font-bold text-[#131A24] dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-sm text-[#5E564E] dark:text-slate-400">
            This page is currently hidden in Global View &amp; Page Options.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors"
          >
            Return to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#131A24] dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-base text-[#4D4740] dark:text-slate-300 leading-relaxed">
            {pageConfig.subtitle}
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
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#131A24] text-[#FAF7F2] dark:bg-[#B06F42] dark:text-white'
                      : 'bg-white dark:bg-slate-900 border border-[#DFD2C3] dark:border-slate-800 text-[#4D4740] dark:text-slate-300 hover:bg-[#F3ECE2] dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <select
              aria-label="Filter by tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-xs font-medium rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#2A2622] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
            >
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Tags' : `Tag: ${t}`}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-[#8E8175] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search articles"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#131A24] dark:text-slate-100 placeholder:text-[#8E8175] focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-sm text-[#5E564E] dark:text-slate-400">
              No published articles matched your search.
            </p>
          </div>
        ) : (
          <div
            className={`mt-8 grid gap-6 ${
              pageConfig.layout === 'grid-2'
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {filtered.map((post) => (
              <article
                key={post.id}
                className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {post.coverImageUrl && (
                    <div className="aspect-[16/10] border-b border-[#EAE0D5] dark:border-slate-800 bg-[#EFE7DC] dark:bg-slate-800">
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
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6B5E53] dark:text-slate-400">
                      <span><HighlightSampleText text={post.category} /></span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
                      {post.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B06F42] dark:text-[#DC9666] font-medium">
                            Featured
                          </span>
                        </>
                      )}
                    </p>
                    <h2 className="mt-2 font-display text-lg font-semibold text-[#131A24] dark:text-white leading-snug">
                      <HighlightSampleText text={post.title} />
                    </h2>
                    <p className="mt-2 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                      <HighlightSampleText text={post.excerpt} />
                    </p>
                    {post.tags.length > 0 && (
                      <p className="mt-3 text-xs font-mono text-[#6B5E53] dark:text-slate-400">
                        <HighlightSampleText text={post.tags.join(' · ')} />
                      </p>
                    )}
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => navigate(`/blog/${post.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline"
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
