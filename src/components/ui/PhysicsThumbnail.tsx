import React from 'react';
import { Atom, Compass, Cpu, Flame, Orbit, Sparkles, Waves, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PhysicsThumbnailProps {
  slug: string;
  category: string;
  deliveryMode?: string;
  thumbnailUrl?: string;
  className?: string;
}

const THEME_MAP: Record<
  string,
  {
    gradient: string;
    equation: string;
    tag: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  'Class 7–8': {
    gradient: 'from-[#08203E] via-[#133B6B] to-[#0E7490]',
    equation: 'v = s / t  •  F = ma',
    tag: 'JUNIOR FOUNDATION',
    Icon: Compass,
  },
  'Class 9–10 / SSC': {
    gradient: 'from-[#060C1D] via-[#162D6B] to-[#2563EB]',
    equation: 'v² = u² + 2as  •  V = IR',
    tag: 'NCTB SSC PHYSICS',
    Icon: Zap,
  },
  HSC: {
    gradient: 'from-[#0B112B] via-[#1E1B4B] to-[#1D4ED8]',
    equation: 'τ = Iα  •  ∮ E·dA = Q/ε₀',
    tag: 'HIGHER SECONDARY',
    Icon: Atom,
  },
  'Model Test': {
    gradient: 'from-[#0F172A] via-[#281A18] to-[#B45309]',
    equation: 'η = (1 − T₂/T₁) × 100%',
    tag: 'BOARD MODEL TEST',
    Icon: Flame,
  },
  Admission: {
    gradient: 'from-[#060C1D] via-[#1E296B] to-[#4338CA]',
    equation: 'd²x/dt² + ω²x = 0',
    tag: 'BUET • DU A-UNIT',
    Icon: Orbit,
  },
};

export function PhysicsThumbnail({
  slug,
  category,
  deliveryMode = 'Combo',
  thumbnailUrl,
  className,
}: PhysicsThumbnailProps) {
  const theme = THEME_MAP[category] ?? THEME_MAP['HSC'];
  const IconComp =
    slug.includes('2nd-paper')
      ? Cpu
      : slug.includes('crash')
        ? Sparkles
        : slug.includes('1st-paper')
          ? Waves
          : theme.Icon;

  const hasCustomImage = Boolean(
    thumbnailUrl &&
      (thumbnailUrl.startsWith('http://') ||
        thumbnailUrl.startsWith('https://') ||
        thumbnailUrl.startsWith('/uploads/'))
  );

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-gradient-to-br p-5 text-white',
        theme.gradient,
        className
      )}
    >
      {hasCustomImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnailUrl}
            alt={slug}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/45 to-navy-950/45" />
        </>
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'radial-gradient(circle at 85% 20%, rgba(251, 191, 36, 0.28), transparent 45%), radial-gradient(circle at 15% 85%, rgba(34, 211, 238, 0.22), transparent 45%)',
            }}
          />
          <svg
            viewBox="0 0 320 160"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="270" cy="30" r="65" stroke="#67E8F9" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="270" cy="30" r="95" stroke="#FCD34D" strokeWidth="0.9" />
            <path
              d="M0 120 Q 50 85, 100 120 T 200 120 T 320 120"
              stroke="#60A5FA"
              strokeWidth="1.6"
            />
          </svg>
        </>
      )}

      <div className="relative z-10 flex h-full flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-navy-950/50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 backdrop-blur-md ring-1 ring-white/20">
            {theme.tag}
          </span>
          <span className="rounded-lg bg-gradient-to-r from-electric-600 to-cyan-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            {deliveryMode}
          </span>
        </div>

        <div className="flex items-end justify-between gap-3 pt-2">
          <div className="font-mono-physics text-[11px] font-medium text-cyan-100 bg-navy-950/55 px-2.5 py-1 rounded-lg border border-white/15 backdrop-blur-md">
            {theme.equation}
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-amber-300 ring-1 ring-white/25 backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
            <IconComp className="h-5 w-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
