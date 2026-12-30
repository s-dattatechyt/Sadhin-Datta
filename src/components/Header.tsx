import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeExternalUrl } from '../utils/portfolioLogic';

export function Header() {
  const {
    settings,
    viewOptions,
    currentPath,
    navigate,
    downloadDefaultCv,
    openContactMailModal,
  } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [studiesOpen, setStudiesOpen] = useState(false);
  const [mobileStudiesOpen, setMobileStudiesOpen] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setStudiesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStudiesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleCvDownload = async () => {
    setDownloading(true);
    try {
      await downloadDefaultCv();
    } finally {
      setDownloading(false);
    }
  };

  const studySubItems = [
    ...(viewOptions.nav.showCaseStudies && viewOptions.pages.projects.enabled
      ? [{ label: 'Technical Case Studies', href: '/projects', key: 'case-studies' }]
      : []),
    ...(viewOptions.nav.showKnowledgeHub && viewOptions.pages.blog.enabled
      ? [{ label: 'Knowledge Hub', href: '/blog', key: 'knowledge-hub' }]
      : []),
    ...(viewOptions.nav.showArticles && viewOptions.pages.blog.enabled
      ? [{ label: 'Articles', href: '/blog', key: 'articles' }]
      : []),
    ...(viewOptions.nav.showLabs && viewOptions.pages.labs.enabled
      ? [{ label: 'Networking LABs', href: '/labs', key: 'networking-labs' }]
      : []),
  ];

  const showStudiesMenu = viewOptions.nav.showStudies && studySubItems.length > 0;
  const showGalleryLink = viewOptions.nav.showGallery && viewOptions.pages.gallery.enabled;
  const showResumeLink = viewOptions.nav.showResume && viewOptions.pages.resume.enabled;
  const showContactLink = viewOptions.nav.showContact && viewOptions.pages.contact.enabled;
  const noticeBanner = (settings.sampleModeNotice || '').trim();
  const hasBrandLogo = isSafeExternalUrl(settings.logoUrl);
  const normalizedSiteName = (settings.siteName || '').trim();
  const useEditorialMonogram = !hasBrandLogo && normalizedSiteName.toLowerCase() === 'sadhin datta';

  const normalizedPath = currentPath.replace(/\/+$/, '') || '/';
  const isHomeActive = normalizedPath === '/';
  const isStudiesActive =
    normalizedPath.startsWith('/projects') ||
    normalizedPath.startsWith('/blog') ||
    normalizedPath.startsWith('/labs');

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setStudiesOpen(false);
    if (href === '/resume') {
      openContactMailModal();
      return;
    }
    navigate(href);
  };

  const navLinkClass = (active: boolean) =>
    `text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
      active
        ? 'text-[#131A24] dark:text-white border-b-2 border-[#B06F42] dark:border-[#DC9666]'
        : 'text-[#4D4740] dark:text-slate-300 hover:text-[#131A24] dark:hover:text-white'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 bg-[#FAF7F2]/95 dark:bg-[#0B1120]/95 backdrop-blur-sm no-print ${
        isHomeActive
          ? 'border-b border-[#EAE0D5]/60 dark:border-slate-800/70'
          : 'border-b border-[#EAE0D5] dark:border-slate-800'
      }`}
    >
      {noticeBanner && (
        <div className="border-b border-[#EAE0D5] dark:border-slate-800 bg-[#F3ECE2] dark:bg-slate-900 text-[#433E38] dark:text-slate-200 text-xs font-medium px-4 py-1.5 text-center">
          {noticeBanner}
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
        {/* Zone 1: Single-line Brand Wordmark / Editorial Monogram */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-label={normalizedSiteName || 'Home'}
          title={normalizedSiteName || 'Home'}
          className="inline-flex items-center gap-2.5 font-editorial text-2xl font-bold tracking-tight text-[#131A24] dark:text-white whitespace-nowrap shrink-0"
        >
          {hasBrandLogo && (
            <img
              src={settings.logoUrl}
              alt={`${settings.siteName} logo`}
              className="h-6 w-auto rounded object-contain"
              referrerPolicy="no-referrer"
            />
          )}
          {useEditorialMonogram ? (
            <span>
              SD<span className="text-[#B06F42] dark:text-[#DC9666]">.</span>
            </span>
          ) : (
            <span className="text-lg sm:text-xl">{settings.siteName}</span>
          )}
        </a>

        {/* Zone 2: Concise single-line navigation links + Technical Knowledge Studies dropdown */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className={navLinkClass(isHomeActive)}
          >
            Home
          </a>

          {viewOptions.nav.showAbout && (
            <a
              href="/#about"
              onClick={(e) => handleLinkClick(e, '/#about')}
              className={navLinkClass(false)}
            >
              About
            </a>
          )}

          {showStudiesMenu && (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={studiesOpen}
                aria-haspopup="menu"
                onClick={() => setStudiesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 pb-0.5 text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isStudiesActive
                    ? 'text-[#131A24] dark:text-white border-b-2 border-[#B06F42] dark:border-[#DC9666]'
                    : 'text-[#4D4740] dark:text-slate-300 hover:text-[#131A24] dark:hover:text-white'
                }`}
              >
                <span>Technical Knowledge Studies</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${studiesOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {studiesOpen && (
                <div
                  role="menu"
                  aria-label="Technical Knowledge Studies suboptions"
                  className="absolute left-0 mt-2.5 w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-[#EAE0D5] dark:border-slate-800 bg-white dark:bg-slate-900 py-1.5 shadow-lg z-50"
                >
                  {studySubItems.map((sub) => {
                    const active = normalizedPath.startsWith(sub.href);
                    return (
                      <a
                        key={sub.key}
                        role="menuitem"
                        href={sub.href}
                        onClick={(e) => handleLinkClick(e, sub.href)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-[#FAF7F2] dark:bg-slate-800 text-[#B06F42] dark:text-[#DC9666] font-semibold'
                            : 'text-[#2F2C28] dark:text-slate-200 hover:bg-[#FAF7F2] dark:hover:bg-slate-800'
                        }`}
                      >
                        {sub.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {showGalleryLink && (
            <a
              href="/gallery"
              onClick={(e) => handleLinkClick(e, '/gallery')}
              className={navLinkClass(normalizedPath.startsWith('/gallery'))}
            >
              Gallery
            </a>
          )}

          {showResumeLink && (
            <a
              href="/resume"
              onClick={(e) => handleLinkClick(e, '/resume')}
              className={navLinkClass(normalizedPath.startsWith('/resume'))}
            >
              Resume
            </a>
          )}

          {showContactLink && (
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className={navLinkClass(normalizedPath.startsWith('/contact'))}
            >
              Get in touch
            </a>
          )}
        </nav>

        {/* Zone 3: Primary Pill CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {viewOptions.nav.showCvButton && (
            <button
              type="button"
              onClick={handleCvDownload}
              disabled={downloading}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 lg:px-5 py-2 lg:py-2.5 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B06F42] disabled:opacity-60"
            >
              <span>{downloading ? 'Preparing CV...' : settings.heroPrimaryCtaLabel || 'Download CV'}</span>
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#DFD4C6] dark:border-slate-800 text-[#131A24] dark:text-slate-200 hover:bg-[#F3ECE2] dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-[#0B1120] px-4 sm:px-6 py-4 space-y-1.5">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#131A24] dark:text-slate-200 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
          >
            Home
          </a>

          {viewOptions.nav.showAbout && (
            <a
              href="/#about"
              onClick={(e) => handleLinkClick(e, '/#about')}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#131A24] dark:text-slate-200 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
            >
              About
            </a>
          )}

          {showStudiesMenu && (
            <div className="rounded-lg border border-[#EAE0D5] dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => setMobileStudiesOpen((prev) => !prev)}
                aria-expanded={mobileStudiesOpen}
                className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-medium text-[#131A24] dark:text-slate-100 hover:bg-[#F1E9DD] dark:hover:bg-slate-800 rounded-lg"
              >
                <span>Technical Knowledge Studies</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${mobileStudiesOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {mobileStudiesOpen && (
                <div className="pl-4 pb-2 space-y-1">
                  {studySubItems.map((sub) => (
                    <a
                      key={sub.key}
                      href={sub.href}
                      onClick={(e) => handleLinkClick(e, sub.href)}
                      className="block py-2 px-3 rounded-lg text-sm text-[#4D4740] dark:text-slate-300 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
                    >
                      {sub.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {showGalleryLink && (
            <a
              href="/gallery"
              onClick={(e) => handleLinkClick(e, '/gallery')}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#131A24] dark:text-slate-200 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
            >
              Gallery
            </a>
          )}

          {showResumeLink && (
            <a
              href="/resume"
              onClick={(e) => handleLinkClick(e, '/resume')}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#131A24] dark:text-slate-200 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
            >
              Resume
            </a>
          )}

          {showContactLink && (
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#131A24] dark:text-slate-200 hover:bg-[#F1E9DD] dark:hover:bg-slate-800"
            >
              Get in touch
            </a>
          )}

          {viewOptions.nav.showCvButton && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleCvDownload();
              }}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] dark:bg-[#B06F42] dark:text-white"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              {settings.heroPrimaryCtaLabel || 'Download CV'}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
