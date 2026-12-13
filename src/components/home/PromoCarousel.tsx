'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import type { BannerRecord } from '@/types';
import { cn } from '@/lib/utils';

const ACCENT_STYLES: Record<
  BannerRecord['themeAccent'],
  { bg: string; badge: string; eq: string; spotlight: string }
> = {
  electric: {
    bg: 'from-[#0B1736] via-electric-700 to-indigo-900',
    badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-300/35',
    eq: 'text-cyan-200',
    spotlight: 'rgba(34, 211, 238, 0.25)',
  },
  amber: {
    bg: 'from-[#091124] via-amber-800 to-[#162850]',
    badge: 'bg-amber-400/20 text-amber-200 border-amber-300/35',
    eq: 'text-amber-200',
    spotlight: 'rgba(251, 191, 36, 0.25)',
  },
  indigo: {
    bg: 'from-indigo-950 via-[#101D3A] to-electric-700',
    badge: 'bg-indigo-400/20 text-indigo-200 border-indigo-300/35',
    eq: 'text-indigo-200',
    spotlight: 'rgba(129, 140, 248, 0.25)',
  },
  emerald: {
    bg: 'from-[#061523] via-teal-800 to-navy-900',
    badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/35',
    eq: 'text-emerald-200',
    spotlight: 'rgba(52, 211, 153, 0.22)',
  },
  rose: {
    bg: 'from-[#0E1029] via-rose-900 to-navy-900',
    badge: 'bg-rose-400/20 text-rose-200 border-rose-300/35',
    eq: 'text-rose-200',
    spotlight: 'rgba(251, 113, 133, 0.22)',
  },
};

export function PromoCarousel({ banners }: { banners: BannerRecord[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  const currentIdx = index % banners.length;
  const active = banners[currentIdx];
  const theme = ACCENT_STYLES[active.themeAccent] || ACCENT_STYLES.electric;

  return (
    <section
      aria-label="Academic promotions"
      className="mx-auto max-w-7xl px-4 -mt-6 relative z-20 pb-8 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl shadow-elevated border border-white/20 ring-1 ring-navy-900/10">
        <AnimatePresence mode="wait">
          <motion.div
            key={active._id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35 }}
            className={cn(
              'relative bg-gradient-to-r px-6 py-9 text-white sm:px-12 sm:py-11',
              theme.bg
            )}
          >
            {/* Radial spotlight & subtle grid */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 82% 35%, ${theme.spotlight}, transparent 48%), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)`,
                backgroundSize: '100% 100%, 34px 34px, 34px 34px',
              }}
            />

            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl space-y-3">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-wider backdrop-blur-sm',
                    theme.badge
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {active.badge}
                </span>
                <h2 className="font-heading text-2xl font-extrabold sm:text-3xl text-white">
                  {active.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {active.subtitle}
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                <div
                  className={cn(
                    'hidden md:block rounded-xl border border-white/15 bg-navy-950/45 px-3.5 py-1.5 font-mono-physics text-sm font-bold backdrop-blur-md',
                    theme.eq
                  )}
                >
                  {active.physicsEquationTag}
                </div>
                <Link
                  href={active.ctaHref || '/courses'}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-glow-amber hover:-translate-y-0.5 transition-all"
                >
                  <span>{active.ctaText}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Sleek Controls */}
        {banners.length > 1 && (
          <div className="flex items-center justify-between bg-[#050A18] px-6 py-3 text-white border-t border-white/10">
            <div className="flex items-center gap-3">
              <span className="font-mono-physics text-[11px] font-bold text-slate-400">
                {String(currentIdx + 1).padStart(2, '0')} /{' '}
                {String(banners.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5">
                {banners.map((b, i) => (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show banner ${i + 1}: ${b.title}`}
                    className={cn(
                      'h-2 rounded-full transition-all',
                      i === currentIdx
                        ? 'w-7 bg-gradient-to-r from-amber-400 to-orange-500'
                        : 'w-2 bg-slate-700 hover:bg-slate-500'
                    )}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + banners.length) % banners.length)
                }
                aria-label="Previous banner"
                className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
                aria-label="Next banner"
                className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
