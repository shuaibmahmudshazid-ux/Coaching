import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  inverted?: boolean;
  className?: string;
}

export function Logo({ inverted = false, className }: LogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-3 select-none group', className)}>
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 via-electric-600 to-cyan-500 shadow-glow-blue ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <ellipse
            cx="20"
            cy="20"
            rx="14"
            ry="6.5"
            transform="rotate(-28 20 20)"
            stroke="#BAE6FD"
            strokeWidth="1.7"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="14"
            ry="6.5"
            transform="rotate(32 20 20)"
            stroke="#FCD34D"
            strokeWidth="1.7"
          />
          <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
          <circle cx="31.5" cy="14" r="2" fill="#FBBF24" />
          <circle cx="9.5" cy="25.5" r="1.8" fill="#67E8F9" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-heading text-base sm:text-lg font-extrabold tracking-tight',
            inverted ? 'text-white' : 'text-navy-900'
          )}
        >
          Sakib&apos;s{' '}
          <span
            className={cn(
              'bg-clip-text text-transparent',
              inverted
                ? 'bg-gradient-to-r from-sky-300 via-cyan-300 to-amber-300'
                : 'bg-gradient-to-r from-electric-600 via-indigo-600 to-cyan-600'
            )}
          >
            Physicsphere
          </span>
        </span>
        <span
          className={cn(
            'text-[10px] font-semibold uppercase tracking-[0.15em]',
            inverted ? 'text-slate-300' : 'text-slate-500'
          )}
        >
          Concept-First Physics Academy
        </span>
      </div>
    </div>
  );
}
