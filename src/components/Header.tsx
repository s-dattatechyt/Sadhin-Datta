import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Header() {
  const { settings, currentPath, navigate, downloadDefaultCv } = usePortfolio();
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
    { label: 'Technical Case Studies', href: '/projects' },
    { label: 'Knowledge Hub', href: '/#blog' },
    { label: 'Articles', href: '/blog' },
  ];

  const isStudiesActive =
    currentPath.startsWith('/projects') || currentPath.startsWith('/blog');

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setStudiesOpen(false);
    navigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          {settings.siteName}
        </a>

        {/* Zone 2: Concise single-line navigation links + Technical Knowledge Studies dropdown */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          <a
            href="/#about"
            onClick={(e) => handleLinkClick(e, '/#about')}
            className="text-sm font-medium whitespace-nowrap shrink-0 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors hover:underline underline-offset-4"
          >
            About
          </a>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={studiesOpen}
              aria-haspopup="menu"
              onClick={() => setStudiesOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
                isStudiesActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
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
                className="absolute left-0 mt-2 w-60 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-1.5 shadow-lg z-50"
              >
                {studySubItems.map((sub) => {
                  const active =
                    sub.href !== '/#blog' && currentPath.startsWith(sub.href);
                  return (
                    <a
                      key={sub.href}
                      role="menuitem"
                      href={sub.href}
                      onClick={(e) => handleLinkClick(e, sub.href)}
                      className={`block px-4 py-2 text-sm transition-colors ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sub.label}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="/resume"
            onClick={(e) => handleLinkClick(e, '/resume')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
              currentPath.startsWith('/resume')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Resume
          </a>

          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
              currentPath.startsWith('/contact')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCvDownload}
            disabled={downloading}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {downloading ? 'Preparing CV...' : settings.heroPrimaryCtaLabel || 'Download CV'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-4 space-y-1.5">
          <a
            href="/#about"
            onClick={(e) => handleLinkClick(e, '/#about')}
            className="block py-2.5 px-3 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            About
          </a>

          <div className="rounded-lg border border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => setMobileStudiesOpen((prev) => !prev)}
              aria-expanded={mobileStudiesOpen}
              className="w-full flex items-center justify-between py-2.5 px-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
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
                    key={sub.href}
                    href={sub.href}
                    onClick={(e) => handleLinkClick(e, sub.href)}
                    className="block py-2 px-3 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {sub.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="/resume"
            onClick={(e) => handleLinkClick(e, '/resume')}
            className="block py-2.5 px-3 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Resume
          </a>

          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className="block py-2.5 px-3 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              handleCvDownload();
            }}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {settings.heroPrimaryCtaLabel || 'Download CV'}
          </button>
        </div>
      )}
    </header>
  );
}
