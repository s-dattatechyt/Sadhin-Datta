import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ContactFormCard } from '../components/ContactFormCard';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function ContactPage() {
  const { settings, viewOptions, navigate } = usePortfolio();
  const pageConfig = viewOptions.pages.contact;
  const showDetails = pageConfig.showDetails;
  const showForm = pageConfig.showForm;

  if (!pageConfig.enabled || (!showDetails && !showForm)) {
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

  const isSplit = showDetails && showForm;

  const detailsBlock = (
    <section aria-label="Contact Details & Hiring Inquiries" className={isSplit ? 'lg:col-span-5' : 'w-full'}>
      <div
        className={
          isSplit
            ? ''
            : 'rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white/80 dark:bg-slate-900 p-7 sm:p-10'
        }
      >
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#131A24] dark:text-white">
          {pageConfig.title}
        </h1>
        <p className="mt-3 text-base text-[#4D4740] dark:text-slate-300 leading-relaxed">
          {pageConfig.subtitle}
        </p>

        <dl className="mt-8 space-y-5 border-t border-[#E7DDD1] dark:border-slate-800 pt-6 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">Direct Email</dt>
            <dd className="mt-1 font-medium text-[#131A24] dark:text-slate-100">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-[#B06F42] dark:hover:text-[#DC9666] hover:underline"
              >
                {settings.contactEmail}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">Location</dt>
            <dd className="mt-1 text-[#4D4740] dark:text-slate-200">
              <HighlightSampleText text={settings.location} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">
              Professional Availability
            </dt>
            <dd className="mt-1 font-medium text-[#B06F42] dark:text-[#DC9666]">
              <HighlightSampleText text={settings.availability} />
            </dd>
          </div>
          <div className="flex items-center gap-5 pt-2">
            {isSafeExternalUrl(settings.linkedinUrl) && (
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#131A24] dark:text-slate-200 hover:text-[#B06F42] dark:hover:text-[#DC9666]"
              >
                LinkedIn ↗
              </a>
            )}
            {isSafeExternalUrl(settings.githubUrl) && (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#131A24] dark:text-slate-200 hover:text-[#B06F42] dark:hover:text-[#DC9666]"
              >
                GitHub ↗
              </a>
            )}
          </div>
        </dl>
      </div>
    </section>
  );

  const formBlock = (
    <section aria-label="Send Inquiry Form" className={isSplit ? 'lg:col-span-7' : 'w-full'}>
      <ContactFormCard />
    </section>
  );

  return (
    <main className="py-12 sm:py-14">
      {isSplit ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {detailsBlock}
          {formBlock}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 flex flex-col items-center">
          {showDetails ? detailsBlock : formBlock}
        </div>
      )}
    </main>
  );
}

