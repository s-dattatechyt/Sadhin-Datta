import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { HighlightSampleText } from '../components/HighlightSampleText';
import { formatExperiencePeriod, formatSkillSummaryLine } from '../utils/portfolioLogic';

export function ResumePage() {
  const {
    settings,
    viewOptions,
    skills,
    experiences,
    projects,
    certifications,
    education,
    downloadDefaultCv,
    navigate,
  } = usePortfolio();
  const pageConfig = viewOptions.pages.resume;
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadDefaultCv();
    } finally {
      setDownloading(false);
    }
  };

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
    <main className="py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 no-print">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {pageConfig.title}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {pageConfig.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {pageConfig.showPrintButton && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print View</span>
              </button>
            )}
            {pageConfig.showDownloadButton && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{downloading ? 'Downloading...' : 'Download PDF CV'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Printable ATS-Friendly Document Sheet */}
        <article className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8">
          <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {settings.personalName}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-blue-600 dark:text-blue-400">
              {settings.headline}
            </p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              <span>{settings.location}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{settings.contactEmail}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{settings.availability}</span>
            </p>
          </header>

          <section>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Professional Summary
            </h3>
            <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <HighlightSampleText text={settings.aboutBio} />
            </p>
          </section>

          <section>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Technical Skills
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {skills.map((s) => {
                const formatted = formatSkillSummaryLine(s);
                return (
                  <div key={s.id}>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      <HighlightSampleText text={formatted.label} />:
                    </span>{' '}
                    <span className="text-slate-600 dark:text-slate-300">
                      <HighlightSampleText text={formatted.detail} />
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {experiences.length > 0 && (
            <section>
              <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                Professional Experience
              </h3>
              <div className="mt-3 space-y-5">
                {experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        <HighlightSampleText text={`${exp.role} — ${exp.company}`} />
                      </h4>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatExperiencePeriod(exp)}
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                      {exp.responsibilities.map((r, idx) => (
                        <li key={idx}><HighlightSampleText text={r} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
              Selected Engineering Projects
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {projects
                .filter((p) => p.isPublished)
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id} className="text-slate-700 dark:text-slate-200">
                    <span className="font-semibold"><HighlightSampleText text={p.title} /></span> —{' '}
                    <span className="text-slate-600 dark:text-slate-300"><HighlightSampleText text={p.overview} /></span>
                  </li>
                ))}
            </ul>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                Certifications &amp; Training
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {certifications.map((c) => (
                  <li key={c.id}>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      <HighlightSampleText text={c.name} />
                    </span>{' '}
                    (<HighlightSampleText text={c.issuer} />)
                  </li>
                ))}
              </ul>
            </div>
            {education.length > 0 && (
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                  Education
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {education.map((e) => (
                    <li key={e.id}>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        <HighlightSampleText text={e.degree} />
                      </span>
                      <br />
                      <HighlightSampleText text={`${e.institution} (${e.period})`} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </article>
      </div>
    </main>
  );
}
