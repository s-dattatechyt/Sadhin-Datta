import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Mail,
  Moon,
  Sun,
  FileText,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { PortfolioSection } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { NetworkDiagram } from './NetworkDiagram';
import { ContactFormCard } from './ContactFormCard';

function SafeImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium px-4 text-center ${className}`}
      >
        {fallbackTitle}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HeroSection() {
  const { settings, theme, toggleTheme, downloadDefaultCv, navigate } = usePortfolio();
  const [downloading, setDownloading] = useState(false);

  const handleCv = async () => {
    setDownloading(true);
    try {
      await downloadDefaultCv();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-10 lg:pt-12 lg:pb-12">
        <div className="grid grid-cols-[1fr_110px] sm:grid-cols-[1fr_148px] md:grid-cols-12 gap-x-4 gap-y-5 md:gap-x-10 md:gap-y-4 items-start">
          {/* Identity: Top Left on Mobile; Cols 1-7 Row 1 on Tablet & PC */}
          <div className="col-span-1 md:col-span-7 md:row-start-1 md:self-end">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{settings.location}</span>
              <span aria-hidden="true">·</span>
              <span className="text-blue-600 dark:text-blue-400">{settings.availability}</span>
            </p>

            <h1 className="mt-2.5 sm:mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
              {settings.personalName}
            </h1>

            <p className="mt-2 sm:mt-3 font-display text-sm sm:text-lg lg:text-xl font-medium text-slate-700 dark:text-slate-200 [text-wrap:balance]">
              {settings.headline}
            </p>
          </div>

          {/* Portrait: Top Right on Mobile; Right Column on Tablet & PC */}
          <div className="col-span-1 md:col-span-5 md:col-start-8 md:row-start-1 md:row-span-2 md:self-center">
            <div className="w-full md:ml-auto md:max-w-[260px] lg:max-w-[300px] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 aspect-[3/4]">
              <SafeImage
                src={settings.profileImageUrl}
                alt={`${settings.personalName} portrait`}
                className="w-full h-full object-cover object-top"
                fallbackTitle={settings.personalName}
              />
            </div>
          </div>

          {/* Intro, CTAs & Secondary Links: Row 2 Full Width on Mobile; Cols 1-7 Row 2 on Tablet & PC */}
          <div className="col-span-2 md:col-span-7 md:col-start-1 md:row-start-2 md:self-start flex flex-col">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {settings.intro}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCv}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {downloading ? 'Preparing PDF...' : settings.heroPrimaryCtaLabel || 'Download CV'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{settings.heroSecondaryCtaLabel || 'Explore Projects'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Contact Me</span>
              </button>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-4">
                {isSafeExternalUrl(settings.linkedinUrl) && (
                  <a
                    href={settings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                {isSafeExternalUrl(settings.githubUrl) && (
                  <a
                    href={settings.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                <a
                  href="/resume"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/resume');
                  }}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <FileText className="w-3 h-3" aria-hidden="true" />
                  <span>Interactive Resume</span>
                </a>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Light mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dark mode</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Engineering Focus Strip below Hero Split */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Core Routing</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              eBGP / iBGP · OSPFv2/v3 · RPKI
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Edge Platforms</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              MikroTik CCR · Cisco IOS · FRR
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Access Layer</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              GPON / EPON OLT · PPPoE BRAS
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Observability</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              LibreNMS · Prometheus · Oxidized
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection({ section }: { section: PortfolioSection }) {
  const { settings } = usePortfolio();
  return (
    <section id="about" className="py-16 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {section.subtitle}
            </p>
            {settings.aboutRole && (
              <p className="mt-6 text-xs font-semibold text-blue-600 dark:text-blue-400">
                {settings.aboutRole}
              </p>
            )}
          </div>

          <div className="lg:col-span-8 space-y-6">
            <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              {settings.aboutBio}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              {settings.aboutJourney && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Career Journey
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.aboutJourney}
                  </p>
                </div>
              )}
              {settings.aboutPhilosophy && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Engineering Philosophy
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.aboutPhilosophy}
                  </p>
                </div>
              )}
              {settings.aboutInterests && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Technical Focus Areas
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.aboutInterests}
                  </p>
                </div>
              )}
              {settings.aboutGoals && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Career Objectives
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {settings.aboutGoals}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SkillsSection({ section }: { section: PortfolioSection }) {
  const { skills } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category)));
    return ['All', ...unique];
  }, [skills]);

  const visibleSkills = useMemo(
    () =>
      selectedCategory === 'All'
        ? skills
        : skills.filter((s) => s.category === selectedCategory),
    [skills, selectedCategory]
  );

  return (
    <section id="skills" className="py-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {section.subtitle}
            </p>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="Skill categories">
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
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleSkills.map((skill) => (
            <article
              key={skill.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{skill.category}</span>
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  {skill.proficiency}
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {skill.name}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {skill.description}
              </p>
              {skill.tools && (
                <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                  Stack: {skill.tools}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection({ section }: { section: PortfolioSection }) {
  const { experiences } = usePortfolio();

  return (
    <section id="experience" className="py-16 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {section.title}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{section.subtitle}</p>

        {experiences.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
            Professional experience records will appear here once added through the Admin Panel.
          </p>
        ) : (
          <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {experiences.map((exp) => (
              <article key={exp.id} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4">
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate || 'Completed'}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {exp.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                    {exp.company}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {[exp.employmentType, exp.location].filter(Boolean).join(' · ')}
                  </p>
                  {exp.environment && (
                    <p className="mt-3 text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed">
                      Environment: {exp.environment}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-8 space-y-4">
                  {exp.responsibilities.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                        Core Responsibilities
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                        {exp.responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {exp.contributions.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                        Key Contributions
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                        {exp.contributions.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {exp.achievements.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
                        Outcomes &amp; Notes
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                        {exp.achievements.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function FeaturedProjectsSection({ section }: { section: PortfolioSection }) {
  const { projects, navigate } = usePortfolio();
  const featured = useMemo(
    () => projects.filter((p) => p.isPublished).slice(0, 4),
    [projects]
  );

  return (
    <section id="projects" className="py-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{section.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>All Case Studies</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8">
          <NetworkDiagram kind="bgp-core" />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {featured.map((project) => (
            <article
              key={project.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {project.coverImageUrl && (
                  <div className="aspect-[16/9] border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                    <SafeImage
                      src={project.coverImageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={project.title}
                    />
                  </div>
                )}
                <div className="p-6">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{project.category}</span>
                    {project.featured && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="text-blue-600 dark:text-blue-400 font-medium">
                          Featured Case Study
                        </span>
                      </>
                    )}
                    {project.isSample && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>Sample Template</span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {project.overview}
                  </p>
                  <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                    {project.technologies.slice(0, 5).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/projects/${project.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Read Architecture &amp; Configs</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CertificationsSection({ section }: { section: PortfolioSection }) {
  const { certifications } = usePortfolio();
  const formalCerts = certifications.filter((c) => c.kind === 'certification');
  const trainings = certifications.filter((c) => c.kind === 'training');

  return (
    <section id="certifications" className="py-16 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {section.title}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{section.subtitle}</p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-200 dark:border-slate-800">
              Formal Certifications
            </h3>
            <div className="mt-4 space-y-4">
              {formalCerts.map((cert) => (
                <article
                  key={cert.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{cert.issuer}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono">{cert.issueDate}</span>
                  </p>
                  <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {cert.name}
                  </h4>
                  {cert.credentialId && (
                    <p className="mt-1.5 text-xs font-mono text-slate-600 dark:text-slate-300">
                      Credential ID: {cert.credentialId}
                    </p>
                  )}
                  {cert.skillsCovered.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {cert.skillsCovered.join(' · ')}
                    </p>
                  )}
                  {isSafeExternalUrl(cert.verificationUrl) && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-200 dark:border-slate-800">
              Workshops &amp; Technical Training
            </h3>
            <div className="mt-4 space-y-4">
              {trainings.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.issuer}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono">{item.issueDate}</span>
                  </p>
                  <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </h4>
                  {item.skillsCovered.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {item.skillsCovered.join(' · ')}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EducationAndAchievementsSection({
  educationSection,
  achievementsSection,
}: {
  educationSection?: PortfolioSection;
  achievementsSection?: PortfolioSection;
}) {
  const { education, achievements } = usePortfolio();

  return (
    <section id="education" className="py-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {educationSection && educationSection.enabled && (
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {educationSection.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {educationSection.subtitle}
            </p>
            <div className="mt-6 space-y-5">
              {education.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Education records will appear here once added through the Admin Panel.
                </p>
              ) : (
                education.map((edu) => (
                  <article
                    key={edu.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-5"
                  >
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {edu.period}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm text-blue-600 dark:text-blue-400 font-medium">
                      {edu.institution}
                    </p>
                    {edu.department && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {edu.department}
                      </p>
                    )}
                    {edu.coursework.length > 0 && (
                      <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Coursework: {edu.coursework.join(' · ')}
                      </p>
                    )}
                    {edu.academicProjects && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {edu.academicProjects}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {achievementsSection && achievementsSection.enabled && (
          <div id="achievements">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {achievementsSection.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {achievementsSection.subtitle}
            </p>
            <div className="mt-6 space-y-5">
              {achievements.map((ach) => (
                <article
                  key={ach.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-5"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{ach.category}</span>
                    {ach.organization && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{ach.organization}</span>
                      </>
                    )}
                    {ach.date && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono">{ach.date}</span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {ach.title}
                  </h3>
                  {ach.description && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ach.description}
                    </p>
                  )}
                  {isSafeExternalUrl(ach.linkUrl) && (
                    <a
                      href={ach.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <span>Reference Link</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function FeaturedBlogSection({ section }: { section: PortfolioSection }) {
  const { blogPosts, testimonials, navigate } = usePortfolio();
  const visiblePosts = blogPosts.filter((p) => p.isPublished).slice(0, 3);
  const visibleTestimonials = testimonials.filter((t) => t.isPublished);

  return (
    <section id="blog" className="py-16 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{section.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>View All Articles</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span>{post.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
                </p>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white leading-snug">
                  {post.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigate(`/blog/${post.slug}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {visibleTestimonials.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Colleague &amp; Leadership Endorsements
            </h3>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleTestimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                >
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {t.authorName}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>
                      {t.authorRole}, {t.organization}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ResumeBannerSection({ section }: { section: PortfolioSection }) {
  const { downloadDefaultCv, navigate } = usePortfolio();
  return (
    <section id="resume" className="py-12 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {section.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/resume')}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              View Online CV
            </button>
            <button
              type="button"
              onClick={() => downloadDefaultCv()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ section }: { section: PortfolioSection }) {
  const { settings } = usePortfolio();

  return (
    <section id="contact" className="py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {section.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {section.subtitle}
          </p>

          <dl className="mt-8 space-y-4 text-sm border-t border-slate-200 dark:border-slate-800 pt-6">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</dt>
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
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Availability</dt>
              <dd className="mt-1 text-blue-600 dark:text-blue-400 font-medium">
                {settings.availability}
              </dd>
            </div>
            <div className="flex items-center gap-4 pt-2">
              {isSafeExternalUrl(settings.linkedinUrl) && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  LinkedIn Profile ↗
                </a>
              )}
              {isSafeExternalUrl(settings.githubUrl) && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  GitHub Profile ↗
                </a>
              )}
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactFormCard />
        </div>
      </div>
    </section>
  );
}
