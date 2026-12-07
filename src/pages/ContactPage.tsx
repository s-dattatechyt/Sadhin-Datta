import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ContactFormCard } from '../components/ContactFormCard';
import { isSafeExternalUrl } from '../utils/portfolioLogic';

export function ContactPage() {
  const { settings } = usePortfolio();

  return (
    <main className="py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Contact &amp; Hiring Inquiries
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Reach out regarding Network Engineer, ISP Infrastructure, NOC Escalation, or Network Security roles and technical consulting.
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
              <dd className="mt-1 text-slate-700 dark:text-slate-200">{settings.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Professional Availability
              </dt>
              <dd className="mt-1 font-medium text-blue-600 dark:text-blue-400">
                {settings.availability}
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
