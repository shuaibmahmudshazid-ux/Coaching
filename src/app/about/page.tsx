import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Atom, Lightbulb, Target, CheckCircle2, ArrowRight } from 'lucide-react';
import { listTestimonials } from '@/lib/db-service';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    "Learn about Sakib's Physicsphere's concept-first teaching philosophy for Bangladeshi SSC, HSC, and University Admission students.",
};

export default async function AboutPage() {
  const testimonials = await listTestimonials(false);

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-aurora-dark border-b border-white/10 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Our Mission &amp; Philosophy
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            About Sakib&apos;s Physicsphere
          </h1>
          <p className="mt-2 font-bangla text-lg font-bold text-amber-300">
            &ldquo;মুখস্থ নয়, ফিজিক্স শিখো বুঝে।&rdquo;
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card space-y-4">
          <h2 className="font-heading text-2xl font-extrabold text-navy-900">
            Replacing Formula Memorization with Scientific Intuition
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Founded by Physics instructor <strong>Mahmudul Hasan Sakib</strong> (8+ years of
            offline and online teaching experience), Sakib&apos;s Physicsphere was built to solve a
            widespread challenge in Bangladeshi academic coaching: students often memorize dozens of
            equations without grasping the physical story behind them. When board creative questions
            (CQ) or admission tests twist a scenario, memorized shortcuts break down.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our curriculum connects visual diagrams, calculus/algebra derivations, and real-world
            experiments directly to NCTB Class 7–10, SSC, HSC 1st &amp; 2nd Paper, and Engineering
            &amp; Varsity Admission problems.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Atom className="h-8 w-8 text-electric-600" />
            <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
              First-Principles Teaching
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Every chapter begins with physical intuition and graphical interpretation before
              formal equations.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Target className="h-8 w-8 text-amber-600" />
            <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
              Structured Evaluation
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Daily MCQs, Weekly CQs, Monthly tests, and Model Tests keep preparation measurable.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <Lightbulb className="h-8 w-8 text-emerald-600" />
            <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
              Data-Driven Progress
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Portal exam analytics highlight chapter-wise strengths and target areas needing
              revision.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-navy-900 p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="font-heading text-xl font-bold">
              Ready to experience concept-first Physics?
            </h3>
            <ul className="flex flex-wrap gap-4 text-xs text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amber-400" /> Class 7–12 &amp; Admission
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amber-400" /> Free Sample Lectures
              </li>
            </ul>
          </div>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-navy-950 hover:bg-amber-400"
          >
            <span>Browse All Courses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-12">
        <WhyChooseUs />
        <TestimonialsSection testimonials={testimonials} />
      </div>
    </div>
  );
}
