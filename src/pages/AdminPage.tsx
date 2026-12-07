import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Briefcase,
  FileText,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LogOut,
  Mail,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Sliders,
  Wrench,
  ExternalLink,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type {
  AnalyticsEvent,
  AuditLog,
  ContactSubmission,
  MediaAsset,
} from '../types/portfolio';
import { listAdminCollection, seedSamplePortfolioToFirestore } from '../admin/adminService';
import { AdminOverview } from '../admin/AdminOverview';
import {
  AdminContactEditor,
  AdminGlobalSettings,
  AdminSectionsManager,
} from '../admin/AdminSettingsAndSections';
import { AdminAccessManager } from '../admin/AdminAccessManager';
import { AdminContentCrud } from '../admin/AdminContentCrud';
import {
  AdminAuditViewer,
  AdminContactInbox,
  AdminCvManager,
  AdminMediaLibrary,
} from '../admin/AdminMediaCvInbox';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'sections'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'certifications'
  | 'education'
  | 'achievements'
  | 'blog'
  | 'testimonials'
  | 'contact_settings'
  | 'media'
  | 'cv'
  | 'inbox'
  | 'admin_access'
  | 'audit';

export function AdminPage() {
  const {
    user,
    authReady,
    adminChecking,
    isAdminUser,
    signInWithGoogle,
    signOutUser,
    navigate,
    refreshPortfolio,
  } = usePortfolio();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!isAdminUser) return;
    try {
      const [ev, sub, logs, media] = await Promise.all([
        listAdminCollection<AnalyticsEvent>('analytics_events').catch(() => []),
        listAdminCollection<ContactSubmission>('contact_submissions').catch(() => []),
        listAdminCollection<AuditLog>('audit_logs').catch(() => []),
        listAdminCollection<MediaAsset>('media_assets').catch(() => []),
      ]);
      setEvents(ev);
      setSubmissions(sub);
      setAuditLogs(logs);
      setMediaAssets(media);
    } catch {
      // handled per collection
    }
  }, [isAdminUser]);

  useEffect(() => {
    if (authReady && isAdminUser) {
      loadAdminData();
    }
  }, [authReady, isAdminUser, loadAdminData]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedSamplePortfolioToFirestore();
      await refreshPortfolio();
      await loadAdminData();
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady || (user && adminChecking)) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-6">
        <p className="text-sm text-slate-500">Verifying administrator session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Protected Portfolio CMS
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Administrator Sign-In
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Sign in with your verified Google owner account to manage portfolio sections, case studies, CV PDFs, media assets, and recruiter inquiries.
          </p>

          {authError && (
            <p className="mt-4 text-xs text-red-600 dark:text-red-400">{authError}</p>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={async () => {
                setAuthError('');
                try {
                  await signInWithGoogle();
                } catch (err) {
                  setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled.');
                }
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2.5 px-4 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Return to Public Portfolio
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdminUser) {
    return (
      <main className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Signed in as <span className="font-mono">{user.email}</span>, which does not have administrator privileges for this portfolio.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </main>
    );
  }

  const navGroups: { label: string; items: { id: AdminTab; name: string; icon: React.ReactNode }[] }[] = [
    {
      label: 'Dashboard',
      items: [
        { id: 'overview', name: 'Overview', icon: <Activity className="w-4 h-4" /> },
        { id: 'settings', name: 'Global Settings', icon: <Settings className="w-4 h-4" /> },
        { id: 'sections', name: 'Section Layout', icon: <Sliders className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Content & Sections',
      items: [
        { id: 'projects', name: 'Projects & Case Studies', icon: <FolderGit2 className="w-4 h-4" /> },
        { id: 'experience', name: 'Experience & Company', icon: <Briefcase className="w-4 h-4" /> },
        { id: 'skills', name: 'Technical Capabilities', icon: <Wrench className="w-4 h-4" /> },
        { id: 'certifications', name: 'Certifications & Training', icon: <Award className="w-4 h-4" /> },
        { id: 'education', name: 'Education', icon: <GraduationCap className="w-4 h-4" /> },
        { id: 'achievements', name: 'Achievements & Community', icon: <Layers className="w-4 h-4" /> },
        { id: 'blog', name: 'Knowledge Hub', icon: <FileText className="w-4 h-4" /> },
        { id: 'contact_settings', name: 'Contact Details', icon: <Mail className="w-4 h-4" /> },
        { id: 'testimonials', name: 'Testimonials', icon: <MessageSquareQuote className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Assets & Operations',
      items: [
        { id: 'media', name: 'Media Library', icon: <ImageIcon className="w-4 h-4" /> },
        { id: 'cv', name: 'Resume / CV PDF', icon: <FileText className="w-4 h-4" /> },
        { id: 'inbox', name: 'Contact Inbox', icon: <Mail className="w-4 h-4" /> },
        { id: 'admin_access', name: 'Admin Access & Email', icon: <ShieldCheck className="w-4 h-4" /> },
        { id: 'audit', name: 'Audit Logs', icon: <ShieldCheck className="w-4 h-4" /> },
      ],
    },
  ];

  const cvDownloadsCount = events.filter((e) => e.type === 'cv_download').length;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col md:flex-row bg-slate-50 dark:bg-[#0B1120]">
      {/* 240px Admin Sidebar */}
      <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-6">
        <div className="px-2">
          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {user.email}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Verified Administrator</p>
        </div>

        <nav aria-label="Admin navigation" className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {group.label}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview Live Site</span>
          </button>
          <button
            type="button"
            onClick={signOutUser}
            className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 max-w-5xl">
        {activeTab === 'overview' && (
          <AdminOverview
            events={events}
            submissions={submissions}
            auditLogs={auditLogs}
            onSeedDatabase={handleSeed}
            seeding={seeding}
            onJumpTab={(t) => setActiveTab(t as AdminTab)}
          />
        )}
        {activeTab === 'settings' && <AdminGlobalSettings />}
        {activeTab === 'sections' && <AdminSectionsManager />}
        {activeTab === 'contact_settings' && <AdminContactEditor />}
        {(activeTab === 'projects' ||
          activeTab === 'experience' ||
          activeTab === 'skills' ||
          activeTab === 'certifications' ||
          activeTab === 'education' ||
          activeTab === 'achievements' ||
          activeTab === 'blog' ||
          activeTab === 'testimonials') && <AdminContentCrud key={activeTab} domain={activeTab} />}
        {activeTab === 'media' && (
          <AdminMediaLibrary assets={mediaAssets} onReload={loadAdminData} />
        )}
        {activeTab === 'cv' && <AdminCvManager cvDownloadsCount={cvDownloadsCount} />}
        {activeTab === 'inbox' && (
          <AdminContactInbox submissions={submissions} onReload={loadAdminData} />
        )}
        {activeTab === 'admin_access' && <AdminAccessManager />}
        {activeTab === 'audit' && <AdminAuditViewer logs={auditLogs} />}
      </main>
    </div>
  );
}
