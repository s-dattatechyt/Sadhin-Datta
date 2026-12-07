import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, UserPlus, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { AdminAccessItem } from '../types/portfolio';
import {
  addAdminAccount,
  changePrimaryAdminEmail,
  listAdminAccess,
  removeAdminAccount,
} from './adminService';

export function AdminAccessManager() {
  const { user, primaryAdminEmail, refreshAdminAccess } = usePortfolio();
  const [admins, setAdmins] = useState<AdminAccessItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [nextPrimaryEmail, setNextPrimaryEmail] = useState('');
  const [removePrevious, setRemovePrevious] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAdminAccess();
      setAdmins(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load admin list.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await addAdminAccount(newAdminEmail, newAdminName);
      setNewAdminEmail('');
      setNewAdminName('');
      await loadAdmins();
      setStatusMsg('New administrator added. They can now sign in at /admin with Google.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add administrator.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    setBusy(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await removeAdminAccount(email);
      await loadAdmins();
      setStatusMsg(`Removed ${email} from administrator access.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove administrator.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePrimary = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await changePrimaryAdminEmail(nextPrimaryEmail, removePrevious, primaryAdminEmail);
      const updatedEmail = nextPrimaryEmail.trim().toLowerCase();
      setNextPrimaryEmail('');
      await refreshAdminAccess();
      await loadAdmins();
      setStatusMsg(
        `Primary administrator email updated to ${updatedEmail}. ${
          removePrevious && user?.email?.toLowerCase() === primaryAdminEmail.toLowerCase()
            ? 'Please sign in with the new Google account.'
            : ''
        }`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update primary administrator email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Admin Access &amp; Email Management
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add additional Google administrator accounts or transfer the primary admin login email.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Primary Admin Email Transfer */}
      <form
        onSubmit={handleChangePrimary}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Primary Admin Email
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Current primary owner email:{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {primaryAdminEmail}
              </span>
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              New Primary Admin Google Email *
            </label>
            <input
              type="email"
              required
              placeholder="new-owner@gmail.com"
              value={nextPrimaryEmail}
              onChange={(e) => setNextPrimaryEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={removePrevious}
                onChange={(e) => setRemovePrevious(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Remove previous primary email from admin access</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60"
        >
          {busy ? 'Updating...' : 'Change Primary Admin Email'}
        </button>
      </form>

      {/* Add Another Admin */}
      <form
        onSubmit={handleAddAdmin}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Add Another Administrator
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="email"
            required
            placeholder="Co-Admin Google Email *"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            placeholder="Admin Name / Label (optional)"
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>{busy ? 'Adding...' : 'Add Admin'}</span>
        </button>
      </form>

      {/* Roster */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Authorized Administrators
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono">
                {primaryAdminEmail}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400">Primary Administrator</p>
            </div>
          </div>
          {loading ? (
            <p className="p-4 text-xs text-slate-500">Loading additional administrators...</p>
          ) : (
            admins
              .filter((a) => a.email.toLowerCase() !== primaryAdminEmail.toLowerCase())
              .map((adm) => (
                <div key={adm.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono truncate">
                      {adm.email}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {[adm.displayName, `Added by ${adm.addedBy}`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRemoveAdmin(adm.email)}
                    aria-label={`Remove ${adm.email}`}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
