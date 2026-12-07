import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isSafeExternalUrl } from '../utils/portfolioLogic';

export function Footer() {
  const { settings, theme, toggleTheme, navigate } = usePortfolio();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {settings.personalName}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
              {settings.footerText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <a
              href="/projects"
              onClick={(e) => {
                e.preventDefault();
                navigate('/projects');
              }}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Case Studies
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                navigate('/blog');
              }}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Knowledge Hub
            </a>
            <a
              href="/resume"
              onClick={(e) => {
                e.preventDefault();
                navigate('/resume');
              }}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Resume / CV
            </a>
            {isSafeExternalUrl(settings.linkedinUrl) && (
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                LinkedIn
              </a>
            )}
            {isSafeExternalUrl(settings.githubUrl) && (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                GitHub
              </a>
            )}
            <a
              href="/sitemap.xml"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Sitemap
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
            >
              Admin CMS
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
