export type UserRole = 'student' | 'admin' | 'super_admin';

export const ALL_ADMIN_SECTORS = [
  'courses',
  'batches',
  'enrollments',
  'students',
  'lessons',
  'materials',
  'exams',
  'results',
  'notices',
  'testimonials',
  'banners',
  'inquiries',
  'settings',
] as const;

export type AdminSector = (typeof ALL_ADMIN_SECTORS)[number];

export interface UserRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentRecord {
  _id: string;
  userId: string;
  studentCode: string;
  classLevel: string;
  academicBatch: string;
  institution: string;
  guardianPhone: string;
  enrolledCourseIds: string[];
  batchIds: string[];
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface AdminRecord {
  _id: string;
  userId: string;
  designation: string;
  permissions: string[];
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyllabusChapter {
  chapterNumber: number;
  chapterTitle: string;
  topics: string[];
  lectureCount: number;
  examCount: number;
}

export interface RoutineEntry {
  day: string;
  time: string;
  activity: string;
  batchType: string;
}

export interface CourseFaq {
  question: string;
  answer: string;
}

export interface CourseTeacher {
  name: string;
  designation: string;
  qualifications: string;
  bio: string;
}

export interface CourseRecord {
  _id: string;
  title: string;
  slug: string;
  category: 'Class 7–8' | 'Class 9–10 / SSC' | 'HSC' | 'Model Test' | 'Admission';
  classLevel: string;
  batchName: string;
  deliveryMode: 'Online' | 'Offline' | 'Combo';
  thumbnailUrl: string;
  shortDescription: string;
  overview: string;
  duration: string;
  lectureCount: number;
  examCount: number;
  fee: number;
  isSampleFee: boolean;
  highlights: string[];
  learningOutcomes: string[];
  syllabus: SyllabusChapter[];
  routine: RoutineEntry[];
  teacher: CourseTeacher;
  faqs: CourseFaq[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BatchRecord {
  _id: string;
  name: string;
  code: string;
  courseId: string;
  classLevel: string;
  medium: 'Bangla' | 'English';
  mode: 'Online' | 'Offline' | 'Combo';
  scheduleDays: string;
  timeSlot: string;
  seatCapacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentRecord {
  _id: string;
  trackingCode: string;
  type: 'course_enrollment' | 'free_trial';
  userId?: string;
  studentName: string;
  phone: string;
  email: string;
  classLevel: string;
  academicBatch: string;
  courseId: string;
  courseTitle: string;
  batchId?: string;
  institution: string;
  guardianPhone: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonRecord {
  _id: string;
  courseId: string;
  chapterTitle: string;
  title: string;
  description: string;
  videoUrl: string;
  youtubeVideoId?: string;
  durationMinutes: number;
  durationLabel?: string;
  playlistTitle?: string;
  playlistId?: string;
  thumbnailUrl?: string;
  instructorName: string;
  isFreeTrial: boolean;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudyMaterialRecord {
  _id: string;
  courseId: string;
  chapterTitle: string;
  title: string;
  description: string;
  materialType: 'Lecture Sheet' | 'Formula Guide' | 'CQ & MCQ Bank' | 'Practice Sheet';
  fileUrl: string;
  isPublicSample: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ExamType =
  | 'Daily MCQ'
  | 'Chapter-Wise'
  | 'Weekly'
  | 'Monthly'
  | 'Model Test'
  | 'CQ Practice'
  | 'MCQ Practice';

export interface ExamRecord {
  _id: string;
  courseId: string;
  title: string;
  examType: ExamType;
  chapterTitle: string;
  durationMinutes: number;
  totalMarks: number;
  scheduledAt: string;
  windowText: string;
  isFreeSample: boolean;
  resultsPublished: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionRecord {
  _id: string;
  examId: string;
  chapterTag: string;
  questionText: string;
  formulaHint?: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  marks: number;
  explanation: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChapterPerformanceItem {
  chapter: string;
  total: number;
  obtained: number;
  accuracy: number;
}

export interface ResultRecord {
  _id: string;
  examId: string;
  examTitle: string;
  studentUserId?: string;
  studentName: string;
  studentPhone: string;
  totalMarks: number;
  obtainedMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unattempted: number;
  accuracyPercentage: number;
  chapterPerformance: ChapterPerformanceItem[];
  isPublished: boolean;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type NoticeCategory =
  | 'New Batch Announcements'
  | 'Exam Schedules'
  | 'Class Routine Updates'
  | 'Admission Notices'
  | 'Important Announcements';

export interface NoticeRecord {
  _id: string;
  title: string;
  slug: string;
  category: NoticeCategory;
  summary: string;
  content: string;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialRecord {
  _id: string;
  studentName: string;
  classBatch: string;
  avatarInitials: string;
  photoUrl?: string;
  feedback: string;
  achievement?: string;
  isAchievementVerified: boolean;
  isSampleDemo: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BannerRecord {
  _id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  themeAccent: 'electric' | 'amber' | 'emerald' | 'indigo' | 'rose';
  physicsEquationTag: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiryRecord {
  _id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'resolved';
  adminNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SiteSettingsRecord {
  _id: string;
  brandName: string;
  brandSubtitle: string;
  banglaTagline: string;
  topNoticeText: string;
  helplinePhone: string;
  supportEmail: string;
  campusAddress: string;
  officeHours: string;
  heroBadge: string;
  heroHeadline: string;
  heroDescription: string;
  youtubeChannelUrl: string;
  facebookPageUrl: string;
  enrollmentOpen: boolean;
  freeTrialOpen: boolean;
  updatedAt: string;
}

export interface AdminUserRow {
  _id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'super_admin';
  isActive: boolean;
  designation: string;
  permissions: string[];
  lastLoginAt?: string;
  createdAt: string;
}

export interface SessionUser {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}
