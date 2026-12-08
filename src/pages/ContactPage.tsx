import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ContactFormCard } from '../components/ContactFormCard';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function ContactPage() {
  const { settings, viewOptions, navigate } = usePortfolio();
  const pageConfig = viewOptions.pages.contact;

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {pageConfig.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {pageConfig.subtitle}
          </p>

          <dl className="mt-8 space-y-5 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Direct Email</dt>
              <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                <a href={`mailto:${settings.contactEmail}`} className="hover:underline">
                  {settings.contactEmail}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Location</dt>
              <dd className="mt-1 text-slate-700 dark:text-slate-200">
                <HighlightSampleText text={settings.location} />
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Professional Availability
              </dt>
              <dd className="mt-1 font-medium text-blue-600 dark:text-blue-400">
                <HighlightSampleText text={settings.availability} />
              </dd>
            </div>
            <div className="flex items-center gap-5 pt-2">
              {isSafeExternalUrl(settings.linkedinUrl) && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  LinkedIn ↗
                </a>
              )}
              {isSafeExternalUrl(settings.githubUrl) && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  GitHub ↗
                </a>
              )}
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactFormCard />
        </div>
      </div>
    </main>
  );
}
