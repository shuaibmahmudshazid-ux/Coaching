import React from 'react';
import {
  Lightbulb,
  GraduationCap,
  Layers,
  CalendarCheck,
  FileSpreadsheet,
  MessageSquareQuote,
  LineChart,
  UserCheck,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Concept-Based Physics Learning',
    description:
      'Every formula is derived visually from physical intuition so students understand why equations work instead of memorizing.',
    Icon: Lightbulb,
    accent: 'bg-gradient-to-br from-amber-50 to-orange-100 text-amber-600 border-amber-200',
  },
  {
    title: 'Experienced Teaching',
    description:
      'Structured academic delivery aligned with NCTB SSC, HSC, and Bangladeshi university admission exam standards.',
    Icon: GraduationCap,
    accent: 'bg-gradient-to-br from-electric-50 to-sky-100 text-electric-600 border-electric-200',
  },
  {
    title: 'Chapter-Wise Practice',
    description:
      'Dedicated practice banks, mathematical problem sets, and formula sheets organized chapter by chapter.',
    Icon: Layers,
    accent: 'bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 border-indigo-200',
  },
  {
    title: 'Regular Examinations',
    description:
      'Continuous academic discipline with Daily MCQs, Weekly evaluations, Monthly reviews, and Full Model Tests.',
    Icon: CalendarCheck,
    accent: 'bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-600 border-emerald-200',
  },
  {
    title: 'MCQ & CQ Preparation',
    description:
      'Balanced mastery of fast 25-mark MCQ calculations and structured board-standard Creative Questions (CQ).',
    Icon: FileSpreadsheet,
    accent: 'bg-gradient-to-br from-cyan-50 to-sky-100 text-cyan-700 border-cyan-200',
  },
  {
    title: 'Doubt Solving Support',
    description:
      'Dedicated problem-solving clinics and post-lecture Q&A sessions so no conceptual gap is left unresolved.',
    Icon: MessageSquareQuote,
    accent: 'bg-gradient-to-br from-rose-50 to-pink-100 text-rose-600 border-rose-200',
  },
  {
    title: 'Performance Tracking',
    description:
      'Automated scorecards inside the Student Portal break down accuracy percentages and chapter-level strengths.',
    Icon: LineChart,
    accent: 'bg-gradient-to-br from-violet-50 to-purple-100 text-violet-600 border-violet-200',
  },
  {
    title: 'Personalized Learning',
    description:
      'Flexible Online, Offline, and Combo tracks with recorded lecture archives for self-paced revision anytime.',
    Icon: UserCheck,
    accent: 'bg-gradient-to-br from-teal-50 to-emerald-100 text-teal-600 border-teal-200',
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-white border-y border-slate-200/80 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-2.5">
          <span className="inline-block rounded-full bg-electric-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-electric-700 ring-1 ring-electric-600/15">
            Why Choose Sakib&apos;s Physicsphere
          </span>
          <h2 className="font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Engineered for Deep Physics Mastery
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            An institutional academic ecosystem combining concept clarity, regular testing, and
            actionable performance diagnostics.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ title, description, Icon, accent }, idx) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-50/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-elevated hover:border-electric-400/50"
            >
              {/* Top accent bar on hover */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-electric-600 via-cyan-500 to-amber-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="flex items-center justify-between">
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-110 ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono-physics text-xs font-bold text-slate-300 group-hover:text-electric-400 transition-colors">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <h3 className="mt-4 font-heading text-base font-bold text-navy-900 group-hover:text-electric-700 transition-colors">
                {title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
