import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getCurrentSession } from '@/lib/auth';
import { getSiteSettings } from '@/lib/db-service';
import { getSiteUrl } from '@/lib/site-url';

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: '#101D3A',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sakib's Physicsphere | Understand Physics. Master Concepts.",
    template: "%s | Sakib's Physicsphere",
  },
  description:
    "Sakib's Physicsphere is a premier Physics academic coaching platform in Bangladesh for Class 7–10, SSC, HSC 1st & 2nd Paper, Model Tests, and University Admission preparation.",
  alternates: {
    canonical: '/',
  },
  keywords: [
    "Sakib's Physicsphere",
    'Physics Coaching Bangladesh',
    'HSC Physics',
    'SSC Physics',
    'Admission Physics Preparation',
    'Physics Model Test',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    url: siteUrl,
    siteName: "Sakib's Physicsphere",
    title: "Sakib's Physicsphere — Concept-First Physics Coaching in Bangladesh",
    description:
      'Understand Physics. Master Concepts. Achieve Excellence. Structured courses, live exams, and student portal for Class 7–12 & Admission.',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Sakib's Physicsphere | Understand Physics. Master Concepts.",
    description:
      'Concept-first Physics coaching in Bangladesh for Class 7–10, SSC, HSC, Model Tests, and University Admission.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, siteSettings] = await Promise.all([
    getCurrentSession(),
    getSiteSettings(),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: "Sakib's Physicsphere",
    url: siteUrl,
    description:
      "Concept-first Physics academic coaching institution in Bangladesh for Class 7–10, SSC, HSC, and University Admission preparation.",
    telephone: siteSettings.helplinePhone,
    email: siteSettings.supportEmail,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteSettings.campusAddress,
      addressCountry: 'BD',
    },
    sameAs: [
      siteSettings.youtubeChannelUrl,
      siteSettings.facebookPageUrl,
    ].filter(Boolean),
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-ink-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar initialUser={session} siteSettings={siteSettings} />
        <main className="flex-1">{children}</main>
        <Footer siteSettings={siteSettings} />
      </body>
    </html>
  );
}
