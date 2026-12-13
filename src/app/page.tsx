import React from 'react';
import {
  getSiteSettings,
  listBanners,
  listCourses,
  listExams,
  listLessons,
  listNotices,
} from '@/lib/db-service';
import { HeroSection } from '@/components/home/HeroSection';
import { PromoCarousel } from '@/components/home/PromoCarousel';
import { AcademicPrograms } from '@/components/home/AcademicPrograms';
import { PlatformBentoHub } from '@/components/home/PlatformBentoHub';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [courses, banners, freeLessons, exams, notices, siteSettings] = await Promise.all([
    listCourses(false),
    listBanners(false),
    listLessons({ freeOnly: true }),
    listExams(),
    listNotices(false),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-slate-50">
      <HeroSection
        courseCount={courses.length}
        examFormatCount={7}
        siteSettings={siteSettings}
      />
      <PromoCarousel banners={banners} />
      <AcademicPrograms courses={courses} compact />
      <PlatformBentoHub freeLessons={freeLessons} exams={exams} notices={notices} />
    </div>
  );
}
