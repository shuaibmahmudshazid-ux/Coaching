'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  PlayCircle,
  Atom,
  BookOpenCheck,
  Target,
  Sparkles,
  Waves,
  Orbit,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SiteSettingsRecord } from '@/types';

interface HeroSectionProps {
  courseCount: number;
  examFormatCount: number;
  siteSettings?: SiteSettingsRecord;
}

type LabMode = 'projectile' | 'wave' | 'orbital';

const LAB_MODES: {
  id: LabMode;
  label: string;
  equation: string;
  subtitle: string;
}[] = [
  {
    id: 'projectile',
    label: 'Projectile',
    equation: 'R = u²sin(2θ)/g',
    subtitle: 'Kinematics & Trajectory Vectors',
  },
  {
    id: 'wave',
    label: 'Harmonic Wave',
    equation: 'y = A sin(kx − ωt)',
    subtitle: 'Superposition & Standing Waves',
  },
  {
    id: 'orbital',
    label: 'Electrostatics',
    equation: 'F = k·q₁q₂/r²',
    subtitle: 'Atomic Orbitals & Central Force',
  },
];

export function HeroSection({
  courseCount,
  examFormatCount,
  siteSettings,
}: HeroSectionProps) {
  const [labMode, setLabMode] = useState<LabMode>('projectile');
  const activeLab = LAB_MODES.find((m) => m.id === labMode) ?? LAB_MODES[0];

  return (
    <section className="relative overflow-hidden bg-aurora-dark text-white">
      {/* Subtle floating equation watermarks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <span className="hidden lg:block absolute left-10 top-12 font-mono-physics text-sm font-semibold text-sky-400/15">
          ∇ × E = −∂B/∂t
        </span>
        <span className="hidden lg:block absolute left-1/2 bottom-10 font-mono-physics text-sm font-semibold text-amber-300/15">
          F = G m₁m₂ / r²
        </span>
        <span className="hidden lg:block absolute right-14 bottom-16 font-mono-physics text-sm font-semibold text-cyan-300/15">
          E = hf = hc / λ
        </span>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-electric-600/15 px-4 py-1.5 text-xs font-bold tracking-wider text-cyan-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>
              {siteSettings?.heroBadge || "BANGLADESH'S CONCEPT-FIRST PHYSICS ACADEMY"}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
            {siteSettings?.heroHeadline &&
            siteSettings.heroHeadline !==
              'Understand Physics. Master Concepts. Achieve Excellence.' ? (
              siteSettings.heroHeadline
            ) : (
              <>
                Understand Physics.{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                  Master Concepts.
                </span>{' '}
                Achieve Excellence.
              </>
            )}
          </h1>

          {/* Bangla Tagline */}
          <div className="inline-flex items-center gap-3 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/15 to-orange-500/10 px-4 py-2.5 backdrop-blur-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#FBBF24] animate-pulse" />
            <p className="font-bangla text-lg sm:text-xl font-bold text-amber-300 tracking-wide">
              {siteSettings?.banglaTagline || 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।'}
            </p>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {siteSettings?.heroDescription ||
              "Build strong fundamentals, develop problem-solving skills and prepare confidently for your academic examinations with Sakib's Physicsphere."}
          </p>

          {/* Primary CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 via-blue-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-glow-blue hover:-translate-y-0.5 hover:from-electric-500 hover:to-indigo-500 transition-all"
            >
              <span>Explore Courses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/free-classes"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-6 py-3.5 text-sm font-bold text-amber-300 backdrop-blur-sm hover:bg-amber-400 hover:text-navy-950 hover:shadow-glow-amber hover:-translate-y-0.5 transition-all"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Join Free Class</span>
            </Link>
          </div>

          {/* 3 Glassmorphic Bento Highlight Tiles */}
          <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
            <div className="glass-panel-dark rounded-2xl p-3.5">
              <div className="font-heading text-lg sm:text-2xl font-extrabold text-white">
                {courseCount} Programs
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200/80 mt-0.5">
                Class 7 to Admission
              </p>
            </div>
            <div className="glass-panel-dark rounded-2xl p-3.5">
              <div className="font-heading text-lg sm:text-2xl font-extrabold text-amber-300">
                {examFormatCount} Formats
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200/80 mt-0.5">
                Daily MCQ to Model Test
              </p>
            </div>
            <div className="glass-panel-dark rounded-2xl p-3.5">
              <div className="font-heading text-lg sm:text-2xl font-extrabold text-cyan-300">
                MCQ + CQ
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200/80 mt-0.5">
                Chapter-Wise Mastery
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Interactive 3-Mode Physics Lab Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="relative glass-panel-dark rounded-3xl p-6 shadow-2xl">
            {/* Floating Equation Pill */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-3.5 right-6 rounded-xl border border-amber-400/40 bg-navy-950/95 px-3.5 py-1.5 font-mono-physics text-xs font-bold text-amber-300 shadow-glow-amber"
            >
              {activeLab.equation}
            </motion.div>

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500/30 to-cyan-500/20 text-cyan-300 ring-1 ring-white/15">
                  <Atom className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Interactive Physics Lab
                  </p>
                  <p className="text-sm font-bold text-white">{activeLab.subtitle}</p>
                </div>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-navy-950/70 p-1 border border-white/10">
              {LAB_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLabMode(m.id)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all',
                    labMode === m.id
                      ? 'bg-gradient-to-r from-electric-600 to-cyan-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  )}
                >
                  {m.id === 'wave' && <Waves className="h-3 w-3" />}
                  {m.id === 'orbital' && <Orbit className="h-3 w-3" />}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            {/* Animated SVG Physics Diagram */}
            <div className="my-4 flex items-center justify-center rounded-2xl bg-[#040916]/90 p-4 border border-white/10">
              {labMode === 'projectile' && (
                <svg viewBox="0 0 340 205" className="w-full h-48" fill="none">
                  <line x1="25" y1="175" x2="320" y2="175" stroke="#334155" strokeWidth="1.5" />
                  <line x1="40" y1="20" x2="40" y2="190" stroke="#334155" strokeWidth="1.5" />
                  {/* Max height marker */}
                  <line
                    x1="170"
                    y1="97"
                    x2="170"
                    y2="175"
                    stroke="#38BDF8"
                    strokeOpacity="0.4"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M 40 175 Q 170 20 300 175"
                    stroke="#FBBF24"
                    strokeWidth="2.8"
                    strokeDasharray="6 4"
                  />
                  <line x1="40" y1="175" x2="98" y2="108" stroke="#22D3EE" strokeWidth="2.4" />
                  <polygon points="101,104 92,107 98,114" fill="#22D3EE" />
                  <text x="106" y="106" fill="#67E8F9" fontSize="11" fontFamily="monospace">
                    u₀ (θ)
                  </text>
                  <text x="176" y="142" fill="#93C5FD" fontSize="10" fontFamily="monospace">
                    H_max
                  </text>
                  <motion.circle
                    r="6.5"
                    fill="#FBBF24"
                    animate={{
                      cx: [40, 105, 170, 235, 300],
                      cy: [175, 110, 97, 110, 175],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <text x="195" y="196" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    R = u²sin(2θ)/g
                  </text>
                </svg>
              )}

              {labMode === 'wave' && (
                <svg viewBox="0 0 340 205" className="w-full h-48" fill="none">
                  <line x1="20" y1="102" x2="320" y2="102" stroke="#334155" strokeWidth="1.4" />
                  <line x1="35" y1="20" x2="35" y2="185" stroke="#334155" strokeWidth="1.4" />
                  <motion.path
                    d="M 35 102 Q 70 35, 105 102 T 175 102 T 245 102 T 315 102"
                    stroke="#22D3EE"
                    strokeWidth="2.6"
                    initial={{ pathLength: 0.15, opacity: 0.5 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                  />
                  <motion.path
                    d="M 35 102 Q 70 169, 105 102 T 175 102 T 245 102 T 315 102"
                    stroke="#FBBF24"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: 0.95 }}
                    transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse' }}
                  />
                  <text x="235" y="34" fill="#67E8F9" fontSize="10" fontFamily="monospace">
                    λ = v / f
                  </text>
                  <text x="200" y="190" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    y = 2A sin(kx)cos(ωt)
                  </text>
                </svg>
              )}

              {labMode === 'orbital' && (
                <svg viewBox="0 0 340 205" className="w-full h-48" fill="none">
                  <ellipse
                    cx="170"
                    cy="102"
                    rx="110"
                    ry="46"
                    transform="rotate(-22 170 102)"
                    stroke="#38BDF8"
                    strokeOpacity="0.65"
                    strokeWidth="1.8"
                  />
                  <ellipse
                    cx="170"
                    cy="102"
                    rx="110"
                    ry="46"
                    transform="rotate(28 170 102)"
                    stroke="#FBBF24"
                    strokeOpacity="0.65"
                    strokeWidth="1.8"
                  />
                  <circle cx="170" cy="102" r="24" fill="#2563EB" fillOpacity="0.22" />
                  <circle cx="170" cy="102" r="11" fill="#FBBF24" />
                  <motion.circle
                    r="5.5"
                    fill="#22D3EE"
                    animate={{
                      cx: [70, 170, 270, 170, 70],
                      cy: [140, 56, 65, 148, 140],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.circle
                    r="5.5"
                    fill="#FCD34D"
                    animate={{
                      cx: [265, 170, 75, 170, 265],
                      cy: [148, 60, 58, 146, 148],
                    }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
                  />
                  <text x="205" y="192" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    L = mvr = nh / 2π
                  </text>
                </svg>
              )}
            </div>

            {/* Concept Pillars Mini-Row */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-3 border border-white/10">
                <BookOpenCheck className="h-4 w-4 text-cyan-300 shrink-0" />
                <span className="text-slate-100 font-medium">Intuitive Derivations</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-3 border border-white/10">
                <Target className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="text-slate-100 font-medium">Board + Admission Ready</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
