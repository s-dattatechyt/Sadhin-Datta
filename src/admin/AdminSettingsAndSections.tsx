import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { PortfolioSection, SiteSettings } from '../types/portfolio';
import { saveEntityDoc } from './adminService';

export function AdminGlobalSettings() {
  const { settings, refreshPortfolio, setTheme } = usePortfolio();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const update = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      await saveEntityDoc(
        'site_settings',
        'global',
        form as unknown as Record<string, unknown>,
        `Updated global site settings for ${form.personalName}`
      );
      setTheme(form.defaultTheme);
      await refreshPortfolio();
      setSavedMsg('Global settings saved to database.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Global Website Settings
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Customize branding, profile copy, theme, typography, social links, and SEO defaults.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          {saving ? 'Saving...' : 'Publish Settings'}
        </button>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {savedMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Website Name
          </label>
          <input
            type="text"
            required
            value={form.siteName}
            onChange={(e) => update('siteName', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Personal Name
          </label>
          <input
            type="text"
            required
            value={form.personalName}
            onChange={(e) => update('personalName', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Professional Headline
          </label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => update('headline', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Hero Introduction
          </label>
          <textarea
            rows={3}
            required
            value={form.intro}
            onChange={(e) => update('intro', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Preferred / Current Location
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => update('location', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Availability Status
          </label>
          <input
            type="text"
            value={form.availability}
            onChange={(e) => update('availability', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Profile Image URL
          </label>
          <input
            type="text"
            value={form.profileImageUrl}
            onChange={(e) => update('profileImageUrl', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Default Theme
          </label>
          <select
            value={form.defaultTheme}
            onChange={(e) => update('defaultTheme', e.target.value as 'light' | 'dark')}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            <option value="light">Light Mode</option>
            <option value="dark">Dark Mode</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Primary Accent Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) => update('primaryColor', e.target.value)}
              className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700"
            />
            <input
              type="text"
              value={form.primaryColor}
              onChange={(e) => update('primaryColor', e.target.value)}
              className="flex-1 px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Contact Email
          </label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => update('contactEmail', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.linkedinUrl}
            onChange={(e) => update('linkedinUrl', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            GitHub URL
          </label>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => update('githubUrl', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* About Bio & SEO */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          About Story &amp; SEO Metadata
        </h3>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Professional Biography
          </label>
          <textarea
            rows={4}
            value={form.aboutBio}
            onChange={(e) => update('aboutBio', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Career Journey
            </label>
            <textarea
              rows={3}
              value={form.aboutJourney}
              onChange={(e) => update('aboutJourney', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Engineering Philosophy
            </label>
            <textarea
              rows={3}
              value={form.aboutPhilosophy}
              onChange={(e) => update('aboutPhilosophy', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Technical Focus Areas
            </label>
            <textarea
              rows={3}
              value={form.aboutInterests}
              onChange={(e) => update('aboutInterests', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Career Objectives
            </label>
            <textarea
              rows={3}
              value={form.aboutGoals}
              onChange={(e) => update('aboutGoals', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Current Role Label (About Sidebar)
            </label>
            <input
              type="text"
              value={form.aboutRole}
              onChange={(e) => update('aboutRole', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              SEO Title
            </label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => update('seoTitle', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              SEO Meta Description
            </label>
            <input
              type="text"
              value={form.seoDescription}
              onChange={(e) => update('seoDescription', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Footer Notice
          </label>
          <input
            type="text"
            value={form.footerText}
            onChange={(e) => update('footerText', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </form>
  );
}

export function AdminSectionsManager() {
  const { sections, refreshPortfolio } = usePortfolio();
  const [items, setItems] = useState<PortfolioSection[]>(sections);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setItems(sections);
  }, [sections]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    setItems(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const updateItem = (idx: number, patch: Partial<PortfolioSection>) => {
    setItems((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const saveAll = async () => {
    setSaving(true);
    setNotice('');
    try {
      for (const sec of items) {
        await saveEntityDoc(
          'portfolio_sections',
          sec.id,
          sec as unknown as Record<string, unknown>,
          `Updated section ${sec.key} (enabled=${sec.enabled}, order=${sec.order})`
        );
      }
      await refreshPortfolio();
      setNotice('Section order and visibility saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Homepage Section Manager
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Enable, disable, reorder, and rename homepage sections without editing code.
          </p>
        </div>
        <button
          type="button"
          onClick={saveAll}
          disabled={saving}
          className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? 'Saving Layout...' : 'Save Section Order'}
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}

      <div className="space-y-3">
        {items.map((sec, idx) => (
          <div
            key={sec.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center gap-4"
          >
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move ${sec.title} up`}
                className="p-2 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label={`Move ${sec.title} down`}
                className="p-2 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-xs text-slate-500 tabular-nums">
                {idx + 1}
              </span>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={sec.title}
                aria-label={`Title for ${sec.key}`}
                onChange={(e) => updateItem(idx, { title: e.target.value })}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={sec.subtitle}
                aria-label={`Subtitle for ${sec.key}`}
                onChange={(e) => updateItem(idx, { subtitle: e.target.value })}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0 cursor-pointer">
              <input
                type="checkbox"
                checked={sec.enabled}
                onChange={(e) => updateItem(idx, { enabled: e.target.checked })}
                className="rounded border-slate-300"
              />
              <span>{sec.enabled ? 'Visible' : 'Hidden'}</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminContactEditor() {
  const { settings, sections, refreshPortfolio } = usePortfolio();
  const contactSection = sections.find((s) => s.key === 'contact');

  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [location, setLocation] = useState(settings.location);
  const [availability, setAvailability] = useState(settings.availability);
  const [linkedinUrl, setLinkedinUrl] = useState(settings.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(settings.githubUrl);
  const [websiteUrl, setWebsiteUrl] = useState(settings.websiteUrl || '');
  const [sectionTitle, setSectionTitle] = useState(contactSection?.title || 'Contact');
  const [sectionSubtitle, setSectionSubtitle] = useState(
    contactSection?.subtitle || 'Direct recruiter and hiring manager inquiry channel'
  );
  const [sectionEnabled, setSectionEnabled] = useState(contactSection?.enabled ?? true);

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setContactEmail(settings.contactEmail);
    setLocation(settings.location);
    setAvailability(settings.availability);
    setLinkedinUrl(settings.linkedinUrl);
    setGithubUrl(settings.githubUrl);
    setWebsiteUrl(settings.websiteUrl || '');
  }, [settings]);

  useEffect(() => {
    if (contactSection) {
      setSectionTitle(contactSection.title);
      setSectionSubtitle(contactSection.subtitle);
      setSectionEnabled(contactSection.enabled);
    }
  }, [contactSection]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const updatedSettings: SiteSettings = {
        ...settings,
        contactEmail: contactEmail.trim(),
        location: location.trim(),
        availability: availability.trim(),
        linkedinUrl: linkedinUrl.trim(),
        githubUrl: githubUrl.trim(),
        websiteUrl: websiteUrl.trim(),
      };
      await saveEntityDoc(
        'site_settings',
        'global',
        updatedSettings as unknown as Record<string, unknown>,
        `Updated contact channels and preferred location (${updatedSettings.location})`
      );

      if (contactSection) {
        const updatedSec: PortfolioSection = {
          ...contactSection,
          title: sectionTitle.trim() || 'Contact',
          subtitle: sectionSubtitle.trim(),
          enabled: sectionEnabled,
        };
        await saveEntityDoc(
          'portfolio_sections',
          contactSection.id,
          updatedSec as unknown as Record<string, unknown>,
          `Updated Contact section heading & visibility`
        );
      }

      await refreshPortfolio();
      setSavedMsg('Contact details and section settings saved to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save contact settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Contact Details &amp; Section Copy
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Update preferred job location, email, availability status, social links, and Contact section heading.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          {saving ? 'Saving...' : 'Save Contact Details'}
        </button>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {savedMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Contact Email *
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Physical Job Preferred Location *
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Availability Status *
          </label>
          <input
            type="text"
            required
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            GitHub URL
          </label>
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Personal Website URL (optional)
          </label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="md:col-span-2 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Homepage Contact Section Title
            </label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Homepage Contact Section Subtitle
            </label>
            <input
              type="text"
              value={sectionSubtitle}
              onChange={(e) => setSectionSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={sectionEnabled}
              onChange={(e) => setSectionEnabled(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Show Contact Section on Homepage</span>
          </label>
        </div>
      </div>
    </form>
  );
}
