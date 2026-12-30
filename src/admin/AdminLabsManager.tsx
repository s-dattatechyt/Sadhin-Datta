import React, { useEffect, useState } from 'react';
import { Check, Clock, ExternalLink, Terminal } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BEGINNER_NETWORKING_LABS } from '../data/networkingLabs';
import { buildGlobalViewSectionDocs } from '../utils/portfolioLogic';
import { saveEntityDoc } from './adminService';

export function AdminLabsManager() {
  const { viewOptions, refreshPortfolio, navigate } = usePortfolio();
  const [enabled, setEnabled] = useState(viewOptions.pages.labs.enabled);
  const [showInNav, setShowInNav] = useState(viewOptions.nav.showLabs);
  const [title, setTitle] = useState(viewOptions.pages.labs.title);
  const [subtitle, setSubtitle] = useState(viewOptions.pages.labs.subtitle);
  const [layout, setLayout] = useState(viewOptions.pages.labs.layout);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setEnabled(viewOptions.pages.labs.enabled);
    setShowInNav(viewOptions.nav.showLabs);
    setTitle(viewOptions.pages.labs.title);
    setSubtitle(viewOptions.pages.labs.subtitle);
    setLayout(viewOptions.pages.labs.layout);
  }, [viewOptions]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const nextOptions = {
        ...viewOptions,
        nav: {
          ...viewOptions.nav,
          showLabs: showInNav,
        },
        pages: {
          ...viewOptions.pages,
          labs: {
            ...viewOptions.pages.labs,
            enabled,
            title: title.trim() || 'Networking LABs',
            subtitle: subtitle.trim(),
            layout,
          },
        },
      };
      const docs = buildGlobalViewSectionDocs(nextOptions).filter(
        (d) => d.id === 'view_nav_controls' || d.id === 'view_page_labs'
      );
      for (const docItem of docs) {
        await saveEntityDoc(
          'portfolio_sections',
          docItem.id,
          docItem as unknown as Record<string, unknown>,
          `Updated Networking LABs page configuration (${docItem.id})`
        );
      }
      await refreshPortfolio();
      setSavedMsg('Networking LABs page settings published to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save Networking LABs settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Networking LABs Settings &amp; Modules
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Manage the standalone <span className="font-mono">/labs</span> page inside Technical Knowledge Studies (kept off the homepage main view).
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/labs')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Open /labs</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save LABs Options'}</span>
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

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <label className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Enable /labs Public Page</span>
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showInNav}
                onChange={(e) => setShowInNav(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Show in &ldquo;Technical Knowledge Studies&rdquo; Dropdown Menu</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Page Title
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Lab Grid Layout
              </label>
              <select
                value={layout}
                onChange={(e) => setLayout(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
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
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Active Curated Lab Modules Overview */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Active Interactive Lab Models ({BEGINNER_NETWORKING_LABS.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Basic-to-medium networking modules with step-by-step topologies, CLI walk-throughs, and IPv4 subnetting calculator.
            </p>
          </div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {BEGINNER_NETWORKING_LABS.map((lab) => (
            <div key={lab.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {lab.number}
                  </span>
                  <span>·</span>
                  <span>{lab.category}</span>
                  <span>·</span>
                  <span>{lab.difficulty}</span>
                  {lab.supportsSubnetCalculator && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Includes IPv4 Subnet Calculator
                      </span>
                    </>
                  )}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {lab.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {lab.goal}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {lab.estimatedMinutes}m
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  {lab.steps.length} steps
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
