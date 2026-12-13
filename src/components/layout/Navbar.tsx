'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  PhoneCall,
  UserCheck,
  LogIn,
  ArrowRight,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { cn, isAdminRole } from '@/lib/utils';
import type { SessionUser, SiteSettingsRecord } from '@/types';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/courses', label: 'Courses' },
  { href: '/free-classes', label: 'Free Classes' },
  { href: '/exams', label: 'Exam & Results' },
  { href: '/study-materials', label: 'Study Materials' },
  { href: '/notices', label: 'Notices' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({
  initialUser,
  siteSettings,
}: {
  initialUser?: SessionUser | null;
  siteSettings?: SiteSettingsRecord;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(initialUser ?? null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setUser(initialUser ?? null);
  }, [initialUser]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Cosmic Top Announcement Strip */}
      <div className="bg-gradient-to-r from-[#050A18] via-navy-950 to-[#0D1F45] text-slate-200 text-xs border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              <Sparkles className="h-3 w-3" />
              Live
            </span>
            <p className="truncate text-slate-200">
              {siteSettings?.topNoticeText || 'SSC, HSC & Admission Physics Batches Open'}{' '}
              <span className="text-slate-500 mx-1">•</span>{' '}
              <span className="font-bangla font-semibold text-amber-300">
                {siteSettings?.banglaTagline || 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।'}
              </span>
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <PhoneCall className="h-3.5 w-3.5 text-amber-400" />
              <span>
                Helpline: {siteSettings?.helplinePhone || '+880 1700-000000'}
              </span>
            </Link>
            <span className="text-slate-700">|</span>
            <Link
              href="/free-classes"
              className="text-cyan-300 hover:text-white font-semibold transition-colors"
            >
              Free Trial Class
            </Link>
          </div>
        </div>
      </div>

      {/* Main Translucent Glass Navigation */}
      <nav
        aria-label="Primary navigation"
        className={cn(
          'w-full transition-all duration-300 border-b',
          scrolled
            ? 'bg-white/90 backdrop-blur-xl shadow-elevated border-slate-200/80'
            : 'bg-white/85 backdrop-blur-lg border-slate-200/70'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0" aria-label="Sakib's Physicsphere Home">
            <Logo />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-xl px-2.5 py-2 text-[13px] font-medium transition-all duration-150 whitespace-nowrap',
                    active
                      ? 'bg-electric-50/90 text-electric-700 font-semibold ring-1 ring-electric-600/20 shadow-sm'
                      : 'text-ink-700 hover:bg-slate-100/80 hover:text-navy-900'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right-side CTA Buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <>
                <Link
                  href={isAdminRole(user.role) ? '/admin' : '/portal'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-900/15 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-navy-900 hover:bg-electric-50 hover:border-electric-400/40 transition-all"
                >
                  {isAdminRole(user.role) ? (
                    <ShieldCheck className="h-4 w-4 text-electric-600" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-electric-600" />
                  )}
                  <span>
                    {user.role === 'super_admin'
                      ? 'Super Admin'
                      : user.role === 'admin'
                        ? 'Admin Panel'
                        : 'Student Portal'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                  title="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:border-electric-600 hover:text-electric-600 hover:bg-electric-50/50 transition-all"
              >
                <LogIn className="h-4 w-4" />
                <span>Student Login</span>
              </Link>
            )}

            <Link
              href="/enroll"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-sm hover:shadow-glow-amber hover:-translate-y-0.5 transition-all"
            >
              <span>Enroll Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex xl:hidden items-center justify-center rounded-xl border border-slate-200 p-2 text-navy-900 hover:bg-slate-100"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white/95 backdrop-blur-xl px-4 pb-5 pt-3 shadow-xl">
            <div className="grid gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      active
                        ? 'bg-electric-50 text-electric-700 font-semibold'
                        : 'text-ink-700 hover:bg-slate-100'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 grid gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-2">
              {user ? (
                <>
                  <Link
                    href={isAdminRole(user.role) ? '/admin' : '/portal'}
                    className="flex items-center justify-center gap-2 rounded-xl border border-navy-900/20 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-navy-900"
                  >
                    <UserCheck className="h-4 w-4 text-electric-600" />
                    <span>
                      {user.role === 'super_admin'
                        ? 'Super Admin'
                        : user.role === 'admin'
                          ? 'Admin Panel'
                          : 'Student Portal'}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-navy-900"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Student Login</span>
                </Link>
              )}
              <Link
                href="/enroll"
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-bold text-navy-950"
              >
                <span>Enroll Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
