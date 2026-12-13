'use client';

import React, { useState } from 'react';
import { ChevronDown, BookOpen, HelpCircle } from 'lucide-react';
import type { CourseFaq, SyllabusChapter } from '@/types';
import { cn } from '@/lib/utils';

export function SyllabusAccordion({ syllabus }: { syllabus: SyllabusChapter[] }) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="space-y-3">
      {syllabus.map((chapter, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={`${chapter.chapterNumber}-${chapter.chapterTitle}`}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric-50 font-heading text-xs font-bold text-electric-700">
                  {String(chapter.chapterNumber).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="font-heading text-sm sm:text-base font-bold text-navy-900">
                    {chapter.chapterTitle}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {chapter.lectureCount} Lectures • {chapter.examCount} Evaluations
                  </p>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-slate-400 transition-transform',
                  isOpen && 'rotate-180 text-electric-600'
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Core Topics Covered
                </p>
                <div className="flex flex-wrap gap-2">
                  {chapter.topics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-ink-700 border border-slate-200"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-electric-600" />
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function FaqAccordion({ faqs }: { faqs: CourseFaq[] }) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5 font-heading text-sm font-bold text-navy-900">
                <HelpCircle className="h-4 w-4 text-electric-600 shrink-0" />
                {faq.question}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-slate-400 transition-transform shrink-0',
                  isOpen && 'rotate-180'
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600 leading-relaxed">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
