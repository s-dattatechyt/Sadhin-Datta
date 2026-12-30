import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeBlock } from '../components/CodeBlock';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function BlogPostPage({ slug }: { slug: string }) {
  const { blogPosts, navigate, recordEvent, settings } = usePortfolio();
  const post = blogPosts.find((p) => p.slug === slug && p.isPublished);

  useEffect(() => {
    if (!post) return;
    document.title = post.seoTitle || `${post.title} — ${settings.personalName}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && (post.seoDescription || post.excerpt)) {
      metaDesc.setAttribute('content', post.seoDescription || post.excerpt);
    }
    recordEvent('blog_view', `/blog/${post.slug}`, post.id);
    return () => {
      if (settings.seoTitle) {
        document.title = settings.seoTitle;
      }
      if (metaDesc && settings.seoDescription) {
        metaDesc.setAttribute('content', settings.seoDescription);
      }
    };
  }, [post, recordEvent, settings.personalName, settings.seoTitle, settings.seoDescription]);

  if (!post) {
    return (
      <main className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-editorial text-2xl font-bold text-[#131A24] dark:text-white">
            Article Not Found
          </h1>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Knowledge Hub</span>
          </button>
        </div>
      </main>
    );
  }

  const related = blogPosts
    .filter((p) => p.isPublished && p.id !== post.id)
    .slice(0, 2);

  return (
    <main className="py-12">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 min-w-0">
        <div>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E564E] dark:text-slate-400 hover:text-[#B06F42] dark:hover:text-[#DC9666]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Articles</span>
          </button>

          <p className="mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6B5E53] dark:text-slate-400">
            <span className="font-medium text-[#B06F42] dark:text-[#DC9666]"><HighlightSampleText text={post.category} /></span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
            {post.publishedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{post.publishedAt}</span>
              </>
            )}
          </p>

          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#131A24] dark:text-white [text-wrap:balance]">
            <HighlightSampleText text={post.title} />
          </h1>

          {post.tags.length > 0 && (
            <p className="mt-3 text-xs font-mono text-[#6B5E53] dark:text-slate-400">
              Tags: <HighlightSampleText text={post.tags.join(' · ')} />
            </p>
          )}
        </div>

        {post.coverImageUrl && (
          <div className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 overflow-hidden aspect-[16/9] bg-[#EFE7DC] dark:bg-slate-900">
            <img
              src={post.coverImageUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="space-y-5 text-base text-[#2A2622] dark:text-slate-200 leading-relaxed">
          {post.content.split('\n\n').map((para, idx) => (
            <p key={idx}><HighlightSampleText text={para} /></p>
          ))}
        </div>

        {post.codeSnippet && (
          <div className="pt-2">
            <CodeBlock
              title="Diagnostic & Configuration Example"
              language={post.codeLanguage || 'bash'}
              code={post.codeSnippet}
            />
          </div>
        )}

        {related.length > 0 && (
          <section className="pt-10 border-t border-[#E7DDD1] dark:border-slate-800">
            <h2 className="font-editorial text-lg font-semibold text-[#131A24] dark:text-white">
              Related Technical Articles
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((rel) => (
                <div
                  key={rel.id}
                  className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >
                  <p className="text-xs text-[#6B5E53] dark:text-slate-400">
                    {rel.category} · {rel.readingTimeMinutes} min read
                  </p>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-[#131A24] dark:text-white">
                    {rel.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate(`/blog/${rel.slug}`)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
