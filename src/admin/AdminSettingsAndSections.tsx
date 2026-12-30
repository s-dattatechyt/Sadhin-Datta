import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, ExternalLink, RotateCcw, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { GlobalViewOptions, PortfolioSection, SiteSettings } from '../types/portfolio';
import {
  buildGlobalViewSectionDocs,
  DEFAULT_GLOBAL_VIEW_OPTIONS,
  isHomepageSection,
} from '../utils/portfolioLogic';
import { saveEntityDoc, uploadFileAuthenticated } from './adminService';

const HEADING_FONT_OPTIONS = [
  'Plus Jakarta Sans',
  'Playfair Display',
  'Inter',
  'Space Grotesk',
  'DM Sans',
  'system-ui',
];

const BODY_FONT_OPTIONS = [
  'DM Sans',
  'Inter',
  'Plus Jakarta Sans',
  'system-ui',
];

export function AdminGlobalSettings() {
  const { settings, refreshPortfolio, setTheme } = usePortfolio();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const update = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPortrait(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const uploaded = await uploadFileAuthenticated(file, 'media');
      if (uploaded.kind !== 'image') {
        throw new Error('Please choose a PNG, JPEG, or WEBP image file.');
      }
      await saveEntityDoc(
        'media_assets',
        uploaded.id,
        {
          ...uploaded,
          altText: `${form.personalName || 'Profile'} portrait`,
        },
        `Uploaded profile portrait ${uploaded.fileName}`
      );
      update('profileImageUrl', uploaded.url);
      setSavedMsg(`Uploaded ${uploaded.fileName} and updated Profile Image URL. Click "Publish Settings" to save.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload portrait image.');
    } finally {
      setUploadingPortrait(false);
      e.target.value = '';
    }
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
        {
          ...form,
          heroShowPhoto: Boolean(form.heroShowPhoto),
        } as unknown as Record<string, unknown>,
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
            Customize branding, profile copy, theme, typography, CTA labels, social links, and SEO defaults.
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

      {/* Identity & Contact */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Brand, Profile &amp; Contact Channels
          </h3>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Website Name
          </label>
          <input
            type="text"
            required
            maxLength={80}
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
            maxLength={80}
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
            maxLength={180}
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
            maxLength={600}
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
            maxLength={120}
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
            maxLength={120}
            value={form.availability}
            onChange={(e) => update('availability', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-end gap-4">
          {form.profileImageUrl && (
            <img
              src={form.profileImageUrl}
              alt={`${form.personalName} portrait preview`}
              className="w-16 h-20 rounded-lg border border-slate-200 dark:border-slate-700 object-cover object-top shrink-0 bg-slate-100"
            />
          )}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Profile Image URL
            </label>
            <input
              type="text"
              maxLength={500}
              value={form.profileImageUrl}
              onChange={(e) => update('profileImageUrl', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shrink-0">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{uploadingPortrait ? 'Uploading...' : 'Upload Portrait'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePortraitUpload}
              disabled={uploadingPortrait}
              className="hidden"
            />
          </label>
        </div>
        <div className="md:col-span-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label
              htmlFor="heroShowPhotoToggle"
              className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <input
                id="heroShowPhotoToggle"
                type="checkbox"
                checked={Boolean(form.heroShowPhoto)}
                onChange={(e) => update('heroShowPhoto', e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Show Portrait Photo in Hero (1st Section)</span>
            </label>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              When enabled (Midnight Editorial default), the edited studio portrait appears in Section 1; when unchecked, it displays in Section 2 (About).
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
            {Boolean(form.heroShowPhoto) ? 'Hero Photo: Enabled' : 'Hero Photo: Hidden'}
          </span>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Contact Email
          </label>
          <input
            type="email"
            maxLength={160}
            value={form.contactEmail}
            onChange={(e) => update('contactEmail', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Personal Website URL (optional)
          </label>
          <input
            type="url"
            maxLength={300}
            value={form.websiteUrl}
            onChange={(e) => update('websiteUrl', e.target.value)}
            placeholder="https://example.com"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            LinkedIn URL
          </label>
          <input
            type="url"
            maxLength={300}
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
            maxLength={300}
            value={form.githubUrl}
            onChange={(e) => update('githubUrl', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Appearance, Typography & Global Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Theme, Typography, CTA Labels &amp; Brand Assets
          </h3>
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
            Heading Font
          </label>
          <select
            value={form.fontHeading || 'Plus Jakarta Sans'}
            onChange={(e) => update('fontHeading', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {HEADING_FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Body Font
          </label>
          <select
            value={form.fontBody || 'DM Sans'}
            onChange={(e) => update('fontBody', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {BODY_FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Primary CTA Button Label (Header &amp; Hero)
          </label>
          <input
            type="text"
            maxLength={40}
            value={form.heroPrimaryCtaLabel || ''}
            onChange={(e) => update('heroPrimaryCtaLabel', e.target.value)}
            placeholder="Download CV"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Hero Secondary Button Label
          </label>
          <input
            type="text"
            maxLength={40}
            value={form.heroSecondaryCtaLabel || ''}
            onChange={(e) => update('heroSecondaryCtaLabel', e.target.value)}
            placeholder="Explore Projects"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Header Brand Logo URL (optional)
          </label>
          <input
            type="text"
            value={form.logoUrl || ''}
            onChange={(e) => update('logoUrl', e.target.value)}
            placeholder="https://... or /assets/..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Browser Favicon URL (optional)
          </label>
          <input
            type="text"
            value={form.faviconUrl || ''}
            onChange={(e) => update('faviconUrl', e.target.value)}
            placeholder="https://... or /favicon.ico"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Global Top Announcement Banner (leave blank to hide)
          </label>
          <input
            type="text"
            maxLength={240}
            value={form.sampleModeNotice || ''}
            onChange={(e) => update('sampleModeNotice', e.target.value)}
            placeholder="Optional notice banner displayed at the top of public pages"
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
            maxLength={4000}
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
              maxLength={2000}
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
              maxLength={1000}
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
              maxLength={1000}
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
              maxLength={1000}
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
              maxLength={200}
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
              maxLength={120}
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
              maxLength={300}
              value={form.seoDescription}
              onChange={(e) => update('seoDescription', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              OpenGraph Social Share Image URL
            </label>
            <input
              type="text"
              maxLength={500}
              value={form.ogImageUrl || ''}
              onChange={(e) => update('ogImageUrl', e.target.value)}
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
            maxLength={240}
            value={form.footerText}
            onChange={(e) => update('footerText', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </form>
  );
}

export function AdminViewPageOptions() {
  const { settings, sections, viewOptions, refreshPortfolio, setTheme, navigate } = usePortfolio();
  const homepageSections = sections.filter(isHomepageSection);
  const [opts, setOpts] = useState<GlobalViewOptions>(viewOptions);
  const [sectionVisibility, setSectionVisibility] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(homepageSections.map((s) => [s.id, s.enabled]))
  );
  const [heroShowPhoto, setHeroShowPhoto] = useState<boolean>(Boolean(settings.heroShowPhoto));
  const [defaultTheme, setDefaultTheme] = useState<'light' | 'dark'>(settings.defaultTheme);
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(settings.heroPrimaryCtaLabel || 'Download CV');
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(settings.heroSecondaryCtaLabel || 'Explore Projects');
  const [noticeBanner, setNoticeBanner] = useState(settings.sampleModeNotice || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setOpts(viewOptions);
  }, [viewOptions]);

  useEffect(() => {
    const nextHome = sections.filter(isHomepageSection);
    setSectionVisibility(Object.fromEntries(nextHome.map((s) => [s.id, s.enabled])));
  }, [sections]);

  useEffect(() => {
    setHeroShowPhoto(Boolean(settings.heroShowPhoto));
    setDefaultTheme(settings.defaultTheme);
    setPrimaryCtaLabel(settings.heroPrimaryCtaLabel || 'Download CV');
    setSecondaryCtaLabel(settings.heroSecondaryCtaLabel || 'Explore Projects');
    setNoticeBanner(settings.sampleModeNotice || '');
  }, [settings]);

  const updateNav = <K extends keyof GlobalViewOptions['nav']>(key: K, val: boolean) => {
    setOpts((prev) => ({ ...prev, nav: { ...prev.nav, [key]: val } }));
  };

  const updateHero = <K extends keyof GlobalViewOptions['hero']>(key: K, val: boolean) => {
    setOpts((prev) => ({ ...prev, hero: { ...prev.hero, [key]: val } }));
  };

  const updateFooter = <K extends keyof GlobalViewOptions['footer']>(key: K, val: boolean) => {
    setOpts((prev) => ({ ...prev, footer: { ...prev.footer, [key]: val } }));
  };

  const handleResetDefaults = () => {
    setOpts(DEFAULT_GLOBAL_VIEW_OPTIONS);
    setSectionVisibility(Object.fromEntries(homepageSections.map((s) => [s.id, true])));
    setHeroShowPhoto(true);
    setDefaultTheme('light');
    setPrimaryCtaLabel('Download CV');
    setSecondaryCtaLabel('Explore Projects');
    setNoticeBanner('');
    setSavedMsg('');
    setErrorMsg('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const updatedSettings: SiteSettings = {
        ...settings,
        heroShowPhoto,
        defaultTheme,
        heroPrimaryCtaLabel: primaryCtaLabel.trim() || 'Download CV',
        heroSecondaryCtaLabel: secondaryCtaLabel.trim() || 'Explore Projects',
        sampleModeNotice: noticeBanner.trim(),
      };
      await saveEntityDoc(
        'site_settings',
        'global',
        updatedSettings as unknown as Record<string, unknown>,
        'Updated global view options in site settings'
      );

      for (const sec of homepageSections) {
        const nextEnabled = sectionVisibility[sec.id] ?? sec.enabled;
        if (nextEnabled !== sec.enabled || sec.id === 'sec_my_skills' || sec.id === 'sec_courses') {
          await saveEntityDoc(
            'portfolio_sections',
            sec.id,
            { ...sec, enabled: nextEnabled } as unknown as Record<string, unknown>,
            `Updated visibility for homepage section ${sec.title} (enabled=${nextEnabled})`
          );
        }
      }

      const docs = buildGlobalViewSectionDocs(opts);
      for (const docItem of docs) {
        await saveEntityDoc(
          'portfolio_sections',
          docItem.id,
          docItem as unknown as Record<string, unknown>,
          `Updated global view config ${docItem.id}`
        );
      }

      setTheme(defaultTheme);
      await refreshPortfolio();
      setSavedMsg('Global view, homepage sections, and page options published to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save global view options.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Global View &amp; Page Options
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Control top navigation links, 1st-section Hero elements, dedicated sub-pages, footer visibility, and global announcement banners.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Publishing...' : 'Publish View Options'}</span>
          </button>
        </div>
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

      {/* 1. Global Header Navigation Options */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Header Navigation &amp; Dropdown Menu Options
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toggle top navigation links and sub-options inside the Technical Knowledge Studies menu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline self-start sm:self-auto"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { key: 'showAbout' as const, label: 'Show "About" Link' },
            { key: 'showStudies' as const, label: 'Show "Technical Knowledge Studies" Menu' },
            { key: 'showCaseStudies' as const, label: 'Sub-option: Technical Case Studies' },
            { key: 'showKnowledgeHub' as const, label: 'Sub-option: Knowledge Hub' },
            { key: 'showArticles' as const, label: 'Sub-option: Articles' },
            { key: 'showLabs' as const, label: 'Sub-option: Networking LABs' },
            { key: 'showGallery' as const, label: 'Show "Gallery" Link' },
            { key: 'showResume' as const, label: 'Show "Resume" Link' },
            { key: 'showContact' as const, label: 'Show "Contact" Link' },
            { key: 'showCvButton' as const, label: 'Show "Download CV" Button (Public View)' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <input
                type="checkbox"
                checked={opts.nav[item.key]}
                onChange={(e) => updateNav(item.key, e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 2. First Page (Hero) & Global Theme Options */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            First Page (Hero) &amp; Global Display Options
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure the default color mode, Hero portrait visibility, quick action buttons, and global top banner.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Default Public Theme
            </label>
            <select
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as 'light' | 'dark')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Primary CTA Label
            </label>
            <input
              type="text"
              maxLength={40}
              value={primaryCtaLabel}
              onChange={(e) => setPrimaryCtaLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Secondary CTA Label
            </label>
            <input
              type="text"
              maxLength={40}
              value={secondaryCtaLabel}
              onChange={(e) => setSecondaryCtaLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <input
              type="checkbox"
              checked={heroShowPhoto}
              onChange={(e) => setHeroShowPhoto(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span className="font-medium text-slate-800 dark:text-slate-200">
              Show Portrait Photo in Hero (1st Section)
            </span>
          </label>
          {[
            { key: 'showSecondaryCta' as const, label: 'Show Secondary Action Button' },
            { key: 'showContactCta' as const, label: 'Show "Contact Me" Button' },
            { key: 'showSocialLinks' as const, label: 'Show LinkedIn & GitHub Links' },
            { key: 'showResumeLink' as const, label: 'Show "Interactive Resume" Link' },
            { key: 'showThemeToggle' as const, label: 'Show Hero Dark/Light Toggle' },
            { key: 'showFocusStrip' as const, label: 'Show 4-Column Engineering Strip' },
            { key: 'showConnectBar' as const, label: 'Show Hero "Let\'s Connect" Dark Bar' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <input
                type="checkbox"
                checked={opts.hero[item.key]}
                onChange={(e) => updateHero(item.key, e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
            </label>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Global Announcement / Notice Banner (shown above header when set)
          </label>
          <input
            type="text"
            maxLength={240}
            value={noticeBanner}
            onChange={(e) => setNoticeBanner(e.target.value)}
            placeholder="Leave empty to hide top announcement banner"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </section>

      {/* 2b. Homepage Section Visibility (including separated Technical Capabilities & My Skills) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Homepage Section Visibility
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Show or hide each main page section independently—including Technical Capabilities, My Skills, Professional Certifications, and Professional Courses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {homepageSections.map((sec) => {
            const isEnabled = sectionVisibility[sec.id] ?? sec.enabled;
            return (
              <label
                key={sec.id}
                className="flex items-center justify-between gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={(e) =>
                      setSectionVisibility((prev) => ({
                        ...prev,
                        [sec.id]: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 shrink-0"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {sec.title}
                  </span>
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                  {isEnabled ? 'Visible' : 'Hidden'}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* 3. Dedicated Global Pages */}
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Dedicated View Pages (Titles, Subtitles, Layouts &amp; Availability)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customize each standalone public route heading, layout grid, and whether the page is publicly accessible.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {/* Technical Case Studies (/projects) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Technical Case Studies Page
                </h4>
                <span className="text-xs font-mono text-slate-500">/projects</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.projects.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          projects: { ...prev.pages.projects, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.projects.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.projects.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        projects: { ...prev.pages.projects, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Card Grid Layout
                </label>
                <select
                  value={opts.pages.projects.layout}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        projects: { ...prev.pages.projects, layout: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="grid-2">2-Column Cards</option>
                  <option value="grid-1">Single-Column Detailed</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.projects.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        projects: { ...prev.pages.projects, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          {/* Knowledge Hub / Articles (/blog) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Knowledge Hub &amp; Articles Page
                </h4>
                <span className="text-xs font-mono text-slate-500">/blog</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/blog')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.blog.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          blog: { ...prev.pages.blog, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.blog.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.blog.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        blog: { ...prev.pages.blog, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Article Grid Layout
                </label>
                <select
                  value={opts.pages.blog.layout}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        blog: { ...prev.pages.blog, layout: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="grid-3">3-Column Grid</option>
                  <option value="grid-2">2-Column Editorial</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.blog.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        blog: { ...prev.pages.blog, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          {/* Networking LABs (/labs) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Networking LABs Page (Dropdown Only)
                </h4>
                <span className="text-xs font-mono text-slate-500">/labs</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/labs')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.labs.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          labs: { ...prev.pages.labs, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.labs.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.labs.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        labs: { ...prev.pages.labs, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lab Grid Layout
                </label>
                <select
                  value={opts.pages.labs.layout}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        labs: { ...prev.pages.labs, layout: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="grid-2">2-Column Labs</option>
                  <option value="grid-1">Single-Column Focus</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.labs.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        labs: { ...prev.pages.labs, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          {/* Gallery (/gallery) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Photo Gallery Page
                </h4>
                <span className="text-xs font-mono text-slate-500">/gallery</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/gallery')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.gallery.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          gallery: { ...prev.pages.gallery, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.gallery.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.gallery.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        gallery: { ...prev.pages.gallery, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Photo Grid Layout
                </label>
                <select
                  value={opts.pages.gallery.layout}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        gallery: { ...prev.pages.gallery, layout: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="grid-3">3-Column Grid</option>
                  <option value="grid-2">2-Column Showcase</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.gallery.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        gallery: { ...prev.pages.gallery, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          {/* Interactive Resume (/resume) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Interactive Resume / CV Page
                </h4>
                <span className="text-xs font-mono text-slate-500">/resume</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/resume')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.resume.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          resume: { ...prev.pages.resume, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.resume.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.resume.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        resume: { ...prev.pages.resume, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.resume.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        resume: { ...prev.pages.resume, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={opts.pages.resume.showPrintButton}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        resume: { ...prev.pages.resume, showPrintButton: e.target.checked },
                      },
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>Show "Print View" Button</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={opts.pages.resume.showDownloadButton}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        resume: { ...prev.pages.resume, showDownloadButton: e.target.checked },
                      },
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>Show "Download PDF CV" Button</span>
              </label>
            </div>
          </div>

          {/* Contact (/contact) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Contact &amp; Hiring Inquiries Page
                </h4>
                <span className="text-xs font-mono text-slate-500">/contact</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.contact.enabled}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          contact: { ...prev.pages.contact, enabled: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{opts.pages.contact.enabled ? 'Page Enabled' : 'Page Hidden'}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={opts.pages.contact.title}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        contact: { ...prev.pages.contact, title: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Page Subtitle
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={opts.pages.contact.subtitle}
                  onChange={(e) =>
                    setOpts((prev) => ({
                      ...prev,
                      pages: {
                        ...prev.pages,
                        contact: { ...prev.pages.contact, subtitle: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.contact.showDetails}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          contact: { ...prev.pages.contact, showDetails: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Show Contact Details Section</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opts.pages.contact.showForm}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        pages: {
                          ...prev.pages,
                          contact: { ...prev.pages.contact, showForm: e.target.checked },
                        },
                      }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Show Contact Form Section</span>
                </label>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Applies to both the Homepage Contact section and the /contact page. When either section is hidden, the remaining visible section automatically centers in the middle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Global Footer View Options */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Footer View Options
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose which utility links and theme controls appear in the site-wide footer.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { key: 'showNavLinks' as const, label: 'Show Footer Page Links' },
            { key: 'showSocialLinks' as const, label: 'Show LinkedIn & GitHub Links' },
            { key: 'showAdminLink' as const, label: 'Show "CMS" Link' },
            { key: 'showThemeToggle' as const, label: 'Show Footer Dark/Light Toggle' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <input
                type="checkbox"
                checked={opts.footer[item.key]}
                onChange={(e) => updateFooter(item.key, e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
            </label>
          ))}
        </div>
      </section>
    </form>
  );
}

const SECTION_LAYOUT_OPTIONS = ['split', 'editorial', 'grid', 'timeline', 'cards', 'list', 'banner', 'compact'];

export function AdminSectionsManager() {
  const { sections, refreshPortfolio } = usePortfolio();
  const [items, setItems] = useState<PortfolioSection[]>(() => sections.filter(isHomepageSection));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setItems(sections.filter(isHomepageSection));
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
          `Updated section ${sec.key} (enabled=${sec.enabled}, order=${sec.order}, layout=${sec.layout})`
        );
      }
      await refreshPortfolio();
      setNotice('Section order, layout, and visibility saved.');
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
            Enable, disable, reorder, choose layout presets, and rename homepage sections without editing code.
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

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                maxLength={120}
                value={sec.title}
                aria-label={`Title for ${sec.key}`}
                onChange={(e) => updateItem(idx, { title: e.target.value })}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={300}
                value={sec.subtitle}
                aria-label={`Subtitle for ${sec.key}`}
                onChange={(e) => updateItem(idx, { subtitle: e.target.value })}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300"
              />
              <select
                value={sec.layout || 'grid'}
                aria-label={`Layout preset for ${sec.key}`}
                onChange={(e) => updateItem(idx, { layout: e.target.value })}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 capitalize"
              >
                {SECTION_LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    Layout: {opt}
                  </option>
                ))}
              </select>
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
  const [sectionTitle, setSectionTitle] = useState(contactSection?.title || 'Get in touch');
  const [sectionSubtitle, setSectionSubtitle] = useState(
    contactSection?.subtitle ||
      'Looking for a secure network architecture or need IT consultation?'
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
          title: sectionTitle.trim() || 'Get in touch',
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
            maxLength={160}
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
            maxLength={120}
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
            maxLength={120}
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
            maxLength={300}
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
            maxLength={300}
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
            maxLength={300}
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
              maxLength={120}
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
              maxLength={300}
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
