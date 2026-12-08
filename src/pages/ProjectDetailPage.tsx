import React, { useEffect } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { NetworkDiagram } from '../components/NetworkDiagram';
import { CodeBlock } from '../components/CodeBlock';
import { HighlightSampleText } from '../components/HighlightSampleText';

export function ProjectDetailPage({ slug }: { slug: string }) {
  const { projects, navigate, recordEvent, settings } = usePortfolio();
  const project = projects.find((p) => p.slug === slug && p.isPublished);

  useEffect(() => {
    if (project) {
      document.title = `${project.title} — ${settings.personalName}`;
      recordEvent('project_view', `/projects/${project.slug}`, project.id);
    }
  }, [project, recordEvent, settings.personalName]);

  if (!project) {
    return (
      <main className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Case Study Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The requested project does not exist or is currently marked as draft.
          </p>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="py-12">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Case Studies</span>
          </button>

          <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
            <span>{project.category}</span>
            {project.featured && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="text-blue-600 dark:text-blue-400 font-medium">Featured</span>
              </>
            )}
            {project.isSample && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span><HighlightSampleText text="Sanitized Sample Architecture" /></span>
              </>
            )}
          </p>

          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            <HighlightSampleText text={project.title} />
          </h1>

          <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            <HighlightSampleText text={project.overview} />
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs">
            {isSafeExternalUrl(project.repoUrl) && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>GitHub Repository</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {isSafeExternalUrl(project.docsUrl) && (
              <a
                href={project.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Documentation</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {project.coverImageUrl && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden aspect-[16/9] bg-slate-100 dark:bg-slate-900">
            <img
              src={project.coverImageUrl}
              alt={project.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Problem Statement & Objectives */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          {project.problemStatement && (
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Problem Statement
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <HighlightSampleText text={project.problemStatement} />
              </p>
            </div>
          )}
          {project.objectives.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Engineering Objectives
              </h2>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                {project.objectives.map((obj, idx) => (
                  <li key={idx}><HighlightSampleText text={obj} /></li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Architecture & Interactive Topology Schematic */}
        <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Network Architecture &amp; Topology
          </h2>
          {project.architectureSummary && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <HighlightSampleText text={project.architectureSummary} />
            </p>
          )}
          <NetworkDiagram kind={project.diagramType || 'bgp-core'} />
        </section>

        {/* Technologies & Implementation Steps */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="md:col-span-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Technologies &amp; Equipment
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm font-mono text-slate-600 dark:text-slate-300">
              {project.technologies.map((tech, idx) => (
                <li key={idx}>{tech}</li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-8">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Implementation Sequence
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5">
              {project.implementationSteps.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Sanitized Configuration Examples */}
        {project.codeSnippets.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Sanitized Configuration Reference
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                All addresses use RFC 5737 documentation prefixes and RFC 6996 private/documentation ASNs. Credentials are redacted.
              </p>
            </div>
            <div className="space-y-5">
              {project.codeSnippets.map((snip, idx) => (
                <CodeBlock
                  key={idx}
                  title={snip.title}
                  language={snip.language}
                  code={snip.code}
                />
              ))}
            </div>
          </section>
        )}

        {/* Troubleshooting & Lessons Learned */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          {project.troubleshooting && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Troubleshooting &amp; Verification
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <HighlightSampleText text={project.troubleshooting} />
              </p>
            </div>
          )}
          {project.resultsAndLessons && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Results &amp; Lessons Learned
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <HighlightSampleText text={project.resultsAndLessons} />
              </p>
            </div>
          )}
        </section>
      </article>
    </main>
  );
}
