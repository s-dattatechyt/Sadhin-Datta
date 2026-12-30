import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, Copy, Mail, X } from 'lucide-react';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { usePortfolio } from '../context/PortfolioContext';
import { ContactFormCard } from './ContactFormCard';

export function ContactMailModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { settings } = usePortfolio();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!open) return null;

  const email = (settings.contactEmail || '').trim();

  const handleCopyEmail = async () => {
    if (!email) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-mail-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131A24]/75 backdrop-blur-sm p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-[#EAE0D5] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-950 shadow-2xl"
      >
        {/* Fixed Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-8 pt-5 sm:pt-6 pb-4 border-b border-[#E7DDD1] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-950 shrink-0">
          <div className="min-w-0">
            <div className="w-8 h-0.5 bg-[#B06F42] dark:bg-[#DC9666] mb-2.5" aria-hidden="true" />
            <h3
              id="contact-mail-modal-title"
              className="font-editorial text-2xl sm:text-[1.75rem] font-bold text-[#131A24] dark:text-white leading-tight"
            >
              Contact through Mail
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5E564E] dark:text-slate-400">
              Reach out directly by email or scroll down to send a message
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Contact through Mail"
            className="shrink-0 p-2 rounded-lg text-[#5E564E] hover:text-[#131A24] dark:text-slate-400 dark:hover:text-white hover:bg-[#EAE0D5]/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body: Email Address + Contact Form */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8 pt-6 pb-8 space-y-6">
          {/* Direct Email Card */}
          <div className="rounded-2xl border border-[#E7DDD1] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-[#B06F42] dark:text-[#DC9666]">
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Email Address</span>
            </div>

            {email ? (
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <a
                  href={`mailto:${email}`}
                  className="font-mono text-base sm:text-lg font-semibold text-[#131A24] dark:text-white hover:text-[#B06F42] dark:hover:text-[#DC9666] hover:underline break-all"
                >
                  {email}
                </a>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full border border-[#CFC4B6] dark:border-slate-700 text-[#131A24] dark:text-slate-100 hover:bg-[#FAF7F2] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Mail</span>
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#5E564E] dark:text-slate-400">
                No email address is configured yet.
              </p>
            )}

            <div className="mt-4 pt-4 border-t border-[#F0E7DC] dark:border-slate-800 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-xs text-[#6B5E53] dark:text-slate-400">
              {(settings.location || settings.availability) && (
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-3 gap-y-1">
                  {settings.location && <span>{settings.location}</span>}
                  {settings.location && settings.availability && (
                    <span className="hidden sm:inline" aria-hidden="true">·</span>
                  )}
                  {settings.availability && (
                    <span className="font-medium text-[#B06F42] dark:text-[#DC9666]">
                      {settings.availability}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={isSafeExternalUrl(settings.linkedinUrl) ? settings.linkedinUrl : 'https://linkedin.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex items-center gap-1.5 font-medium text-[#4D4740] hover:text-[#B06F42] dark:text-slate-300 dark:hover:text-[#DC9666] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68zm1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>
                <a
                  href={isSafeExternalUrl(settings.githubUrl) ? settings.githubUrl : 'https://github.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex items-center gap-1.5 font-medium text-[#4D4740] hover:text-[#B06F42] dark:text-slate-300 dark:hover:text-[#DC9666] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
                    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                  </svg>
                  <span>GitHub</span>
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="inline-flex items-center gap-1.5 font-medium text-[#4D4740] hover:text-[#B06F42] dark:text-slate-300 dark:hover:text-[#DC9666] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X</span>
                </a>
              </div>
            </div>
          </div>

          {/* Scroll Cue */}
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#6B5E53] dark:text-slate-400">
            <span className="h-px flex-1 bg-[#E7DDD1] dark:bg-slate-800" aria-hidden="true" />
            <span className="inline-flex items-center gap-1 shrink-0">
              <ChevronDown className="w-3.5 h-3.5 text-[#B06F42] dark:text-[#DC9666]" aria-hidden="true" />
              <span>Send a Message</span>
            </span>
            <span className="h-px flex-1 bg-[#E7DDD1] dark:bg-slate-800" aria-hidden="true" />
          </div>

          {/* Shared Contact Form from Contact Page */}
          <ContactFormCard surface="white" idPrefix="mail-modal-contact" />
        </div>
      </div>
    </div>
  );
}
