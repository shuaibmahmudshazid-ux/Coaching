'use client';

import React, { useState } from 'react';
import {
  Mail,
  CheckCircle2,
  Trash2,
  Save,
  ShieldAlert,
  UserPlus,
  Database,
  Download,
  RefreshCw,
  KeyRound,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  ALL_ADMIN_SECTORS,
  type AdminUserRow,
  type ContactInquiryRecord,
  type SessionUser,
  type SiteSettingsRecord,
} from '@/types';
import { cn, formatDate } from '@/lib/utils';

interface SystemOverview {
  storageMode: string;
  readiness?: {
    mongodbConfigured?: boolean;
    jwtSecretConfigured?: boolean;
    cloudinaryConfigured?: boolean;
    siteUrlConfigured?: boolean;
    demoAccountsHidden?: boolean;
  };
  counts: Record<string, number>;
}

interface SuperAdminTabsProps {
  tab: 'inquiries' | 'settings' | 'super_admin';
  currentUser: SessionUser;
  inquiries: ContactInquiryRecord[];
  settings: SiteSettingsRecord;
  admins: AdminUserRow[];
  systemOverview: SystemOverview;
  onRefresh: () => Promise<void>;
  onFeedback: (msg: string) => void;
}

export function SuperAdminTabs({
  tab,
  currentUser,
  inquiries,
  settings,
  admins,
  systemOverview,
  onRefresh,
  onFeedback,
}: SuperAdminTabsProps) {
  // Inquiries state
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Global SiteSettings form state
  const [siteForm, setSiteForm] = useState<SiteSettingsRecord>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Create/Edit Staff Admin state
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRole, setAdminRole] = useState<'admin' | 'super_admin'>('admin');
  const [adminDesignation, setAdminDesignation] = useState('Sector Administrator');
  const [adminPermissions, setAdminPermissions] = useState<string[]>([
    'exams',
    'results',
    'notices',
  ]);

  // Own Super Admin credentials
  const [ownName, setOwnName] = useState(currentUser.name);
  const [ownEmail, setOwnEmail] = useState(currentUser.email);
  const [ownPhone, setOwnPhone] = useState(currentUser.phone);
  const [ownPassword, setOwnPassword] = useState('');

  const [syncingYt, setSyncingYt] = useState(false);
  const [markingFees, setMarkingFees] = useState(false);

  function togglePermission(sector: string) {
    setAdminPermissions((prev) =>
      prev.includes(sector) ? prev.filter((s) => s !== sector) : [...prev, sector]
    );
  }

  async function saveInquiryNote(inq: ContactInquiryRecord, nextStatus?: 'unread' | 'resolved') {
    const res = await fetch('/api/contact', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: inq._id,
        status: nextStatus ?? inq.status,
        adminNote: noteDrafts[inq._id] ?? inq.adminNote ?? '',
      }),
    });
    if (res.ok) {
      onFeedback('Inquiry updated.');
      await onRefresh();
    }
  }

  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteForm),
      });
      const data = await res.json();
      if (res.ok) {
        setSiteForm(data.settings);
        onFeedback('Global site settings updated across the entire platform.');
        await onRefresh();
      } else {
        onFeedback(data.error || 'Failed to update settings.');
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSaveAdmin(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...(editingAdminId ? { userId: editingAdminId } : {}),
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      ...(adminPassword ? { password: adminPassword } : {}),
      role: adminRole,
      designation: adminDesignation,
      permissions: adminRole === 'super_admin' ? ['all'] : adminPermissions,
    };

    const res = await fetch('/api/super-admin/admins', {
      method: editingAdminId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error || 'Failed to save admin account.');
      return;
    }

    onFeedback(
      editingAdminId ? 'Admin account & permissions updated.' : 'New admin account created.'
    );
    setEditingAdminId(null);
    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
    setAdminPassword('');
    setAdminRole('admin');
    setAdminDesignation('Sector Administrator');
    setAdminPermissions(['exams', 'results', 'notices']);
    await onRefresh();
  }

  async function handleOwnCredentialUpdate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/super-admin/system', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_own_credentials',
        name: ownName,
        email: ownEmail,
        phone: ownPhone,
        password: ownPassword || undefined,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setOwnPassword('');
      onFeedback('Super Admin credentials updated.');
      await onRefresh();
    } else {
      onFeedback(data.error || 'Could not update Super Admin credentials.');
    }
  }

  async function handleSyncYouTube() {
    setSyncingYt(true);
    try {
      const res = await fetch('/api/super-admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_youtube_lessons' }),
      });
      const data = await res.json();
      if (res.ok) {
        onFeedback(`Synchronized ${data.syncedCount} @Sakibsphysicsphere classes.`);
        await onRefresh();
      }
    } finally {
      setSyncingYt(false);
    }
  }

  async function handleMarkFeesOfficial() {
    setMarkingFees(true);
    try {
      const res = await fetch('/api/super-admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_fees_official' }),
      });
      const data = await res.json();
      if (res.ok) {
        onFeedback(
          `Confirmed official fees on ${data.updatedCount ?? 0} courses (sample fee badges cleared).`
        );
        await onRefresh();
      }
    } finally {
      setMarkingFees(false);
    }
  }

  if (tab === 'inquiries') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-navy-900">
            <Mail className="h-5 w-5 text-electric-600" />
            <span>Support &amp; Contact Inbox ({inquiries.length})</span>
          </h2>
        </div>

        {inquiries.length === 0 ? (
          <p className="text-sm text-slate-500">
            No student or guardian messages have been submitted yet.
          </p>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <div
                key={inq._id}
                className={cn(
                  'rounded-2xl border p-5 space-y-3',
                  inq.status === 'resolved'
                    ? 'border-slate-200 bg-slate-50/70'
                    : 'border-electric-200 bg-electric-50/30'
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase',
                          inq.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        )}
                      >
                        {inq.status || 'unread'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDate(inq.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-heading text-base font-bold text-navy-900">
                      {inq.subject}
                    </h3>
                    <p className="text-xs text-slate-600">
                      From: <strong>{inq.name}</strong> • {inq.phone}
                      {inq.email ? ` • ${inq.email}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        saveInquiryNote(
                          inq,
                          inq.status === 'resolved' ? 'unread' : 'resolved'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {inq.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/contact?id=${inq._id}`, {
                          method: 'DELETE',
                        });
                        onFeedback('Inquiry deleted.');
                        await onRefresh();
                      }}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      aria-label="Delete inquiry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="rounded-xl bg-white p-3 text-sm text-slate-700 border border-slate-200">
                  {inq.message}
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Internal Admin Note..."
                    value={noteDrafts[inq._id] ?? inq.adminNote ?? ''}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [inq._id]: e.target.value,
                      }))
                    }
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => saveInquiryNote(inq)}
                    className="rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'settings') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="font-heading text-xl font-extrabold text-navy-900 mb-1">
          Global Site Settings &amp; Feature Gates
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mb-6">
          Changes saved here take effect immediately across the Homepage, Top Notice Bar,
          Footer, Contact Desk, and Enrollment API gates.
        </p>

        <form onSubmit={saveSiteSettings} className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Top Notice Bar Text
            </label>
            <input
              type="text"
              value={siteForm.topNoticeText}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, topNoticeText: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Bangla Tagline
            </label>
            <input
              type="text"
              value={siteForm.banglaTagline}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, banglaTagline: e.target.value }))
              }
              className="font-bangla w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Hero Badge
            </label>
            <input
              type="text"
              value={siteForm.heroBadge}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, heroBadge: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={siteForm.heroHeadline}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, heroHeadline: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Hero Supporting Text
            </label>
            <textarea
              rows={2}
              value={siteForm.heroDescription}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, heroDescription: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Helpline Phone
            </label>
            <input
              type="text"
              value={siteForm.helplinePhone}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, helplinePhone: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={siteForm.supportEmail}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, supportEmail: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Campus Address
            </label>
            <input
              type="text"
              value={siteForm.campusAddress}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, campusAddress: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Office Hours
            </label>
            <input
              type="text"
              value={siteForm.officeHours}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, officeHours: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              YouTube Channel URL
            </label>
            <input
              type="url"
              value={siteForm.youtubeChannelUrl}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, youtubeChannelUrl: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Facebook Page URL
            </label>
            <input
              type="url"
              value={siteForm.facebookPageUrl}
              onChange={(e) =>
                setSiteForm((p) => ({ ...p, facebookPageUrl: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          {/* Master Gates */}
          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <button
              type="button"
              onClick={() =>
                setSiteForm((p) => ({ ...p, enrollmentOpen: !p.enrollmentOpen }))
              }
              className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200 text-left"
            >
              <div>
                <p className="text-xs font-bold text-navy-900">
                  Course Admissions Gate
                </p>
                <p className="text-[11px] text-slate-500">
                  {siteForm.enrollmentOpen
                    ? 'Open: Students can submit enrollment requests'
                    : 'Paused: Enrollment API rejects new submissions'}
                </p>
              </div>
              {siteForm.enrollmentOpen ? (
                <ToggleRight className="h-7 w-7 text-emerald-600 shrink-0" />
              ) : (
                <ToggleLeft className="h-7 w-7 text-slate-400 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setSiteForm((p) => ({ ...p, freeTrialOpen: !p.freeTrialOpen }))
              }
              className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200 text-left"
            >
              <div>
                <p className="text-xs font-bold text-navy-900">
                  Free Trial Registration Gate
                </p>
                <p className="text-[11px] text-slate-500">
                  {siteForm.freeTrialOpen
                    ? 'Open: Trial registrations active'
                    : 'Closed: Trial form submissions blocked'}
                </p>
              </div>
              {siteForm.freeTrialOpen ? (
                <ToggleRight className="h-7 w-7 text-emerald-600 shrink-0" />
              ) : (
                <ToggleLeft className="h-7 w-7 text-slate-400 shrink-0" />
              )}
            </button>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-electric-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{savingSettings ? 'Saving Settings...' : 'Save Global Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // SUPER ADMIN GOVERNANCE TAB
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Create / Edit Staff Admin & 13-Sector Permissions */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <h2 className="font-heading text-lg font-extrabold text-navy-900">
              {editingAdminId ? 'Edit Admin & Permissions' : 'Create Staff Admin'}
            </h2>
          </div>

          <form onSubmit={handleSaveAdmin} className="space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                required
                placeholder="Phone (01XXXXXXXXX)"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={adminRole}
                onChange={(e) =>
                  setAdminRole(e.target.value as 'admin' | 'super_admin')
                }
                className="rounded-xl border border-slate-300 bg-white px-3 py-2"
              >
                <option value="admin">Delegated Admin</option>
                <option value="super_admin">Co-Super Admin (All)</option>
              </select>
              <input
                type="text"
                placeholder="Designation"
                value={adminDesignation}
                onChange={(e) => setAdminDesignation(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <input
              type="password"
              required={!editingAdminId}
              minLength={6}
              placeholder={
                editingAdminId
                  ? 'New Password (leave blank to keep)'
                  : 'Password (min 6 chars)'
              }
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />

            {adminRole === 'admin' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                <p className="text-xs font-bold text-navy-900">
                  Authorized Sectors ({adminPermissions.length}/13)
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {ALL_ADMIN_SECTORS.map((sec) => (
                    <label
                      key={sec}
                      className="flex items-center gap-1.5 capitalize cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={adminPermissions.includes(sec)}
                        onChange={() => togglePermission(sec)}
                      />
                      <span>{sec}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-electric-600"
              >
                <UserPlus className="h-4 w-4" />
                <span>{editingAdminId ? 'Update Admin' : 'Create Admin'}</span>
              </button>
              {editingAdminId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAdminId(null);
                    setAdminName('');
                    setAdminEmail('');
                    setAdminPhone('');
                    setAdminPassword('');
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Staff Admins List */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
          <h2 className="font-heading text-lg font-extrabold text-navy-900">
            Admin Roster &amp; Sector Access ({admins.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {admins.map((adm) => (
              <div
                key={adm.userId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-navy-900 text-sm">{adm.name}</p>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                        adm.role === 'super_admin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-electric-50 text-electric-700'
                      )}
                    >
                      {adm.role === 'super_admin' ? 'Super Admin' : 'Sub-Admin'}
                    </span>
                    {!adm.isActive && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {adm.phone} • {adm.email} • {adm.designation}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {adm.permissions.map((p) => (
                      <span
                        key={p}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700"
                      >
                        {p === 'all' ? 'ALL 13 SECTORS' : p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAdminId(adm.userId);
                      setAdminName(adm.name);
                      setAdminEmail(adm.email);
                      setAdminPhone(adm.phone);
                      setAdminRole(adm.role);
                      setAdminDesignation(adm.designation);
                      setAdminPermissions(
                        adm.permissions.includes('all')
                          ? [...ALL_ADMIN_SECTORS]
                          : adm.permissions
                      );
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-electric-700 hover:bg-electric-50"
                  >
                    Edit
                  </button>
                  {adm.userId !== currentUser.userId && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch('/api/super-admin/admins', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              userId: adm.userId,
                              isActive: !adm.isActive,
                            }),
                          });
                          await onRefresh();
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        {adm.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(
                            `/api/super-admin/admins?userId=${adm.userId}`,
                            { method: 'DELETE' }
                          );
                          const data = await res.json();
                          if (!res.ok) {
                            onFeedback(data.error || 'Cannot delete admin.');
                          } else {
                            onFeedback('Admin account removed.');
                            await onRefresh();
                          }
                        }}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        aria-label="Delete admin"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Own Credentials + System Health & Backup */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy-900">
            <KeyRound className="h-4 w-4 text-amber-600" />
            <span>My Super Admin Credentials</span>
          </h3>
          <form onSubmit={handleOwnCredentialUpdate} className="grid gap-3 sm:grid-cols-2 text-sm">
            <input
              type="text"
              required
              value={ownName}
              onChange={(e) => setOwnName(e.target.value)}
              placeholder="Name"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="tel"
              required
              value={ownPhone}
              onChange={(e) => setOwnPhone(e.target.value)}
              placeholder="Phone"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="email"
              required
              value={ownEmail}
              onChange={(e) => setOwnEmail(e.target.value)}
              placeholder="Email"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="password"
              minLength={6}
              value={ownPassword}
              onChange={(e) => setOwnPassword(e.target.value)}
              placeholder="New Password (optional)"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
              >
                Update My Credentials
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy-900">
              <Database className="h-4 w-4 text-electric-600" />
              <span>System Database &amp; Tools</span>
            </h3>
            <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-mono-physics text-[11px] font-bold text-amber-300">
              {systemOverview.storageMode}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs">
            {Object.entries(systemOverview.counts).map(([col, count]) => (
              <div
                key={col}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2"
              >
                <span className="capitalize text-slate-500 block truncate">{col}</span>
                <strong className="font-mono-physics text-sm text-navy-900">
                  {count}
                </strong>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/api/super-admin/system?export=true"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-electric-600"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON Backup</span>
            </a>
            <button
              type="button"
              disabled={syncingYt}
              onClick={handleSyncYouTube}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', syncingYt && 'animate-spin')} />
              <span>Sync @Sakibsphysicsphere Classes</span>
            </button>
            <button
              type="button"
              disabled={markingFees}
              onClick={handleMarkFeesOfficial}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {markingFees
                  ? 'Confirming...'
                  : 'Confirm Official Fees (Clear Sample Badges)'}
              </span>
            </button>
          </div>

          {systemOverview.readiness && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Production Launch Readiness
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  {
                    label: 'MongoDB Atlas Connected',
                    ok: Boolean(systemOverview.readiness.mongodbConfigured),
                  },
                  {
                    label: 'Strong JWT Secret Set',
                    ok: Boolean(systemOverview.readiness.jwtSecretConfigured),
                  },
                  {
                    label: 'Cloudinary Storage Ready',
                    ok: Boolean(systemOverview.readiness.cloudinaryConfigured),
                  },
                  {
                    label: 'Canonical Site URL Set',
                    ok: Boolean(systemOverview.readiness.siteUrlConfigured),
                  },
                  {
                    label: 'Login Demo Credentials Hidden',
                    ok: Boolean(systemOverview.readiness.demoAccountsHidden),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-3 py-1.5 font-medium',
                      item.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="font-bold">{item.ok ? 'Ready' : 'Setup Needed'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
