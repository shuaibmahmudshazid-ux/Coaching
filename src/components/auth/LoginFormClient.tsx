'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LogIn,
  Loader2,
  AlertCircle,
  KeyRound,
  ChevronDown,
  Eye,
  EyeOff,
  HelpCircle,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { isAdminRole } from '@/lib/utils';

export interface DemoAccountOption {
  label: string;
  identifier: string;
  password: string;
  badgeClass: string;
}

function LoginFormInner({ demoAccounts }: { demoAccounts?: DemoAccountOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  async function submitLogin(idValue: string, passValue: string) {
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: idValue, password: passValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid credentials.');
      } else {
        const destination =
          nextPath || (isAdminRole(data.user.role) ? '/admin' : '/portal');
        router.push(destination);
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error while logging in.');
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitLogin(identifier, password);
  }

  return (
    <div className="min-h-[80vh] bg-physics-blueprint flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-elevated">
        <div className="text-center space-y-2 mb-6">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-navy-900 pt-2">
            Student &amp; Admin Portal Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Sign in using your registered phone number or email address.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Phone Number or Email *
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="01XXXXXXXXX or email@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-navy-900 mb-1.5"
            >
              Password *
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-navy-900"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-electric-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-electric-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-xs text-slate-600">
          <p>
            New student?{' '}
            <Link href="/register" className="font-bold text-electric-600 hover:underline">
              Create Student Account
            </Link>
          </p>
          <p className="inline-flex items-center justify-center gap-1 text-[11px] text-slate-500">
            <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Need password assistance?{' '}
              <Link href="/contact" className="font-semibold text-navy-900 hover:underline">
                Contact Academic Support Desk
              </Link>
            </span>
          </p>
        </div>

        {/* Collapsible Demo Access Helper — ONLY rendered when explicitly enabled in env */}
        {demoAccounts && demoAccounts.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowDemo((p) => !p)}
              className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-100"
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-amber-600" />
                Demo Evaluation Accounts
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showDemo ? 'rotate-180' : ''}`}
              />
            </button>

            {showDemo && (
              <div className="mt-2.5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                {demoAccounts.map((acc, idx) => (
                  <div
                    key={acc.label}
                    className={`flex items-center justify-between gap-2 ${
                      idx > 0 ? 'border-t border-slate-200 pt-2' : ''
                    }`}
                  >
                    <div>
                      <p className="font-bold text-navy-900">{acc.label}</p>
                      <p className="text-slate-600">
                        {acc.identifier} / {acc.password}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier(acc.identifier);
                        setPassword(acc.password);
                      }}
                      className={`rounded-lg px-2.5 py-1 font-bold text-white ${acc.badgeClass}`}
                    >
                      Fill
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function LoginFormClient({ demoAccounts }: { demoAccounts?: DemoAccountOption[] }) {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading login...</div>}>
      <LoginFormInner demoAccounts={demoAccounts} />
    </Suspense>
  );
}
