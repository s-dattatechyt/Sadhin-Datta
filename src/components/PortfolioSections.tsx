import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  MapPin,
  Moon,
  Network,
  Server,
  ShieldCheck,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { CertificationItem, PortfolioSection, SkillItem } from '../types/portfolio';
import {
  formatExperiencePeriod,
  isSafeExternalUrl,
  parseCertificationParts,
  parseSkillProgress,
  parseSkillTags,
  resolveCertificationLogo,
  type SkillBarColor,
} from '../utils/portfolioLogic';
import { NetworkDiagram } from './NetworkDiagram';
import { ContactFormCard } from './ContactFormCard';
import { HighlightSampleText } from './HighlightSampleText';

function SafeImage({
  src,
  alt,
  className,
  fallbackTitle,
  eager = false,
}: {
  src?: string;
  alt: string;
  className: string;
  fallbackTitle: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F3ECE2] dark:bg-slate-800 text-[#5E564E] dark:text-slate-400 text-xs font-medium px-4 text-center ${className}`}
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
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21V19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26V21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function MikroTikWordmark() {
  return (
    <svg viewBox="0 0 116 24" className="h-5 w-auto fill-current" role="img" aria-label="MikroTik">
      <text x="0" y="18" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="17" fontWeight="700" fontStyle="italic" letterSpacing="-0.5">
        MikroTik
      </text>
    </svg>
  );
}

function CiscoWordmark() {
  return (
    <svg viewBox="0 0 92 30" className="h-7 w-auto fill-current" role="img" aria-label="Cisco">
      <rect x="14" y="6" width="3" height="6" rx="1.5" />
      <rect x="21" y="3" width="3" height="9" rx="1.5" />
      <rect x="28" y="0" width="3" height="12" rx="1.5" />
      <rect x="35" y="3" width="3" height="9" rx="1.5" />
      <rect x="42" y="6" width="3" height="6" rx="1.5" />
      <rect x="49" y="3" width="3" height="9" rx="1.5" />
      <rect x="56" y="0" width="3" height="12" rx="1.5" />
      <rect x="63" y="3" width="3" height="9" rx="1.5" />
      <rect x="70" y="6" width="3" height="6" rx="1.5" />
      <text x="14" y="26" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="700" letterSpacing="3.5">
        CISCO
      </text>
    </svg>
  );
}

function BdcomWordmark() {
  return (
    <svg viewBox="0 0 110 26" className="h-6 w-auto fill-current" role="img" aria-label="BDCOM">
      <circle cx="13" cy="13" r="10" fillOpacity="0.18" />
      <path d="M9 8.5L16.5 13L9 17.5V14.7L12 13L9 11.3V8.5Z" />
      <text x="28" y="17.5" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13.5" fontWeight="700" letterSpacing="0.8">
        BDCOM
      </text>
    </svg>
  );
}

const EDITORIAL_FOCUS_PILLARS = [
  { label: 'Routing & Switching', icon: 'routing' as const },
  { label: 'Subnetting & VLANs', icon: 'security' as const },
  { label: 'ISP Infrastructure', icon: 'isp' as const },
  { label: 'Network Operations', icon: 'operations' as const },
];

export function HeroSection() {
  const {
    settings,
    viewOptions,
    theme,
    toggleTheme,
    downloadDefaultCv,
    navigate,
    openContactMailModal,
  } = usePortfolio();
  const [downloading, setDownloading] = useState(false);
  const showHeroPhoto = Boolean(settings.heroShowPhoto);
  const heroOpts = viewOptions.hero;
  const hasSecondaryBar =
    heroOpts.showConnectBar &&
    ((heroOpts.showSocialLinks &&
      (isSafeExternalUrl(settings.linkedinUrl) || isSafeExternalUrl(settings.githubUrl))) ||
      heroOpts.showResumeLink ||
      heroOpts.showContactCta ||
      heroOpts.showThemeToggle);

  const handleCv = async () => {
    setDownloading(true);
    try {
      await downloadDefaultCv();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120] xl:min-h-[calc(100dvh-65px)] flex flex-col">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 lg:pt-6 xl:pt-4 xl:flex-1 xl:flex xl:items-stretch">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-4 lg:gap-5 items-center">
          {/* Left Column: Editorial Positioning, Display Headline & Actions */}
          <div className="md:col-span-6 lg:col-span-5 relative z-10 pb-2 md:py-6 lg:py-8">
            <div className="flex items-center gap-3.5">
              <span className="text-xs font-semibold tracking-[0.1em] text-[#433E38] dark:text-slate-300">
                <HighlightSampleText text={settings.personalName} /> · Network Engineer
              </span>
              <span
                className="h-px flex-1 max-w-[84px] bg-[#D6C7B7] dark:bg-slate-700"
                aria-hidden="true"
              />
            </div>

            <h1 className="mt-4 sm:mt-5 font-editorial text-[1.95rem] sm:text-[2.2rem] xl:text-[2.45rem] font-bold tracking-tight text-[#131A24] dark:text-white leading-[1.1] [text-wrap:balance]">
              <span className="block">Building Reliable</span>
              <span className="block">Networks.</span>
              <span className="block mt-1 font-medium text-[#B06F42] dark:text-[#DC9666]">
                Solving Complex Problems.
              </span>
            </h1>

            <p className="mt-3.5 sm:mt-4 text-sm sm:text-[15px] font-medium text-[#2A2622] dark:text-slate-200 leading-relaxed max-w-lg">
              <HighlightSampleText text={settings.headline} />
            </p>

            <p className="mt-2 text-sm sm:text-[15px] text-[#58514A] dark:text-slate-300 leading-relaxed max-w-lg">
              <HighlightSampleText text={settings.intro} />
            </p>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
              {heroOpts.showSecondaryCta && (
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{settings.heroSecondaryCtaLabel || 'Explore Projects'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              {heroOpts.showContactCta && (
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-full border border-[#CFC4B6] dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-[#131A24] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Contact Me</span>
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              {viewOptions.nav.showCvButton && !heroOpts.showSecondaryCta && (
                <button
                  type="button"
                  onClick={handleCv}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-full border border-[#CFC4B6] dark:border-slate-700 text-[#131A24] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{downloading ? 'Preparing PDF...' : settings.heroPrimaryCtaLabel || 'Download CV'}</span>
                </button>
              )}
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#4D4740] dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4A9D7C] shrink-0" aria-hidden="true" />
                <span><HighlightSampleText text={settings.availability} /></span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#131A24] dark:text-slate-300 shrink-0" aria-hidden="true" />
                <span><HighlightSampleText text={settings.location} /></span>
              </span>
            </div>
          </div>

          {/* Center-Right Column: Blended Editorial Studio Portrait (or Topology Preview when disabled in CMS) */}
          <div className={heroOpts.showFocusStrip ? 'md:col-span-6 lg:col-span-5 self-end' : 'md:col-span-6 lg:col-span-7 self-end'}>
            {showHeroPhoto ? (
              <div className="relative mx-auto w-full max-w-[310px] sm:max-w-[380px] md:max-w-[440px] lg:max-w-none overflow-hidden dark:mb-6 dark:rounded-2xl dark:border dark:border-slate-800 dark:shadow-xl">
                <SafeImage
                  src={settings.profileImageUrl}
                  alt={`${settings.personalName} editorial studio portrait`}
                  className="w-full h-auto block object-cover object-top select-none"
                  fallbackTitle={settings.personalName}
                  eager
                />
                {/* Soft edge fade in light mode so portrait canvas merges seamlessly with #FAF7F2 */}
                <div
                  className="pointer-events-none dark:hidden absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#FAF7F2] to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none dark:hidden absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#FAF7F2] to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none dark:hidden absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#FAF7F2] to-transparent"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="mb-8 rounded-2xl border border-[#E7DDD1] dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-4 shadow-sm">
                <NetworkDiagram kind="bgp-core" />
              </div>
            )}
          </div>

          {/* Far-Right Column: Curved Arc & 4 Vertical Engineering Pillars */}
          {heroOpts.showFocusStrip && (
            <div className="md:col-span-12 lg:col-span-2 relative pb-5 lg:pb-0">
              {/* Subtle warm copper arc line visible on desktop beside the 4 pillars */}
              <svg
                viewBox="0 0 90 260"
                className="hidden lg:block pointer-events-none absolute -left-8 -top-10 w-24 h-64 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 88 18 C 36 32, 6 78, 12 126"
                  fill="none"
                  stroke="#D9B79B"
                  strokeWidth="1.25"
                />
                <circle cx="12" cy="126" r="4" fill="#B06F42" />
              </svg>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-1 gap-3.5 sm:gap-4 lg:gap-5 border-t border-[#E7DDD1] dark:border-slate-800 pt-4 lg:border-t-0 lg:pt-0 lg:pl-2">
                {EDITORIAL_FOCUS_PILLARS.map((pillar) => (
                  <div key={pillar.label} className="flex items-center gap-2.5 lg:gap-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F2E9DD]/80 dark:bg-slate-800/80 text-[#131A24] dark:text-[#DC9666] shrink-0">
                      {pillar.icon === 'routing' && <Network className="w-4 h-4" aria-hidden="true" />}
                      {pillar.icon === 'security' && <ShieldCheck className="w-4 h-4" aria-hidden="true" />}
                      {pillar.icon === 'isp' && <Server className="w-4 h-4" aria-hidden="true" />}
                      {pillar.icon === 'operations' && <Activity className="w-4 h-4" aria-hidden="true" />}
                    </span>
                    <span className="text-xs font-medium text-[#2A2622] dark:text-slate-200 leading-snug">
                      {pillar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Strip: Trusted by Industry Marks + Full-Bleed Angled Midnight Connect Bar */}
      <div className="relative overflow-hidden mt-auto shrink-0 border-t border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-stretch justify-between gap-0 md:gap-2">
          <div className="py-3.5 md:py-4 lg:py-5 flex flex-wrap md:flex-nowrap items-center justify-between sm:justify-start gap-x-4 md:gap-x-3 lg:gap-x-6 xl:gap-x-8 gap-y-2.5 min-w-0">
            <span className="text-[11px] sm:text-xs font-medium text-[#6B5E53] dark:text-slate-400 whitespace-nowrap shrink-0">
              Trusted by Industry
            </span>
            <div className="flex flex-wrap md:flex-nowrap items-center gap-x-4 sm:gap-x-5 md:gap-x-3 lg:gap-x-6 xl:gap-x-8 gap-y-2 text-[#9B948B] dark:text-slate-500 [&>svg]:h-4 sm:[&>svg]:h-5 md:[&>svg]:h-4 lg:[&>svg]:h-5 [&>svg:nth-child(2)]:h-5 sm:[&>svg:nth-child(2)]:h-6 md:[&>svg:nth-child(2)]:h-5 lg:[&>svg:nth-child(2)]:h-7">
              <MikroTikWordmark />
              <CiscoWordmark />
              <BdcomWordmark />
            </div>
          </div>

          {hasSecondaryBar && (
            <div className="relative md:ml-auto md:flex md:items-stretch shrink-0">
              <div
                aria-hidden="true"
                className="hidden md:block pointer-events-none absolute inset-y-0 left-7 w-[50vw] bg-[#131A24] dark:bg-slate-900"
              />
              <div className="relative z-10 -mx-4 sm:-mx-6 md:mx-0 bg-[#131A24] dark:bg-slate-900 text-[#FAF7F2] px-4 sm:px-6 md:pl-8 lg:pl-12 xl:pl-14 md:pr-0 py-3.5 md:py-4 lg:py-5 md:[clip-path:polygon(20px_0,100%_0,100%_100%,0_100%)] lg:[clip-path:polygon(28px_0,100%_0,100%_100%,0_100%)] flex flex-wrap md:flex-nowrap items-center justify-between md:justify-end gap-2.5 sm:gap-3 lg:gap-4 xl:gap-5">
                <span className="font-editorial text-sm md:text-xs lg:text-sm xl:text-base font-semibold tracking-wide text-[#FAF7F2] whitespace-nowrap">
                  Let&apos;s Connect
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5">
                  {heroOpts.showSocialLinks && isSafeExternalUrl(settings.linkedinUrl) && (
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      title="LinkedIn"
                      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/10 text-[#FAF7F2] hover:bg-[#B06F42] transition-colors"
                    >
                      <LinkedInIcon />
                    </a>
                  )}

                  {heroOpts.showSocialLinks && isSafeExternalUrl(settings.githubUrl) && (
                    <a
                      href={settings.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      title="GitHub"
                      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/10 text-[#FAF7F2] hover:bg-[#B06F42] transition-colors"
                    >
                      <GitHubIcon />
                    </a>
                  )}

                  {heroOpts.showResumeLink && (
                    <button
                      type="button"
                      onClick={openContactMailModal}
                      aria-label="Contact through Mail"
                      title="Contact through Mail"
                      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/10 text-[#FAF7F2] hover:bg-[#B06F42] transition-colors"
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}

                  {heroOpts.showContactCta && (
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      aria-label="Contact Page"
                      title="Contact"
                      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/10 text-[#FAF7F2] hover:bg-[#B06F42] transition-colors"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}

                  {heroOpts.showThemeToggle && (
                    <button
                      type="button"
                      onClick={toggleTheme}
                      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                      className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-full border border-white/20 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors whitespace-nowrap"
                    >
                      {theme === 'dark' ? (
                        <>
                          <Sun className="w-3.5 h-3.5 text-[#DC9666]" aria-hidden="true" />
                          <span className="hidden xl:inline">Light mode</span>
                          <span className="xl:hidden">Light</span>
                        </>
                      ) : (
                        <>
                          <Moon className="w-3.5 h-3.5 text-[#DC9666]" aria-hidden="true" />
                          <span className="hidden xl:inline">Dark mode</span>
                          <span className="xl:hidden">Dark</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AboutSection({ section }: { section: PortfolioSection }) {
  const { settings } = usePortfolio();
  const showHeroPhoto = Boolean(settings.heroShowPhoto);

  const editorialPillars = [
    settings.aboutJourney
      ? { index: '01', title: 'Career Journey', body: settings.aboutJourney }
      : null,
    settings.aboutPhilosophy
      ? { index: '02', title: 'Engineering Philosophy', body: settings.aboutPhilosophy }
      : null,
    settings.aboutInterests
      ? { index: '03', title: 'Technical Focus Areas', body: settings.aboutInterests }
      : null,
    settings.aboutGoals
      ? { index: '04', title: 'Career Objectives', body: settings.aboutGoals }
      : null,
  ].filter((item): item is { index: string; title: string; body: string } => item !== null);

  return (
    <section id="about" className="py-16 sm:py-20 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Editorial Summary Column */}
          <div className="lg:col-span-4">
            <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-4" aria-hidden="true" />

            <h2 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#131A24] dark:text-white [text-wrap:balance]">
              <HighlightSampleText text={section.title} />
            </h2>
            <p className="mt-2.5 text-sm text-[#5E564E] dark:text-slate-400 leading-relaxed">
              <HighlightSampleText text={section.subtitle} />
            </p>

            {settings.aboutRole && (
              <p className="mt-5 text-xs font-semibold tracking-wide text-[#B06F42] dark:text-[#DC9666]">
                <HighlightSampleText text={settings.aboutRole} />
              </p>
            )}

            {!showHeroPhoto && settings.profileImageUrl ? (
              <div className="mt-6 w-56 sm:w-64 lg:w-full lg:max-w-[280px] rounded-2xl border border-[#E7DDD1] dark:border-slate-800 overflow-hidden bg-[#FAF7F2] dark:bg-slate-900 aspect-[4/3]">
                <SafeImage
                  src={settings.profileImageUrl}
                  alt={`${settings.personalName} portrait`}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={settings.personalName}
                />
              </div>
            ) : (
              <dl className="mt-6 pt-5 border-t border-[#EAE0D5] dark:border-slate-800 space-y-3.5 text-xs">
                {settings.location && (
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
                    <dt className="text-[#6B5E53] dark:text-slate-400 shrink-0">Location</dt>
                    <dd className="font-medium sm:text-right text-[#131A24] dark:text-slate-200">
                      <HighlightSampleText text={settings.location} />
                    </dd>
                  </div>
                )}
                {settings.contactEmail && (
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
                    <dt className="text-[#6B5E53] dark:text-slate-400 shrink-0">Direct Mail</dt>
                    <dd className="font-mono sm:text-right text-[#131A24] dark:text-slate-200 break-all">
                      {settings.contactEmail}
                    </dd>
                  </div>
                )}
                {settings.availability && (
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
                    <dt className="text-[#6B5E53] dark:text-slate-400 shrink-0">Availability</dt>
                    <dd className="font-medium sm:text-right text-[#131A24] dark:text-slate-200">
                      <HighlightSampleText text={settings.availability} />
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>

          {/* Right Editorial Narrative & Numbered Monograph Pillars */}
          <div className="lg:col-span-8 space-y-7">
            <p className="text-base sm:text-[17px] text-[#262421] dark:text-slate-200 leading-[1.75]">
              <HighlightSampleText text={settings.aboutBio} />
            </p>

            {editorialPillars.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                {editorialPillars.map((item) => (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/80 dark:bg-slate-900/60 p-6"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-editorial text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] tabular-nums">
                        {item.index}.
                      </span>
                      <h3 className="text-sm font-semibold text-[#131A24] dark:text-slate-100">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                      <HighlightSampleText text={item.body} />
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const SKILL_BAR_STYLES: Record<SkillBarColor, { fill: string; text: string }> = {
  blue: {
    fill: 'bg-[#B06F42] dark:bg-[#DC9666]',
    text: 'text-[#9A5B32] dark:text-[#DC9666]',
  },
  yellow: {
    fill: 'bg-[#B8832E] dark:bg-[#E2AA4F]',
    text: 'text-[#91641D] dark:text-[#E7B866]',
  },
  green: {
    fill: 'bg-[#3B7B63] dark:bg-[#62B595]',
    text: 'text-[#2D644F] dark:text-[#78C7A8]',
  },
  red: {
    fill: 'bg-[#9E4A47] dark:bg-[#E07B77]',
    text: 'text-[#8B3D3A] dark:text-[#EA928E]',
  },
  purple: {
    fill: 'bg-[#6D557E] dark:bg-[#A98EC0]',
    text: 'text-[#5B456B] dark:text-[#B99FD0]',
  },
  indigo: {
    fill: 'bg-[#2B435E] dark:bg-[#7A9CC2]',
    text: 'text-[#223750] dark:text-[#93B4D6]',
  },
};

function renderCapabilityIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('network')) return <Network className="w-5 h-5 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />;
  if (lower.includes('security') || lower.includes('cyber')) return <ShieldCheck className="w-5 h-5 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />;
  if (lower.includes('sysadmin') || lower.includes('support') || lower.includes('server')) return <Server className="w-5 h-5 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />;
  return <Wrench className="w-5 h-5 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />;
}

export function TechnicalCapabilitiesSection({ section }: { section: PortfolioSection }) {
  const { skills } = usePortfolio();

  const capabilityCards = useMemo(() => {
    return [...skills]
      .sort((a, b) => a.order - b.order)
      .filter((sk) => !parseSkillProgress(sk));
  }, [skills]);

  return (
    <section id="skills" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        {section.subtitle && (
          <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
            <HighlightSampleText text={section.subtitle} />
          </p>
        )}

        {capabilityCards.length === 0 ? (
          <p className="mt-6 text-sm text-[#6B5E53] dark:text-slate-400">
            No capability domain cards configured yet. Add Capability Domain items in the Admin CMS.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {capabilityCards.map((card) => {
              const tags = parseSkillTags(card);
              return (
                <article
                  key={card.id}
                  className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F5EAE0] dark:bg-slate-800 border border-[#E4CEBA] dark:border-slate-700 flex items-center justify-center shrink-0">
                        {renderCapabilityIcon(card.name)}
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#131A24] dark:text-white">
                          <HighlightSampleText text={card.name} />
                        </h3>
                        {card.category !== 'Capability Domain' && (
                          <p className="text-xs text-[#6B5E53] dark:text-slate-400">
                            <HighlightSampleText text={card.category} />
                          </p>
                        )}
                      </div>
                    </div>

                    {card.description && (
                      <p className="mt-3 md:min-h-[4rem] text-xs sm:text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                        <HighlightSampleText text={card.description} />
                      </p>
                    )}
                  </div>

                  {tags.length > 0 && (
                    <ul className="mt-5 pt-4 border-t border-[#EAE0D5] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm font-medium text-[#2A2622] dark:text-slate-200">
                      {tags.map((tag, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#B06F42] dark:text-[#DC9666] select-none" aria-hidden="true">—</span>
                          <span><HighlightSampleText text={tag} /></span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function MySkillsSection({ section }: { section: PortfolioSection }) {
  const { skills } = usePortfolio();
  const [activeModalSkill, setActiveModalSkill] = useState<{
    skill: SkillItem;
    percentage: number;
    color: SkillBarColor;
  } | null>(null);

  useEffect(() => {
    if (!activeModalSkill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalSkill(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModalSkill]);

  const progressBars = useMemo(() => {
    const bars: { skill: SkillItem; percentage: number; color: SkillBarColor }[] = [];
    for (const sk of [...skills].sort((a, b) => a.order - b.order)) {
      const progress = parseSkillProgress(sk);
      if (progress) {
        bars.push({ skill: sk, percentage: progress.percentage, color: progress.color });
      }
    }
    return bars;
  }, [skills]);

  return (
    <section id="my-skills" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/80 dark:bg-slate-900/70 p-6 sm:p-8">
          <div className="max-w-2xl">
            <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
              <HighlightSampleText text={section.title} />
            </h2>
            {section.subtitle && (
              <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
                <HighlightSampleText text={section.subtitle} />
              </p>
            )}
          </div>

          {progressBars.length === 0 ? (
            <p className="mt-6 text-sm text-[#6B5E53] dark:text-slate-400">
              No skill progress bars configured yet. Add My Skills items in the Admin CMS.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
              {progressBars.map(({ skill, percentage, color }) => {
                const palette = SKILL_BAR_STYLES[color];
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setActiveModalSkill({ skill, percentage, color })}
                    aria-label={`${skill.name}: ${percentage}% — view skill details`}
                    className="group w-full text-left rounded-xl p-2.5 sm:p-3 hover:bg-white dark:hover:bg-slate-800/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B06F42]"
                  >
                    <div className="flex items-center justify-between gap-4 text-sm font-semibold">
                      <span className="text-[#131A24] dark:text-slate-100 group-hover:text-[#B06F42] dark:group-hover:text-[#DC9666] transition-colors">
                        <HighlightSampleText text={skill.name} />
                      </span>
                      <span className={`font-mono tabular-nums ${palette.text}`}>
                        {percentage}%
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full rounded-full bg-[#E7DDD1] dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${palette.fill}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Skill Detail Modal */}
      {activeModalSkill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
          onClick={() => setActiveModalSkill(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#131A24]/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-900 p-6 sm:p-8 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setActiveModalSkill(null)}
              aria-label="Close skill details"
              className="absolute top-4 right-4 p-2 rounded-lg text-[#5E564E] hover:text-[#131A24] dark:text-slate-400 dark:hover:text-white hover:bg-[#EAE0D5]/60 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <p className="text-xs font-semibold tracking-wide text-[#B06F42] dark:text-[#DC9666]">
              {activeModalSkill.skill.proficiency}
            </p>
            <h3
              id="skill-modal-title"
              className="mt-1 font-editorial text-2xl font-bold text-[#131A24] dark:text-white"
            >
              <HighlightSampleText text={activeModalSkill.skill.name} />
            </h3>

            <div className="mt-5">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-[#4D4740] dark:text-slate-300">Proficiency</span>
                <span className={`font-mono text-lg tabular-nums ${SKILL_BAR_STYLES[activeModalSkill.color].text}`}>
                  {activeModalSkill.percentage}%
                </span>
              </div>
              <div className="mt-2 h-3 w-full rounded-full bg-[#E7DDD1] dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${SKILL_BAR_STYLES[activeModalSkill.color].fill}`}
                  style={{ width: `${activeModalSkill.percentage}%` }}
                />
              </div>
            </div>

            {activeModalSkill.skill.description && (
              <p className="mt-4 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                <HighlightSampleText text={activeModalSkill.skill.description} />
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export const SkillsSection = TechnicalCapabilitiesSection;

export function ExperienceSection({ section }: { section: PortfolioSection }) {
  const { experiences } = usePortfolio();

  return (
    <section id="experience" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        {section.subtitle && (
          <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
            <HighlightSampleText text={section.subtitle} />
          </p>
        )}

        {experiences.length === 0 ? (
          <p className="mt-8 text-sm text-[#6B5E53] dark:text-slate-400">
            Professional experience records will appear here once added through the Admin Panel.
          </p>
        ) : (
          <div className="mt-10 max-w-3xl mx-auto relative pl-8 sm:pl-10 space-y-10 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[#D8CBB8] dark:before:bg-slate-700/80">
            {experiences.map((exp) => (
              <article key={exp.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-8 sm:-left-10 top-1.5 w-3 h-3 rounded-full bg-[#B06F42] dark:bg-[#DC9666] ring-4 ring-[#FAF7F2] dark:ring-[#0B1120]"
                />
                <p className="text-xs sm:text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] tabular-nums">
                  <HighlightSampleText text={formatExperiencePeriod(exp)} />
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#131A24] dark:text-white">
                  <HighlightSampleText text={exp.role} />
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#5E564E] dark:text-slate-400">
                  <HighlightSampleText text={exp.company} />
                  {(exp.employmentType || exp.location) && (
                    <span className="text-xs font-normal text-[#7A6D61] dark:text-slate-500">
                      {' '}· <HighlightSampleText text={[exp.employmentType, exp.location].filter(Boolean).join(' · ')} />
                    </span>
                  )}
                </p>

                {exp.responsibilities.length > 0 && (
                  <div className="mt-2.5 space-y-1.5 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                    {exp.responsibilities.map((r, i) => (
                      <p key={i}><HighlightSampleText text={r} /></p>
                    ))}
                  </div>
                )}

                {exp.environment && (
                  <p className="mt-2.5 text-xs font-mono text-[#6B5E53] dark:text-slate-400">
                    Environment: <HighlightSampleText text={exp.environment} />
                  </p>
                )}

                {exp.contributions.length > 0 && (
                  <ul className="mt-2.5 space-y-1 text-sm text-[#4D4740] dark:text-slate-300 list-disc pl-5">
                    {exp.contributions.map((c, i) => (
                      <li key={i}><HighlightSampleText text={c} /></li>
                    ))}
                  </ul>
                )}

                {exp.achievements.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-[#4D4740] dark:text-slate-300 list-disc pl-5">
                    {exp.achievements.map((a, i) => (
                      <li key={i}><HighlightSampleText text={a} /></li>
                    ))}
                  </ul>
                )}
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
    <section id="projects" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
              <HighlightSampleText text={section.title} />
            </h2>
            <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
              <HighlightSampleText text={section.subtitle} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline whitespace-nowrap shrink-0"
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
              className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/75 dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {project.coverImageUrl && (
                  <div className="aspect-[16/9] border-b border-[#EAE0D5] dark:border-slate-800 bg-[#EFE7DC] dark:bg-slate-800">
                    <SafeImage
                      src={project.coverImageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={project.title}
                    />
                  </div>
                )}
                <div className="p-6">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6B5E53] dark:text-slate-400">
                    <span><HighlightSampleText text={project.category} /></span>
                    {project.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B06F42] dark:text-[#DC9666] font-medium">
                          Featured Case Study
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#131A24] dark:text-white">
                    <HighlightSampleText text={project.title} />
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                    <HighlightSampleText text={project.overview} />
                  </p>
                  <p className="mt-3 text-xs font-mono text-[#6B5E53] dark:text-slate-400">
                    <HighlightSampleText text={project.technologies.slice(0, 5).join(' · ')} />
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/projects/${project.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline"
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

function CertificationBadge({ cert }: { cert: CertificationItem }) {
  const { code } = parseCertificationParts(cert);
  const logoSrc = resolveCertificationLogo(cert);

  if (logoSrc) {
    const isBundledMikrotikLogo =
      logoSrc === '/assets/aistudio/mtcipv6e-logo_dc894bc4.png' ||
      logoSrc === '/assets/aistudio/mtcre-logo_3c126139.png' ||
      logoSrc === '/assets/aistudio/mtcna-logo_7e8d5411.png';
    const isAspireLogo = logoSrc === '/assets/aistudio/image_148ae393.png';
    const isHexBadge =
      logoSrc === '/assets/aistudio/ocna-rs-badge.png' ||
      logoSrc === '/assets/aistudio/vigi-vcsa-badge.png';
    return (
      <div
        className={`w-24 h-20 rounded-xl border border-[#EAE0D5] dark:border-slate-700 overflow-hidden flex items-center justify-center ${
          isAspireLogo ? 'bg-[#F3ECD9] p-2' : isHexBadge ? 'bg-white p-1' : 'bg-white p-1.5'
        }`}
      >
        <SafeImage
          src={logoSrc}
          alt={`${code} logo`}
          className={`w-full h-full object-contain ${isBundledMikrotikLogo ? 'scale-[1.75]' : ''}`}
          fallbackTitle={code}
        />
      </div>
    );
  }

  const upper = `${code} ${cert.issuer}`.toUpperCase();
  if (upper.includes('MIKROTIK') || upper.includes('MTC')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
          MikroTik
        </span>
        <span className="mt-0.5 font-mono text-xs font-bold text-[#131A24] dark:text-white">
          {code.replace(/^MTC/, '') || 'CERT'}
        </span>
      </div>
    );
  }

  if (upper.includes('OMADA') || upper.includes('OCNA')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
          Omada
        </span>
        <span className="mt-0.5 font-mono text-xs font-bold text-[#131A24] dark:text-white">
          OCNA
        </span>
      </div>
    );
  }

  if (upper.includes('VIGI') || upper.includes('VCSA')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
          VIGI
        </span>
        <span className="mt-0.5 font-mono text-xs font-bold text-[#131A24] dark:text-white">
          VCSA
        </span>
      </div>
    );
  }

  if (upper.includes('APNIC')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
          APNIC
        </span>
        <span className="mt-0.5 font-mono text-xs font-bold text-[#131A24] dark:text-white">
          IRM
        </span>
      </div>
    );
  }

  if (upper.includes('ASPIRE')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold tracking-wider uppercase text-[#B06F42] dark:text-[#DC9666]">
          Aspire
        </span>
        <span className="mt-0.5 font-mono text-xs font-bold text-[#131A24] dark:text-white">
          LEAD
        </span>
      </div>
    );
  }

  if (upper.includes('SECURITY')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex items-center justify-center">
        <ShieldCheck className="w-7 h-7 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />
      </div>
    );
  }

  if (upper.includes('RHCSA') || upper.includes('LINUX') || upper.includes('RED HAT')) {
    return (
      <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex items-center justify-center">
        <Terminal className="w-7 h-7 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-16 h-16 rounded-xl border border-[#E4CEBA] dark:border-slate-700 bg-[#F5EAE0] dark:bg-slate-800 flex items-center justify-center">
      <Award className="w-7 h-7 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />
    </div>
  );
}

function CertificationCard({ cert }: { cert: CertificationItem }) {
  const { code, fullTitle } = parseCertificationParts(cert);

  return (
    <article className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/80 dark:bg-slate-900 p-6 flex flex-col items-center text-center">
      <CertificationBadge cert={cert} />
      <h3 className="mt-4 font-display text-lg font-bold text-[#131A24] dark:text-white">
        <HighlightSampleText text={code} />
      </h3>
      <p className="mt-1 text-sm text-[#4D4740] dark:text-slate-300 leading-snug">
        <HighlightSampleText text={fullTitle || cert.issuer} />
      </p>
      {cert.credentialId && (
        <p className="mt-2.5 text-xs font-mono text-[#B06F42] dark:text-[#DC9666] tabular-nums">
          ID: <HighlightSampleText text={cert.credentialId} />
        </p>
      )}
      {isSafeExternalUrl(cert.verificationUrl) && (
        <a
          href={cert.verificationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#131A24] dark:text-[#DC9666] hover:text-[#B06F42] hover:underline"
        >
          <span>Verify Credential</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      )}
    </article>
  );
}

export function CertificationsSection({ section }: { section: PortfolioSection }) {
  const { certifications } = usePortfolio();
  const [showAllModal, setShowAllModal] = useState(false);

  useEffect(() => {
    if (!showAllModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAllModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAllModal]);

  const sortedCerts = useMemo(
    () => [...certifications].sort((a, b) => a.order - b.order),
    [certifications]
  );

  const formalCerts = useMemo(
    () => sortedCerts.filter((c) => c.kind === 'certification'),
    [sortedCerts]
  );

  const primaryCerts = formalCerts.length > 0 ? formalCerts.slice(0, 3) : sortedCerts.slice(0, 3);
  const hasMoreCerts = sortedCerts.length > primaryCerts.length;

  return (
    <section id="certifications" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        {section.subtitle && (
          <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
            <HighlightSampleText text={section.subtitle} />
          </p>
        )}

        {sortedCerts.length === 0 ? (
          <p className="mt-8 text-sm text-[#6B5E53] dark:text-slate-400">
            Certifications will appear here once added through the Admin Panel.
          </p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {primaryCerts.map((cert) => (
                <CertificationCard key={cert.id} cert={cert} />
              ))}
            </div>

            {hasMoreCerts && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllModal(true)}
                  className="inline-flex items-center gap-3 px-6 py-3 rounded-full border border-[#CFC4B6] dark:border-slate-700 bg-[#FAF7F2] dark:bg-slate-900 hover:border-[#B06F42] dark:hover:border-[#DC9666] text-sm font-semibold text-[#131A24] dark:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B06F42]"
                >
                  <span className="w-7 h-7 rounded-full bg-[#131A24] dark:bg-[#B06F42] text-[#FAF7F2] flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>View More</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* All Certifications Modal */}
      {showAllModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-certs-modal-title"
          onClick={() => setShowAllModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#131A24]/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-950 p-6 sm:p-8 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setShowAllModal(false)}
              aria-label="Close all certifications"
              className="absolute top-4 right-4 p-2 rounded-lg text-[#5E564E] hover:text-[#131A24] dark:text-slate-400 dark:hover:text-white hover:bg-[#FAF7F2] dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <h3
              id="all-certs-modal-title"
              className="font-editorial text-2xl font-bold text-center text-[#131A24] dark:text-white"
            >
              All Certifications
            </h3>
            <p className="mt-1 text-xs text-center text-[#6B5E53] dark:text-slate-400">
              Complete credential and technical certification roster
            </p>

            <div className="mt-6 max-h-[65vh] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedCerts.map((cert) => (
                <CertificationCard key={cert.id} cert={cert} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function CoursesSection({ section }: { section: PortfolioSection }) {
  const { courses } = usePortfolio();

  const sortedCourses = useMemo(
    () => [...courses].sort((a, b) => a.order - b.order),
    [courses]
  );

  return (
    <section id="courses" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        {section.subtitle && (
          <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
            <HighlightSampleText text={section.subtitle} />
          </p>
        )}

        {sortedCourses.length === 0 ? (
          <p className="mt-8 text-sm text-[#6B5E53] dark:text-slate-400">
            Professional courses will appear here once added through the Admin CMS.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedCourses.map((course) => (
              <article
                key={course.id}
                className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B5E53] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#B06F42] dark:text-[#DC9666]">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <HighlightSampleText text={course.provider} />
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        <HighlightSampleText text={course.period} />
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#131A24] dark:text-white leading-snug">
                    <HighlightSampleText text={course.title} />
                  </h3>
                  <p className="mt-2 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                    <HighlightSampleText text={course.description} />
                  </p>
                </div>

                {(course.credentialId || isSafeExternalUrl(course.verificationUrl)) && (
                  <div className="mt-4 pt-3.5 border-t border-[#F0E7DC] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    {course.credentialId ? (
                      <span className="text-xs font-mono text-[#B06F42] dark:text-[#DC9666] tabular-nums">
                        ID: <HighlightSampleText text={course.credentialId} />
                      </span>
                    ) : (
                      <span />
                    )}
                    {isSafeExternalUrl(course.verificationUrl) && (
                      <a
                        href={course.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#131A24] dark:text-[#DC9666] hover:text-[#B06F42] hover:underline"
                      >
                        <span>Verify Course</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function EducationSection({ section }: { section: PortfolioSection }) {
  const { education } = usePortfolio();

  return (
    <section id="education" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        {section.subtitle && (
          <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
            <HighlightSampleText text={section.subtitle} />
          </p>
        )}

        {education.length === 0 ? (
          <p className="mt-8 text-sm text-[#6B5E53] dark:text-slate-400">
            Education records will appear here once added through the Admin Panel.
          </p>
        ) : (
          <div className="mt-10 max-w-3xl mx-auto relative pl-8 sm:pl-10 space-y-10 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[#D8CBB8] dark:before:bg-slate-700/80">
            {education.map((edu) => (
              <article key={edu.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-8 sm:-left-10 top-1.5 w-3 h-3 rounded-full bg-[#B06F42] dark:bg-[#DC9666] ring-4 ring-white dark:ring-[#0F172A]"
                />
                <p className="text-xs sm:text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] tabular-nums">
                  <HighlightSampleText text={edu.period} />
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#131A24] dark:text-white">
                  <HighlightSampleText text={edu.degree} />
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#5E564E] dark:text-slate-400">
                  <HighlightSampleText text={edu.institution} />
                  {edu.department && (
                    <span className="text-xs font-normal text-[#7A6D61] dark:text-slate-500">
                      {' '}· <HighlightSampleText text={edu.department} />
                    </span>
                  )}
                </p>
                {edu.academicProjects && (
                  <p className="mt-2.5 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                    <HighlightSampleText text={edu.academicProjects} />
                  </p>
                )}
                {edu.coursework.length > 0 && (
                  <p className="mt-2 text-xs text-[#6B5E53] dark:text-slate-400 leading-relaxed">
                    Coursework: <HighlightSampleText text={edu.coursework.join(' · ')} />
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function AchievementsSection({ section }: { section: PortfolioSection }) {
  const { achievements } = usePortfolio();

  return (
    <section id="achievements" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
          <HighlightSampleText text={section.title} />
        </h2>
        <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
          <HighlightSampleText text={section.subtitle} />
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.map((ach) => (
            <article
              key={ach.id}
              className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6B5E53] dark:text-slate-400">
                <span className="font-medium text-[#B06F42] dark:text-[#DC9666]">
                  <HighlightSampleText text={ach.category} />
                </span>
                {ach.organization && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span><HighlightSampleText text={ach.organization} /></span>
                  </>
                )}
                {ach.date && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono"><HighlightSampleText text={ach.date} /></span>
                  </>
                )}
              </p>
              <h3 className="mt-1.5 font-display text-base font-semibold text-[#131A24] dark:text-white">
                <HighlightSampleText text={ach.title} />
              </h3>
              {ach.description && (
                <p className="mt-2 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                  <HighlightSampleText text={ach.description} />
                </p>
              )}
              {isSafeExternalUrl(ach.linkUrl) && (
                <a
                  href={ach.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline"
                >
                  <span>Reference Link</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedBlogSection({ section }: { section: PortfolioSection }) {
  const { blogPosts, testimonials, navigate } = usePortfolio();
  const visiblePosts = blogPosts.filter((p) => p.isPublished).slice(0, 3);
  const visibleTestimonials = testimonials.filter((t) => t.isPublished);

  return (
    <section id="blog" className="py-16 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
              <HighlightSampleText text={section.title} />
            </h2>
            <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
              <HighlightSampleText text={section.subtitle} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View All Articles</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="min-w-0 rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between"
            >
              <div>
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6B5E53] dark:text-slate-400">
                  <span><HighlightSampleText text={post.category} /></span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
                </p>
                <h3 className="mt-2 font-display text-base font-semibold text-[#131A24] dark:text-white leading-snug">
                  <HighlightSampleText text={post.title} />
                </h3>
                <p className="mt-2.5 text-sm text-[#4D4740] dark:text-slate-300 leading-relaxed">
                  <HighlightSampleText text={post.excerpt} />
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F0E7DC] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigate(`/blog/${post.slug}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B06F42] dark:text-[#DC9666] hover:underline"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {visibleTestimonials.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#EAE0D5] dark:border-slate-800">
            <h3 className="font-editorial text-lg font-semibold text-[#131A24] dark:text-white">
              Colleague &amp; Leadership Endorsements
            </h3>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleTestimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
                >
                  <p className="text-sm text-[#3A3530] dark:text-slate-200 leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 text-xs text-[#6B5E53] dark:text-slate-400">
                    <span className="font-semibold text-[#131A24] dark:text-slate-100">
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
  const { openContactMailModal } = usePortfolio();
  return (
    <section id="resume" className="py-14 border-b border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2]/80 dark:bg-slate-900 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="w-8 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3" aria-hidden="true" />
            <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-bold text-[#131A24] dark:text-white">
              <HighlightSampleText text={section.title} />
            </h2>
            <p className="mt-1.5 text-sm text-[#5E564E] dark:text-slate-300 max-w-2xl">
              <HighlightSampleText text={section.subtitle} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openContactMailModal}
              aria-label="Contact through Mail"
              title="Contact through Mail"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#CFC4B6] dark:border-slate-700 text-[#131A24] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 hover:border-[#B06F42] dark:hover:border-[#DC9666] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B06F42]"
            >
              <Eye className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ section }: { section: PortfolioSection }) {
  const { settings, viewOptions } = usePortfolio();
  const { showDetails, showForm } = viewOptions.pages.contact;

  if (!showDetails && !showForm) {
    return null;
  }

  const isSplit = showDetails && showForm;

  const detailsBlock = (
    <div
      className={
        isSplit
          ? 'lg:col-span-5'
          : 'w-full rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10'
      }
    >
      <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-3.5" aria-hidden="true" />
      <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
        <HighlightSampleText text={section.title} />
      </h2>
      <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400 leading-relaxed">
        <HighlightSampleText text={section.subtitle} />
      </p>

      <dl className="mt-8 space-y-4 text-sm border-t border-[#EAE0D5] dark:border-slate-800 pt-6">
        <div>
          <dt className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">Email</dt>
          <dd className="mt-1 font-medium text-[#131A24] dark:text-slate-100">
            <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#B06F42] dark:hover:text-[#DC9666] hover:underline">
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
          <dt className="text-xs font-medium text-[#6B5E53] dark:text-slate-400">Availability</dt>
          <dd className="mt-1 text-[#B06F42] dark:text-[#DC9666] font-medium">
            <HighlightSampleText text={settings.availability} />
          </dd>
        </div>
        <div className="flex items-center gap-4 pt-2">
          {isSafeExternalUrl(settings.linkedinUrl) && (
            <a
              href={settings.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#131A24] dark:text-slate-200 hover:text-[#B06F42] dark:hover:text-[#DC9666]"
            >
              LinkedIn Profile ↗
            </a>
          )}
          {isSafeExternalUrl(settings.githubUrl) && (
            <a
              href={settings.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#131A24] dark:text-slate-200 hover:text-[#B06F42] dark:hover:text-[#DC9666]"
            >
              GitHub Profile ↗
            </a>
          )}
        </div>
      </dl>
    </div>
  );

  const formBlock = (
    <div className={isSplit ? 'lg:col-span-7' : 'w-full'}>
      {!showDetails && (
        <div className="mb-6 text-center">
          <div className="w-10 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mx-auto mb-3.5" aria-hidden="true" />
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#131A24] dark:text-white">
            <HighlightSampleText text={section.title} />
          </h2>
          {section.subtitle && (
            <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400 leading-relaxed">
              <HighlightSampleText text={section.subtitle} />
            </p>
          )}
        </div>
      )}
      <ContactFormCard surface="white" />
    </div>
  );

  return (
    <section id="contact" className="py-16 bg-[#FAF7F2] dark:bg-[#0B1120]">
      {isSplit ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {detailsBlock}
          {formBlock}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 flex flex-col items-center">
          {showDetails ? detailsBlock : formBlock}
        </div>
      )}
    </section>
  );
}
