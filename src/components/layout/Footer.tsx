import React from 'react';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  Phone,
  Youtube,
  Facebook,
  ArrowUpRight,
  ArrowRight,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import type { SiteSettingsRecord } from '@/types';

export function Footer({ siteSettings }: { siteSettings?: SiteSettingsRecord }) {
  return (
    <footer className="bg-navy-950 text-slate-300">
      {/* Eye-Catching Pre-Footer Academic CTA Band */}
      <div className="relative overflow-hidden bg-gradient-to-r from-electric-700 via-navy-900 to-indigo-950 border-y border-white/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 50%, rgba(251, 191, 36, 0.35), transparent 45%)',
          }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5" /> Start Your Physics Transformation
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
              Ready to Master Physics Conceptually?
            </h2>
            <p className="font-bangla text-sm sm:text-base text-sky-100">
              {siteSettings?.banglaTagline || 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।'} — Join a structured
              batch or watch free classes from @Sakibsphysicsphere today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/enroll"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-glow-amber hover:-translate-y-0.5 transition-all"
            >
              <span>Enroll Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/free-classes"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition-all"
            >
              <PlayCircle className="h-4 w-4 text-amber-300" />
              <span>Watch Free Classes</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Description */}
          <div className="space-y-4">
            <Logo inverted />
            <p className="font-bangla text-sm font-semibold text-amber-400">
              &ldquo;{siteSettings?.banglaTagline || 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।'}&rdquo;
            </p>
            <p className="text-sm leading-relaxed text-slate-400">
              Sakib&apos;s Physicsphere is an academic Physics coaching institution in Bangladesh
              focused on conceptual clarity, analytical problem solving, and structured board &amp;
              admission exam readiness.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={siteSettings?.facebookPageUrl || 'https://www.facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-electric-600 transition-colors"
              >
                <Facebook className="h-4 w-4" />
                <span>Facebook Page</span>
              </a>
              <a
                href={
                  siteSettings?.youtubeChannelUrl ||
                  'https://www.youtube.com/@Sakibsphysicsphere'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-rose-600 transition-colors"
              >
                <Youtube className="h-4 w-4" />
                <span>YouTube Channel</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', href: '/' },
                { label: 'About Us', href: '/about' },
                { label: 'Free Trial Classes', href: '/free-classes' },
                { label: 'Exam & Results', href: '/exams' },
                { label: 'Study Materials', href: '/study-materials' },
                { label: 'Notice Board', href: '/notices' },
                { label: 'Student Portal Login', href: '/login' },
                { label: 'Online Enrollment', href: '/enroll' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-amber-300 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Academic Programs */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Academic Courses
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Class 7–8 Physics Foundation', href: '/courses/class-7-8-physics-foundation' },
                { label: 'Class 9–10 Physics Academic', href: '/courses/class-9-10-physics-academic' },
                { label: 'SSC Physics Complete Prep', href: '/courses/ssc-physics-complete-preparation' },
                { label: 'HSC Physics 1st Paper', href: '/courses/hsc-physics-1st-paper' },
                { label: 'HSC Physics 2nd Paper', href: '/courses/hsc-physics-2nd-paper' },
                { label: 'HSC Physics Full Course', href: '/courses/hsc-physics-full-course' },
                { label: 'Admission Physics Preparation', href: '/courses/admission-physics-preparation' },
              ].map((course) => (
                <li key={course.href}>
                  <Link
                    href={course.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {course.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  {siteSettings?.campusAddress ||
                    "Salam Cycle Goli, Opposite Barishal Govt. Girls' High School, Barishal, Bangladesh"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteSettings?.helplinePhone || '+880 1700-000000'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteSettings?.supportEmail || 'info@physicsphere.edu.bd'}</span>
              </li>
            </ul>
            <div className="mt-5 rounded-xl bg-white/5 p-3.5 border border-white/10 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-white">Academic Office Hours</p>
              <p className="text-slate-400">
                {siteSettings?.officeHours || 'Saturday – Thursday: 9:00 AM – 8:00 PM'}
              </p>
              <Link
                href="/enroll"
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline"
              >
                <span>Apply for Batch Admission</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Sakib&apos;s Physicsphere. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
