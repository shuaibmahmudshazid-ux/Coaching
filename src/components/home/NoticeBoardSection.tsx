'use client';

import React, { useState } from 'react';
import { Bell, Pin, Calendar, X, ChevronRight } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import type { NoticeRecord } from '@/types';

const NOTICE_CATEGORIES = [
  'All',
  'New Batch Announcements',
  'Exam Schedules',
  'Class Routine Updates',
  'Admission Notices',
  'Important Announcements',
] as const;

export function NoticeBoardSection({ notices }: { notices: NoticeRecord[] }) {
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [activeNotice, setActiveNotice] = useState<NoticeRecord | null>(null);

  const visible = notices.filter(
    (n) => selectedCat === 'All' || n.category === selectedCat
  );

  return (
    <section
      id="notice-board"
      className="bg-white border-t border-slate-200/80 py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300 shadow-sm">
            <Bell className="h-3.5 w-3.5" /> Official Notice Board
          </span>
          <h2 className="font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Academic Announcements, Exam Schedules &amp; Routines
          </h2>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {NOTICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-bold border transition-all',
                selectedCat === cat
                  ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-electric-500 hover:bg-white'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {visible.map((notice) => (
            <button
              key={notice._id}
              type="button"
              onClick={() => setActiveNotice(notice)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-5 pl-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-electric-400 hover:bg-white hover:shadow-card"
            >
              <span
                className={cn(
                  'absolute inset-y-0 left-0 w-1.5',
                  notice.isPinned
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500'
                    : 'bg-gradient-to-b from-electric-500 to-cyan-500'
                )}
              />
              <div className="w-full">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-lg bg-electric-50 px-2.5 py-0.5 font-bold text-electric-700 ring-1 ring-electric-600/15">
                    {notice.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                    {notice.isPinned && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(notice.publishedAt)}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-base font-bold text-navy-900 group-hover:text-electric-600 transition-colors">
                  {notice.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2">
                  {notice.summary}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-electric-600 group-hover:translate-x-1 transition-transform">
                <span>Read Full Notice</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Notice Modal */}
      {activeNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-lg bg-electric-50 px-2.5 py-0.5 text-xs font-bold text-electric-700">
                  {activeNotice.category}
                </span>
                <h4 className="mt-2 font-heading text-lg font-extrabold text-navy-900">
                  {activeNotice.title}
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Published: {formatDate(activeNotice.publishedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close notice"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {activeNotice.content}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
