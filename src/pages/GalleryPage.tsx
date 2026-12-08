import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { GalleryItem } from '../types/portfolio';
import { filterGalleryItems } from '../utils/portfolioLogic';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function GalleryPage() {
  const { galleryItems, viewOptions, navigate } = usePortfolio();
  const pageConfig = viewOptions.pages.gallery;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const publishedItems = useMemo(
    () => galleryItems.filter((item) => item.isPublished),
    [galleryItems]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(publishedItems.map((i) => i.category)))],
    [publishedItems]
  );

  const visibleItems = useMemo(
    () => filterGalleryItems(galleryItems, selectedCategory),
    [galleryItems, selectedCategory]
  );

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeItem]);

  if (!pageConfig.enabled) {
    return (
      <main className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            This page is currently hidden in Global View &amp; Page Options.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600"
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
        <header className="max-w-3xl">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Visual Infrastructure Documentation
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {pageConfig.subtitle}
          </p>
        </header>

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Gallery categories"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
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

        {/* Gallery Grid */}
        {visibleItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No photos published in this category yet. Upload or publish gallery entries from the Admin CMS.
          </div>
        ) : (
          <div
            className={`mt-8 grid gap-6 ${
              pageConfig.layout === 'grid-2'
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  aria-label={`Inspect ${item.title}`}
                  className="group relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span><HighlightSampleText text={item.category} /></span>
                    {item.isSample && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span><HighlightSampleText text="Sample Photo" /></span>
                      </>
                    )}
                  </p>
                  <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    <HighlightSampleText text={item.title} />
                  </h2>
                  {item.caption && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <HighlightSampleText text={item.caption} />
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800">
              <div className="min-w-0">
                <p className="text-xs text-slate-400">
                  <HighlightSampleText text={activeItem.category} />
                  {activeItem.isSample && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <HighlightSampleText text="Sample Photo" />
                    </>
                  )}
                </p>
                <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                  <HighlightSampleText text={activeItem.title} />
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close image preview"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>
            {activeItem.caption && (
              <div className="px-5 py-3.5 border-t border-slate-800 text-sm text-slate-300 leading-relaxed">
                <HighlightSampleText text={activeItem.caption} />
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
