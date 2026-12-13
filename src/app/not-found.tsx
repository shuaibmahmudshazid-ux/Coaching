import React from 'react';
import Link from 'next/link';
import { Atom, ArrowLeft, BookOpen, PlayCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] bg-aurora-dark text-white flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full rounded-3xl border border-white/15 bg-white/5 p-8 sm:p-10 text-center backdrop-blur-md shadow-2xl space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-electric-600/25 border border-cyan-400/30 text-amber-300">
          <Atom className="h-8 w-8" />
        </div>

        <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 font-mono-physics text-xs font-bold uppercase tracking-wider text-amber-300">
          HTTP 404 • Trajectory Lost
        </span>

        <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">
          404 — Page Out of Orbit
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          The page or course link you requested could not be located. Return to our academic
          hub or explore active Physics programs below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-navy-950 hover:bg-amber-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Homepage</span>
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
          >
            <BookOpen className="h-4 w-4 text-sky-300" />
            <span>Browse Courses</span>
          </Link>
          <Link
            href="/free-classes"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 transition-colors"
          >
            <PlayCircle className="h-4 w-4 text-amber-300" />
            <span>Free Classes</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
