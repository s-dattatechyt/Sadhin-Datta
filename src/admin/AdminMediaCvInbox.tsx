import React, { useState } from 'react';
import { Copy, Download, FileText, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { AuditLog, ContactSubmission, MediaAsset } from '../types/portfolio';
import { exportSubmissionsToCsv } from '../utils/portfolioLogic';
import {
  deleteEntityDoc,
  deleteUploadedFileAuthenticated,
  saveEntityDoc,
  updateContactStatus,
  uploadFileAuthenticated,
} from './adminService';

export function AdminMediaLibrary({
  assets,
  onReload,
}: {
  assets: MediaAsset[];
  onReload: () => Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg('');
    setErr('');
    try {
      const uploaded = await uploadFileAuthenticated(file, 'media');
      await saveEntityDoc(
        'media_assets',
        uploaded.id,
        {
          ...uploaded,
          altText: altText.trim() || file.name,
        },
        `Uploaded media asset ${uploaded.fileName}`
      );
      setAltText('');
      await onReload();
      setMsg(`Uploaded ${uploaded.fileName}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    setErr('');
    try {
      await deleteUploadedFileAuthenticated('media', asset.fileName);
      await deleteEntityDoc('media_assets', asset.id, `Deleted media ${asset.fileName}`);
      await onReload();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Media Library
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Upload images (PNG, JPG, WEBP up to 5MB) and PDFs (up to 10MB) with server-side signature validation.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Default Alt Text (Optional)
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="e.g. Core router rack topology screenshot"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Choose Image or PDF'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
        {msg && <p className="text-xs text-emerald-600">{msg}</p>}
        {err && <p className="text-xs text-red-600">{err}</p>}
      </div>

      {assets.length === 0 ? (
        <p className="text-sm text-slate-500">No uploaded files yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {asset.kind === 'image' ? (
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.fileName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-slate-400" />
                )}
              </div>
              <div className="p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {asset.fileName}
                </p>
                <p className="text-[11px] font-mono text-slate-500">
                  {(asset.sizeBytes / 1024).toFixed(1)} KB · {asset.mimeType}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(asset.url)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy URL</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${asset.fileName}`}
                    onClick={() => handleDelete(asset)}
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminCvManager({ cvDownloadsCount }: { cvDownloadsCount: number }) {
  const { cvVersions, refreshPortfolio } = usePortfolio();
  const [label, setLabel] = useState('Primary ISP Network Engineer CV');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const uploaded = await uploadFileAuthenticated(file, 'cv');
      // Clear default flag on prior CVs
      for (const existing of cvVersions) {
        if (existing.isDefault) {
          await saveEntityDoc(
            'cv_versions',
            existing.id,
            { ...existing, isDefault: false },
            `Cleared default flag on ${existing.label}`
          );
        }
      }
      await saveEntityDoc(
        'cv_versions',
        uploaded.id,
        {
          id: uploaded.id,
          label: label.trim() || file.name,
          fileName: uploaded.fileName,
          fileUrl: uploaded.url,
          fileSizeBytes: uploaded.sizeBytes,
          isDefault: true,
        },
        `Uploaded new default CV ${uploaded.fileName}`
      );
      await refreshPortfolio();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'CV upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const setDefault = async (targetId: string) => {
    for (const cv of cvVersions) {
      await saveEntityDoc(
        'cv_versions',
        cv.id,
        { ...cv, isDefault: cv.id === targetId },
        `Set default CV to ${cv.label}`
      );
    }
    await refreshPortfolio();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Resume / CV Manager
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage PDF CV versions and set the default file served across navigation buttons.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs">
          Total CV Downloads:{' '}
          <span className="font-mono font-bold text-blue-600 tabular-nums">
            {cvDownloadsCount}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            CV Version Label
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer shrink-0">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading PDF...' : 'Upload PDF CV'}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleCvUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {cvVersions.map((cv) => (
          <div key={cv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {cv.label} {cv.isDefault && <span className="text-xs text-blue-600 font-medium">(Active Default)</span>}
              </p>
              <p className="text-xs font-mono text-slate-500">
                {cv.fileName} · {cv.fileSizeBytes > 0 ? `${(cv.fileSizeBytes / 1024).toFixed(1)} KB` : 'Dynamic Generator'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!cv.isDefault && (
                <button
                  type="button"
                  onClick={() => setDefault(cv.id)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                >
                  Set Default
                </button>
              )}
              {cv.id !== 'cv_default_template' && (
                <button
                  type="button"
                  aria-label={`Delete ${cv.label}`}
                  onClick={async () => {
                    if (cv.fileUrl.startsWith('/api/cv/file/')) {
                      await deleteUploadedFileAuthenticated('cv', cv.fileName).catch(() => {});
                    }
                    await deleteEntityDoc('cv_versions', cv.id, `Deleted CV ${cv.label}`);
                    await refreshPortfolio();
                  }}
                  className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminContactInbox({
  submissions,
  onReload,
}: {
  submissions: ContactSubmission[];
  onReload: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const visible = submissions.filter((s) => filter === 'all' || s.status === filter);

  const handleExport = () => {
    const csv = exportSubmissionsToCsv(visible);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contact-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Contact Submissions
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review recruiter messages, archive resolved threads, or export to CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={visible.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['all', 'unread', 'read', 'archived'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
              filter === st
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          No submissions in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((sub) => (
            <article
              key={sub.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {sub.subject}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {sub.name} ({sub.email}) {sub.company ? `· ${sub.company}` : ''} ·{' '}
                    <span className="font-mono uppercase">{sub.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {sub.status !== 'read' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateContactStatus(sub.id, 'read');
                        await onReload();
                      }}
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700"
                    >
                      Mark Read
                    </button>
                  )}
                  {sub.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateContactStatus(sub.id, 'unread');
                        await onReload();
                      }}
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700"
                    >
                      Mark Unread
                    </button>
                  )}
                  {sub.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateContactStatus(sub.id, 'archived');
                        await onReload();
                      }}
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700"
                    >
                      Archive
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete message from ${sub.name}`}
                    onClick={async () => {
                      await deleteEntityDoc('contact_submissions', sub.id, `Deleted message from ${sub.email}`);
                      await onReload();
                    }}
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {sub.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminAuditViewer({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Security &amp; Audit Logs
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Immutable log of administrative mutations and file uploads.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">Timestamp</th>
              <th className="py-3 px-4 font-semibold">Actor</th>
              <th className="py-3 px-4 font-semibold">Action</th>
              <th className="py-3 px-4 font-semibold">Resource</th>
              <th className="py-3 px-4 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {log.createdAt ? log.createdAt.slice(0, 19).replace('T', ' ') : 'Now'}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{log.actorEmail}</td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                    {log.resource}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
