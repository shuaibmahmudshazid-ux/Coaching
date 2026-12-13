import React from 'react';
import { Quote, ShieldCheck, Info } from 'lucide-react';
import type { TestimonialRecord } from '@/types';

export function TestimonialsSection({
  testimonials,
}: {
  testimonials: TestimonialRecord[];
}) {
  const hasSampleTestimonials = testimonials.some((t) => t.isSampleDemo);

  return (
    <section className="bg-aurora-light py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block rounded-full bg-electric-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-electric-700 ring-1 ring-electric-600/15">
              Student Voices
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Student Feedback &amp; Learning Experience
            </h2>
            <p className="text-sm text-slate-600">
              Achievements are displayed strictly when verified by academic administration.
            </p>
          </div>
          {hasSampleTestimonials && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2 text-xs font-medium text-amber-800 self-start shadow-sm">
              <Info className="h-4 w-4 shrink-0" />
              <span>Sample demo testimonials — editable in Admin Control Center</span>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <article
              key={t._id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-electric-600 via-cyan-500 to-amber-400" />
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-electric-50 text-electric-600">
                    <Quote className="h-5 w-5" />
                  </div>
                  {t.isSampleDemo && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                      Sample Entry
                    </span>
                  )}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-700">
                  &ldquo;{t.feedback}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                {t.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.photoUrl}
                    alt={t.studentName}
                    className="h-11 w-11 rounded-full object-cover border-2 border-electric-200"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-900 via-electric-600 to-cyan-600 font-heading text-sm font-bold text-white shadow-sm">
                    {t.avatarInitials}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-sm font-bold text-navy-900">
                    {t.studentName}
                  </h3>
                  <p className="truncate text-xs text-slate-500">{t.classBatch}</p>
                  {t.isAchievementVerified && t.achievement && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                      <ShieldCheck className="h-3 w-3" />
                      {t.achievement}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
