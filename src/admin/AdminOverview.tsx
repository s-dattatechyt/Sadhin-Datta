import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsEvent, AuditLog, ContactSubmission } from '../types/portfolio';
import { aggregateAnalytics } from '../utils/portfolioLogic';
import { usePortfolio } from '../context/PortfolioContext';

interface AdminOverviewProps {
  events: AnalyticsEvent[];
  submissions: ContactSubmission[];
  auditLogs: AuditLog[];
  onSeedDatabase: () => Promise<void>;
  seeding: boolean;
  onJumpTab: (tab: string) => void;
}

export function AdminOverview({
  events,
  submissions,
  auditLogs,
  onSeedDatabase,
  seeding,
  onJumpTab,
}: AdminOverviewProps) {
  const {
    projects,
    blogPosts,
    skills,
    certifications,
    courses,
    galleryItems,
    isUsingSeedData,
  } = usePortfolio();
  const [seedNotice, setSeedNotice] = React.useState('');
  const [seedError, setSeedError] = React.useState('');

  const summary = useMemo(
    () => aggregateAnalytics(events, submissions),
    [events, submissions]
  );

  const handleSeedClick = async () => {
    setSeedNotice('');
    setSeedError('');
    try {
      await onSeedDatabase();
      setSeedNotice('Default original portfolio records synchronized cleanly to Firestore.');
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Failed to synchronize database records.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Dashboard Overview
            </h2>
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                isUsingSeedData
                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                  : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {isUsingSeedData ? 'Source: Default Fallback' : 'Source: Live Firestore'}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live portfolio traffic, CV downloads, recruiter messages, and CMS section status.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSeedClick}
          disabled={seeding}
          className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {seeding ? (
            'Syncing Database...'
          ) : (
            <span>
              {isUsingSeedData
                ? 'Initialize Portfolio Content in Database'
                : 'Reset Default Content in Database'}
            </span>
          )}
        </button>
      </div>

      {seedNotice && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {seedNotice}
        </div>
      )}
      {seedError && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
          {seedError}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pageviews &amp; CV</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {summary.totalPageviews} / <span className="text-blue-600 dark:text-blue-400">{summary.cvDownloads}</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Views / CV Downloads
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Unread Inquiries</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {summary.unreadSubmissions}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Recruiter Inbox
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Skills &amp; Credentials</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {skills.length} / {certifications.length + courses.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Skills / Certs &amp; Courses
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Published Works
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {projects.filter((p) => p.isPublished).length} / {blogPosts.filter((b) => b.isPublished).length} / {galleryItems.filter((g) => g.isPublished).length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Projects / Articles / Photos
          </p>
        </div>
      </div>

      {/* Traffic & CV Download Chart */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Visitor Traffic &amp; CV Downloads (Last 14 Active Days)
          </h3>
        </div>
        {summary.dailySeries.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No visitor events recorded yet. Public route views and CV downloads will appear here automatically.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#64748b" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="pageviews"
                  name="Views"
                  stroke="#2563eb"
                  fill="#2563eb"
                  fillOpacity={0.14}
                />
                <Area
                  type="monotone"
                  dataKey="cvDownloads"
                  name="CV Downloads"
                  stroke="#0ea5e9"
                  fill="#0ea5e9"
                  fillOpacity={0.14}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Quick Actions & Recent Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Quick Content Actions
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              ['view_options', 'Global View & Pages'],
              ['settings', 'Edit Profile & SEO'],
              ['sections', 'Homepage Layout'],
              ['skills', 'Capabilities & Skills'],
              ['certifications', 'Certifications'],
              ['courses', 'Professional Courses'],
              ['projects', 'Manage Projects'],
              ['experience', 'Edit Experience'],
              ['blog', 'Knowledge Hub'],
              ['labs', 'Networking LABs'],
              ['cv', 'Resume / CV PDF'],
              ['inbox', 'Contact Inbox'],
            ].map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => onJumpTab(tab)}
                className="px-3 py-2.5 text-left text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Admin Activity
            </h3>
            <button
              type="button"
              onClick={() => onJumpTab('audit')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Full Audit Log
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              No administrative edits logged yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {auditLogs.slice(0, 5).map((log) => (
                <li key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {log.action}
                    </span>{' '}
                    <span className="text-slate-600 dark:text-slate-400 truncate">
                      {log.details}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {log.createdAt ? log.createdAt.slice(0, 10) : 'Now'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
