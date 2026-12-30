import React, { useId, useState } from 'react';
import { z } from 'zod';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  company: z.string().trim().max(120).optional(),
  subject: z.string().trim().min(2, 'Please enter a subject.').max(180),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});

export function ContactFormCard({
  surface = 'cream',
  idPrefix,
}: {
  surface?: 'cream' | 'white';
  idPrefix?: string;
}) {
  const reactId = useId();
  const fieldPrefix = idPrefix || `contact-${reactId}`;
  const { submitContactForm } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    // Silent honeypot spam trap
    if (honeypot.trim().length > 0) {
      setStatus({ type: 'success', text: 'Your inquiry has been received.' });
      return;
    }

    const parsed = contactSchema.safeParse({ name, email, company, subject, message });
    if (!parsed.success) {
      setStatus({
        type: 'error',
        text: parsed.error.issues[0]?.message || 'Please check the required fields.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitContactForm(parsed.data);
      setStatus({
        type: 'success',
        text: 'Thank you. Your message has been stored and will be reviewed shortly.',
      });
      setName('');
      setEmail('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus({
        type: 'error',
        text: 'Unable to submit your message right now. Please try again or use direct email.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-[#EAE0D5] dark:border-slate-800 ${
        surface === 'white' ? 'bg-white' : 'bg-[#FAF7F2]/80'
      } dark:bg-slate-900 p-5 sm:p-8 space-y-5`}
      noValidate
    >
      {/* Hidden honeypot for automated spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${fieldPrefix}-website`}>Leave empty</label>
        <input
          id={`${fieldPrefix}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${fieldPrefix}-name`}
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            Full Name *
          </label>
          <input
            id={`${fieldPrefix}-name`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          />
        </div>
        <div>
          <label
            htmlFor={`${fieldPrefix}-email`}
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            Email Address *
          </label>
          <input
            id={`${fieldPrefix}-email`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${fieldPrefix}-company`}
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            Organization / Team
          </label>
          <input
            id={`${fieldPrefix}-company`}
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          />
        </div>
        <div>
          <label
            htmlFor={`${fieldPrefix}-subject`}
            className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
          >
            Subject *
          </label>
          <input
            id={`${fieldPrefix}-subject`}
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${fieldPrefix}-message`}
          className="block text-xs font-semibold text-[#2A2622] dark:text-slate-300 mb-1.5"
        >
          Message *
        </label>
        <textarea
          id={`${fieldPrefix}-message`}
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8CBB8] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#131A24] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#B06F42]"
        />
      </div>

      {status && (
        <div
          role="status"
          className={`flex items-start gap-2.5 p-3.5 rounded-lg text-sm border ${
            status.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-full bg-[#131A24] text-[#FAF7F2] hover:bg-[#232E3F] dark:bg-[#B06F42] dark:text-white dark:hover:bg-[#9B5E34] transition-colors disabled:opacity-60"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        {submitting ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
