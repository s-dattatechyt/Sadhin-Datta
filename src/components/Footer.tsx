import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  DEFAULT_FOOTER_TEXT,
  isSafeExternalUrl,
  LEGACY_FOOTER_TEXT,
} from '../utils/portfolioLogic';
import { HighlightSampleText } from './HighlightSampleText';

export function Footer() {
  const {
    settings,
    viewOptions,
    theme,
    toggleTheme,
    navigate,
    openContactMailModal,
  } = usePortfolio();
  const { footer, pages } = viewOptions;

  const displayFooterText =
    settings.footerText === LEGACY_FOOTER_TEXT
      ? DEFAULT_FOOTER_TEXT
      : settings.footerText
          .replace(/\s*&\s*Portfolio\.?$/i, '')
          .replace(/\bPortfolio\.?$/i, '')
          .trim() || DEFAULT_FOOTER_TEXT;

  return (
    <footer className="border-t border-[#263142] dark:border-slate-800 bg-[#131A24] dark:bg-[#080D1A] text-[#FAF7F2] no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <p className="font-editorial text-base font-bold text-[#FAF7F2]">
              <HighlightSampleText text={settings.personalName} />
              <span className="text-[#B06F42]">.</span>
            </p>
            <p className="mt-1 text-xs text-[#BDB3A8] dark:text-slate-400 max-w-md">
              <HighlightSampleText text={displayFooterText} />
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-5 gap-y-3 text-xs text-[#FAF7F2]/90 dark:text-slate-300">
            {footer.showNavLinks && (
              <>
                {pages.gallery.enabled && (
                  <a
                    href="/gallery"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/gallery');
                    }}
                    className="hover:text-[#DC9666] transition-colors"
                  >
                    Gallery
                  </a>
                )}
                {pages.resume.enabled && (
                  <a
                    href="/resume"
                    onClick={(e) => {
                      e.preventDefault();
                      openContactMailModal();
                    }}
                    className="hover:text-[#DC9666] transition-colors"
                  >
                    Resume / CV
                  </a>
                )}
              </>
            )}
            {footer.showSocialLinks && isSafeExternalUrl(settings.linkedinUrl) && (
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DC9666] transition-colors"
              >
                LinkedIn
              </a>
            )}
            {footer.showSocialLinks && isSafeExternalUrl(settings.githubUrl) && (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DC9666] transition-colors"
              >
                GitHub
              </a>
            )}
            {footer.showAdminLink && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                className="text-[#FAF7F2] hover:text-[#DC9666] transition-colors font-medium"
              >
                CMS
              </a>
            )}
            {footer.showThemeToggle && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#DC9666]" aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#DC9666]" aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 pb-4 border-b border-white/10 text-center">
          <p className="text-xs text-[#D6CEC4] dark:text-slate-400">
            Developed by SADHIN
          </p>
          {footer.showSocialLinks && (
            <div className="mt-3.5 flex items-center justify-center gap-5">
              <a
                href={isSafeExternalUrl(settings.linkedinUrl) ? settings.linkedinUrl : 'https://linkedin.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="text-[#C8BFB5] hover:text-[#FAF7F2] dark:text-slate-400 dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68zm1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={isSafeExternalUrl(settings.githubUrl) ? settings.githubUrl : 'https://github.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="text-[#C8BFB5] hover:text-[#FAF7F2] dark:text-slate-400 dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                title="X"
                className="text-[#C8BFB5] hover:text-[#FAF7F2] dark:text-slate-400 dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
