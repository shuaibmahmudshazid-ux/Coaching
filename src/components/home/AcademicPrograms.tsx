'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Filter } from 'lucide-react';
import { CourseCard } from '@/components/courses/CourseCard';
import { cn } from '@/lib/utils';
import type { CourseRecord } from '@/types';

const CATEGORIES = [
  'All',
  'Class 7–8',
  'Class 9–10 / SSC',
  'HSC',
  'Model Test',
  'Admission',
] as const;

const MODES = ['All', 'Online', 'Offline', 'Combo'] as const;

export function AcademicPrograms({
  courses,
  compact = false,
}: {
  courses: CourseRecord[];
  compact?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMode, setSelectedMode] = useState<string>('All');
  const hasSampleFees = courses.some((c) => c.isSampleFee);

  const filtered = useMemo(() => {
    if (compact) {
      return courses.slice(0, 3);
    }
    return courses.filter((c) => {
      const catMatch = selectedCategory === 'All' || c.category === selectedCategory;
      const modeMatch = selectedMode === 'All' || c.deliveryMode === selectedMode;
      return catMatch && modeMatch;
    });
  }, [courses, selectedCategory, selectedMode, compact]);

  return (
    <section
      id="academic-programs"
      className={compact ? 'bg-aurora-light py-12' : 'bg-aurora-light py-14'}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-electric-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-electric-700 ring-1 ring-electric-600/20">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{compact ? 'Featured Academic Programs' : 'Academic Programs'}</span>
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
              {compact
                ? 'Core Physics Programs at a Glance'
                : 'Structured Physics Programs for Every Academic Stage'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {compact
                ? 'Explore our core academic tracks designed for strong Physics conceptual mastery.'
                : 'Filter by class level or delivery mode to choose the right batch for your academic stage.'}
              {hasSampleFees &&
                ' Sample fees shown on marked cards are editable via the Admin Control Center.'}
            </p>
          </div>

          {compact ? (
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 self-start rounded-2xl bg-gradient-to-r from-electric-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-glow-blue transition-all hover:opacity-95"
            >
              <span>View All {courses.length} Courses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            /* Delivery Mode Selector */
            <div className="flex items-center gap-1 rounded-2xl bg-white p-1.5 border border-slate-200/90 shadow-card self-start">
              <Filter className="h-4 w-4 text-slate-400 ml-2 mr-1" />
              {MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSelectedMode(mode)}
                  className={cn(
                    'rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all',
                    selectedMode === mode
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        {!compact && (
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs sm:text-sm font-bold border transition-all',
                  selectedCategory === cat
                    ? 'border-transparent bg-gradient-to-r from-electric-600 to-indigo-600 text-white shadow-glow-blue'
                    : 'border-slate-200 bg-white text-ink-700 hover:border-electric-400 hover:text-electric-700 shadow-sm'
                )}
              >
                {cat === 'All' ? `All Programs (${courses.length})` : cat}
              </button>
            ))}
          </div>
        )}

        {/* Program Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No programs match the selected category and delivery mode filter.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
