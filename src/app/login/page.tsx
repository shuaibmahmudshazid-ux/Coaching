import React from 'react';
import type { Metadata } from 'next';
import {
  LoginFormClient,
  type DemoAccountOption,
} from '@/components/auth/LoginFormClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Portal Login',
  description:
    "Sign in to Sakib's Physicsphere Student Portal or Academic Administration Control Center.",
};

export default function LoginPage() {
  const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS === 'true';

  const demoAccounts: DemoAccountOption[] | undefined = showDemo
    ? [
        {
          label: 'Demo Student',
          identifier: process.env.DEMO_STUDENT_PHONE || '01800000001',
          password: process.env.DEMO_STUDENT_PASSWORD || 'Student@Physics2026',
          badgeClass: 'bg-electric-600',
        },
        {
          label: 'Super Admin (All Sectors)',
          identifier:
            process.env.SUPER_ADMIN_PHONE ||
            process.env.DEMO_ADMIN_PHONE ||
            '01700000000',
          password:
            process.env.SUPER_ADMIN_PASSWORD ||
            process.env.DEMO_ADMIN_PASSWORD ||
            'Admin@Physics2026',
          badgeClass: 'bg-navy-900',
        },
        {
          label: 'Moderator (Exams/Notices)',
          identifier: process.env.DEMO_MOD_PHONE || '01700000002',
          password: process.env.DEMO_MOD_PASSWORD || 'Mod@Physics2026',
          badgeClass: 'bg-slate-700',
        },
      ]
    : undefined;

  return <LoginFormClient demoAccounts={demoAccounts} />;
}
