# Sakib's Physicsphere — Academic Physics Coaching Platform

**Sakib's Physicsphere** (*"মুখস্থ নয়, ফিজিক্স শিখো বুঝে।"*) is a production-ready Next.js 15 + TypeScript + Tailwind CSS + MongoDB Atlas/Mongoose EdTech platform built for academic Physics education in Bangladesh (Class 7–10, SSC, HSC 1st & 2nd Paper, Model Tests, and University Admission preparation).

---

## Core Architecture & Features

- **Compact Visual Homepage (`/`)**: Hero with Interactive 3-Mode Physics Lab (Projectile Motion, Harmonic Wave, Electrostatics), Promotional Carousel, Featured Course Preview, and Platform Bento Hub linking directly to dedicated sections.
- **Dedicated Academic Pages**:
  - `/courses` & `/courses/[slug]` — Full 9-program filterable directory, syllabus accordion, routine, teacher profile, course video playlist, study materials, FAQs, and sticky enrollment form.
  - `/free-classes` — Organized `@Sakibsphysicsphere` YouTube video playlists (`গতি`, `পদার্থের অবস্থা ও চাপ`, `তরঙ্গ ও শব্দ`, `স্থির তড়িৎ`, `কপিকলের অঙ্ক`) + live trial class registration.
  - `/exams` — Examination arena with live auto-graded MCQ exams and chapter-level accuracy breakdown.
  - `/study-materials` — Open sample sheets and enrollment-gated lecture notes/formula guides.
  - `/notices` — Category-filterable official academic notice board.
  - `/about` — Concept-first methodology, Why Choose Us pillars, and verified student feedback.
  - `/contact`, `/enroll`, `/privacy-policy`, `/terms` — Functional admission & inquiry forms, helpline card, and legal policies.
- **Role-Based Portals**:
  - `/portal` (**Student Portal**): Courses, class routines, recorded lessons, study materials, exam dashboard, analytics, notices, and profile settings. Students only access courses and materials for approved enrollments.
  - `/admin` (**Admin & Super Admin Control Center**): 13-sector RBAC (`super_admin` + delegated staff admins), course/batch/fee CRUD, enrollment approval, student management, Cloudinary media uploads, exam & MCQ bank, live `SiteSettings`, inbox, JSON backup export, and Production Launch Readiness diagnostics.
- **SEO & Production Assets**:
  - Dynamic `/icon`, `/apple-icon`, `/opengraph-image`, `/manifest.webmanifest`, `/sitemap.xml`, `/robots.txt`, JSON-LD `EducationalOrganization` schema, security HTTP headers (`nosniff`, `SAMEORIGIN`, `HSTS`), and sliding-window API rate limiting.

---

## Environment Variables (Production Checklist)

Copy `.env.example` to `.env.local` locally or configure all variables inside **Vercel Project Settings -> Environment Variables**:

| Variable | Required in Prod | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string (`mongodb+srv://...`). Local JSON fallback is used only when unset. |
| `JWT_SECRET` | **Yes** | Random 32+ char hex secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Canonical public URL, e.g. `https://physicsphere.edu.bd`. |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | Recommended `false` | Keeps `/login` clean without exposing demo credentials in public HTML (`true` only for local QA). |
| `CLOUDINARY_CLOUD_NAME` | **Yes** (for uploads) | Persistent CDN image/PDF storage on serverless hosts like Vercel. |
| `CLOUDINARY_API_KEY` | **Yes** (for uploads) | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | **Yes** (for uploads) | Cloudinary API secret. |
| `SUPER_ADMIN_EMAIL` | Optional override | Initial Super Admin email used during first database seed. |
| `SUPER_ADMIN_PHONE` | Optional override | Initial Super Admin login phone used during first seed. |
| `SUPER_ADMIN_PASSWORD` | **Yes** (change default) | Initial Super Admin password hashed with bcrypt during first seed. |

---

## Deploying to Vercel

1. **Create a MongoDB Atlas Cluster** (M0 free tier or dedicated), allow network access (`0.0.0.0/0` for Vercel serverless functions), and copy your `MONGODB_URI`.
2. **Create a Cloudinary Account** and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. **Import Repository into Vercel**:
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: default (`.next`)
   - Add the Environment Variables listed above.
4. **Verify Health Endpoint**: After deployment, visit `/api/health` to confirm HTTP `200`, `storageMode: "mongodb-atlas"`, and readiness checks.

---

## First-Login Super Admin Launch Checklist

Before announcing your live URL to students:
1. Sign in at `/login` with your configured Super Admin credentials.
2. Open **Admin Control Center -> Super Admin Control**:
   - Rotate your Super Admin password under **My Super Admin Credentials**.
   - Review **Production Launch Readiness** (all 5 indicators should show `Ready`).
   - Update official course fees in **Courses & Fees**, then click **"Confirm Official Fees (Clear Sample Badges)"** when fees are finalized.
   - Replace/verify any initial sample testimonials under **Notices, Banners & Reviews**.
3. Open **Site Settings** to verify your live campus address, helpline phone, support email, Facebook Page URL, and `@Sakibsphysicsphere` YouTube URL.

---

## Local Development

```bash
npm install
npm run dev
```

For Windows PowerShell scripts:
```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
```
