import React, { useEffect, useState } from 'react';
import { Download, Lock, Mail, Printer } from 'lucide-react';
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
    courses,
    education,
    downloadDefaultCv,
    navigate,
    authReady,
    adminChecking,
    isAdminUser,
    openContactMailModal,
  } = usePortfolio();
  const pageConfig = viewOptions.pages.resume;
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (authReady && !adminChecking && !isAdminUser) {
      openContactMailModal();
    }
  }, [authReady, adminChecking, isAdminUser, openContactMailModal]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadDefaultCv();
    } finally {
      setDownloading(false);
    }
  };

  if (!authReady || adminChecking) {
    return (
      <main className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-10">
          <p className="text-sm text-[#5E564E] dark:text-slate-400">Checking access...</p>
        </div>
      </main>
    );
  }

  if (!isAdminUser) {
    return (
      <main className="py-20">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#F5EAE0] dark:bg-slate-800 border border-[#E4CEBA] dark:border-slate-700 flex items-center justify-center text-[#B06F42] dark:text-[#DC9666]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-editorial text-2xl font-bold text-[#131A24] dark:text-white">
            Resume / CV
          </h1>
          <p className="mt-2.5 text-sm text-[#5E564E] dark:text-slate-400 leading-relaxed">
            This CV page is private and accessible only to authorized admin accounts. Contact through mail to request a copy.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openContactMailModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Contact through Mail</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 text-xs font-semibold rounded-full border border-[#CFC4B6] dark:border-slate-700 text-[#131A24] dark:text-slate-200 hover:bg-[#FAF7F2] dark:hover:bg-slate-800 transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      </main>
    );
  }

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
    <main className="py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E7DDD1] dark:border-slate-800 no-print">
          <div>
            <div className="w-8 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3" aria-hidden="true" />
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#131A24] dark:text-white">
              {pageConfig.title}
            </h1>
            <p className="mt-1 text-xs text-[#6B5E53] dark:text-slate-400">
              {pageConfig.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {pageConfig.showPrintButton && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full border border-[#CFC4B6] dark:border-slate-700 text-[#131A24] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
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
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors disabled:opacity-60"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{downloading ? 'Downloading...' : 'Download PDF CV'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Printable ATS-Friendly Document Sheet */}
        <article className="mt-8 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8">
          <header className="border-b border-[#EAE0D5] dark:border-slate-800 pb-6">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#131A24] dark:text-white">
              {settings.personalName}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#B06F42] dark:text-[#DC9666]">
              {settings.headline}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B5E53] dark:text-slate-400">
              <span>{settings.location}</span>
              <span aria-hidden="true">·</span>
              <span className="break-all">{settings.contactEmail}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.availability}</span>
            </div>
          </header>

          <section>
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
              Professional Summary
            </h3>
            <p className="mt-2.5 text-sm text-[#3A3530] dark:text-slate-200 leading-relaxed">
              <HighlightSampleText text={settings.aboutBio} />
            </p>
          </section>

          <section>
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
              Technical Skills
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {skills.map((s) => {
                const formatted = formatSkillSummaryLine(s);
                return (
                  <div key={s.id}>
                    <span className="font-semibold text-[#131A24] dark:text-slate-100">
                      <HighlightSampleText text={formatted.label} />:
                    </span>{' '}
                    <span className="text-[#4D4740] dark:text-slate-300">
                      <HighlightSampleText text={formatted.detail} />
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {experiences.length > 0 && (
            <section>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
                Professional Experience
              </h3>
              <div className="mt-3 space-y-5">
                {experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#131A24] dark:text-white">
                        <HighlightSampleText text={`${exp.role} — ${exp.company}`} />
                      </h4>
                      <span className="text-xs font-mono text-[#6B5E53] dark:text-slate-400 tabular-nums">
                        {formatExperiencePeriod(exp)}
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-[#4D4740] dark:text-slate-300 list-disc pl-5">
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
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
              Selected Engineering Projects
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {projects
                .filter((p) => p.isPublished)
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id} className="text-[#2A2622] dark:text-slate-200">
                    <span className="font-semibold"><HighlightSampleText text={p.title} /></span> —{' '}
                    <span className="text-[#4D4740] dark:text-slate-300"><HighlightSampleText text={p.overview} /></span>
                  </li>
                ))}
            </ul>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
                Professional Certifications
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#4D4740] dark:text-slate-300">
                {certifications.map((c) => (
                  <li key={c.id}>
                    <span className="font-semibold text-[#131A24] dark:text-slate-100">
                      <HighlightSampleText text={c.name} />
                    </span>{' '}
                    (<HighlightSampleText text={c.issuer} />)
                  </li>
                ))}
              </ul>
            </div>
            {education.length > 0 && (
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
                  Education
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[#4D4740] dark:text-slate-300">
                  {education.map((e) => (
                    <li key={e.id}>
                      <span className="font-semibold text-[#131A24] dark:text-slate-100">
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

          {courses.length > 0 && (
            <section>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
                Professional Courses
              </h3>
              <div className="mt-3 space-y-3">
                {courses.map((course) => (
                  <div key={course.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#131A24] dark:text-white">
                        <HighlightSampleText text={`${course.title} — ${course.provider}`} />
                      </h4>
                      <span className="text-xs font-mono text-[#6B5E53] dark:text-slate-400 tabular-nums">
                        {course.period}
                      </span>
                    </div>
                    {course.credentialId && (
                      <p className="mt-0.5 text-[11px] font-mono text-[#B06F42] dark:text-[#DC9666]">
                        Credential ID: {course.credentialId}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[#4D4740] dark:text-slate-300 leading-relaxed">
                      <HighlightSampleText text={course.description} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    </main>
  );
}
