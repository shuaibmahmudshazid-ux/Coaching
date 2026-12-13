import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import mongoose from 'mongoose';
import { connectToMongo, isMongoConfigured } from '@/lib/mongodb';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { isCustomJwtSecretConfigured } from '@/lib/jwt';
import { isCustomSiteUrlConfigured, isServerlessRuntime } from '@/lib/site-url';
import { buildSeedSnapshot, type DatabaseSnapshot } from '@/lib/seed-data';
import { generateTrackingCode, normalizePhone, slugify } from '@/lib/utils';
import { hashPassword } from '@/lib/auth';
import { UserModel } from '@/models/User';
import { StudentModel } from '@/models/Student';
import { AdminModel } from '@/models/Admin';
import { CourseModel } from '@/models/Course';
import { BatchModel } from '@/models/Batch';
import { EnrollmentModel } from '@/models/Enrollment';
import { LessonModel } from '@/models/Lesson';
import { StudyMaterialModel } from '@/models/StudyMaterial';
import { ExamModel } from '@/models/Exam';
import { QuestionModel } from '@/models/Question';
import { ResultModel } from '@/models/Result';
import { NoticeModel } from '@/models/Notice';
import { TestimonialModel } from '@/models/Testimonial';
import { BannerModel } from '@/models/Banner';
import { ContactInquiryModel } from '@/models/ContactInquiry';
import { SiteSettingsModel } from '@/models/SiteSettings';
import type {
  AdminRecord,
  AdminUserRow,
  BannerRecord,
  BatchRecord,
  ContactInquiryRecord,
  CourseRecord,
  EnrollmentRecord,
  ExamRecord,
  LessonRecord,
  NoticeRecord,
  QuestionRecord,
  ResultRecord,
  SiteSettingsRecord,
  StudentRecord,
  StudyMaterialRecord,
  TestimonialRecord,
  UserRecord,
} from '@/types';

const DATA_DIR = isServerlessRuntime()
  ? path.join(os.tmpdir(), 'physicsphere-data')
  : path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'physicsphere-db.json');

let jsonWriteQueue: Promise<unknown> = Promise.resolve();
let mongoSeedChecked = false;

function serializeDoc<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

function newObjectId(): string {
  return new mongoose.Types.ObjectId().toString();
}

async function readJsonDb(): Promise<DatabaseSnapshot> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSnapshot;
  } catch {
    const seed = await buildSeedSnapshot();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

async function writeJsonDb(snapshot: DatabaseSnapshot): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(snapshot, null, 2), 'utf-8');
}

async function withJsonDb<T>(
  mutator: (db: DatabaseSnapshot) => Promise<{ result: T; dirty?: boolean }> | { result: T; dirty?: boolean }
): Promise<T> {
  const task = jsonWriteQueue.then(async () => {
    const db = await readJsonDb();
    const { result, dirty } = await mutator(db);
    if (dirty) {
      await writeJsonDb(db);
    }
    return result;
  });
  jsonWriteQueue = task.catch(() => undefined);
  return task;
}

async function ensureMongoSeeded(): Promise<void> {
  await connectToMongo();
  if (mongoSeedChecked) return;
  const count = await CourseModel.countDocuments();
  if (count === 0) {
    const seed = await buildSeedSnapshot();
    await UserModel.insertMany(seed.users).catch(() => undefined);
    await StudentModel.insertMany(seed.students).catch(() => undefined);
    await AdminModel.insertMany(seed.admins).catch(() => undefined);
    await CourseModel.insertMany(seed.courses).catch(() => undefined);
    await BatchModel.insertMany(seed.batches).catch(() => undefined);
    await EnrollmentModel.insertMany(seed.enrollments).catch(() => undefined);
    await LessonModel.insertMany(seed.lessons).catch(() => undefined);
    await StudyMaterialModel.insertMany(seed.studyMaterials).catch(() => undefined);
    await ExamModel.insertMany(seed.exams).catch(() => undefined);
    await QuestionModel.insertMany(seed.questions).catch(() => undefined);
    await ResultModel.insertMany(seed.results).catch(() => undefined);
    await NoticeModel.insertMany(seed.notices).catch(() => undefined);
    await TestimonialModel.insertMany(seed.testimonials).catch(() => undefined);
    await BannerModel.insertMany(seed.banners).catch(() => undefined);
    await SiteSettingsModel.create(seed.siteSettings).catch(() => undefined);
  }
  mongoSeedChecked = true;
}

// ============================================================================
// AUTH & USERS
// ============================================================================
export async function findUserByIdentifier(identifier: string): Promise<UserRecord | null> {
  const trimmed = identifier.trim().toLowerCase();
  const normalizedPhone = normalizePhone(identifier);

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const user = await UserModel.findOne({
      $or: [{ email: trimmed }, { phone: normalizedPhone }, { phone: identifier.trim() }],
    }).lean();
    return user ? serializeDoc<UserRecord>(user) : null;
  }

  return withJsonDb((db) => {
    const found = db.users.find(
      (u) =>
        u.email.toLowerCase() === trimmed ||
        normalizePhone(u.phone) === normalizedPhone
    );
    return { result: found ?? null };
  });
}

export async function findUserById(userId: string): Promise<UserRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const user = await UserModel.findById(userId).lean();
    return user ? serializeDoc<UserRecord>(user) : null;
  }
  return withJsonDb((db) => ({
    result: db.users.find((u) => u._id === userId) ?? null,
  }));
}

export async function registerStudentAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  classLevel: string;
  academicBatch?: string;
  institution?: string;
  guardianPhone?: string;
}): Promise<{ user: UserRecord; student: StudentRecord }> {
  const email = input.email.trim().toLowerCase();
  const phone = normalizePhone(input.phone);
  const passwordHash = await hashPassword(input.password);
  const now = new Date().toISOString();

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = await UserModel.findOne({ $or: [{ email }, { phone }] }).lean();
    if (existing) {
      throw new Error('An account with this phone number or email already exists.');
    }

    const userDoc = await UserModel.create({
      name: input.name.trim(),
      email,
      phone,
      passwordHash,
      role: 'student',
      isActive: true,
    });

    // Check if there are already approved enrollments for this phone/email
    const approvedEnrollments = await EnrollmentModel.find({
      status: 'approved',
      $or: [{ phone }, { email }],
    }).lean();
    const approvedCourseIds = approvedEnrollments.map((e) => e.courseId);

    const studentDoc = await StudentModel.create({
      userId: userDoc._id,
      studentCode: generateTrackingCode('STU'),
      classLevel: input.classLevel,
      academicBatch: input.academicBatch || 'General Batch',
      institution: input.institution || '',
      guardianPhone: input.guardianPhone ? normalizePhone(input.guardianPhone) : '',
      enrolledCourseIds: approvedCourseIds,
      batchIds: [],
      status: 'active',
    });

    return {
      user: serializeDoc<UserRecord>(userDoc.toObject()),
      student: serializeDoc<StudentRecord>(studentDoc.toObject()),
    };
  }

  return withJsonDb((db) => {
    const dup = db.users.find(
      (u) => u.email.toLowerCase() === email || normalizePhone(u.phone) === phone
    );
    if (dup) {
      throw new Error('An account with this phone number or email already exists.');
    }

    const user: UserRecord = {
      _id: newObjectId(),
      name: input.name.trim(),
      email,
      phone,
      passwordHash,
      role: 'student',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const approvedCourseIds = db.enrollments
      .filter(
        (e) =>
          e.status === 'approved' &&
          (normalizePhone(e.phone) === phone || (e.email && e.email.toLowerCase() === email))
      )
      .map((e) => e.courseId);

    const student: StudentRecord = {
      _id: newObjectId(),
      userId: user._id,
      studentCode: generateTrackingCode('STU'),
      classLevel: input.classLevel,
      academicBatch: input.academicBatch || 'General Batch',
      institution: input.institution || '',
      guardianPhone: input.guardianPhone ? normalizePhone(input.guardianPhone) : '',
      enrolledCourseIds: Array.from(new Set(approvedCourseIds)),
      batchIds: [],
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(user);
    db.students.push(student);
    return { result: { user, student }, dirty: true };
  });
}

// ============================================================================
// PUBLIC CATALOG: COURSES, BANNERS, BATCHES, NOTICES, TESTIMONIALS
// ============================================================================
export async function listCourses(includeUnpublished = false): Promise<CourseRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = includeUnpublished ? {} : { isPublished: true };
    const docs = await CourseModel.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();
    return serializeDoc<CourseRecord[]>(docs);
  }
  return withJsonDb((db) => {
    const list = db.courses
      .filter((c) => includeUnpublished || c.isPublished)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    return { result: list };
  });
}

export async function getCourseBySlugOrId(slugOrId: string): Promise<CourseRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const query = mongoose.Types.ObjectId.isValid(slugOrId)
      ? { $or: [{ _id: slugOrId }, { slug: slugOrId }] }
      : { slug: slugOrId };
    const doc = await CourseModel.findOne(query).lean();
    return doc ? serializeDoc<CourseRecord>(doc) : null;
  }
  return withJsonDb((db) => ({
    result: db.courses.find((c) => c.slug === slugOrId || c._id === slugOrId) ?? null,
  }));
}

export async function createCourse(
  input: Partial<CourseRecord>
): Promise<CourseRecord> {
  const now = new Date().toISOString();
  const title = (input.title || '').trim();
  if (!title) throw new Error('Course title is required');
  const slug = input.slug ? slugify(input.slug) : slugify(title);

  const payload = {
    title,
    slug,
    category: input.category || 'HSC',
    classLevel: input.classLevel || 'HSC',
    batchName: input.batchName || 'Upcoming Batch',
    deliveryMode: input.deliveryMode || 'Combo',
    thumbnailUrl: input.thumbnailUrl || '/api/placeholder-thumb/physics',
    shortDescription: input.shortDescription || title,
    overview: input.overview || input.shortDescription || title,
    duration: input.duration || '6 Months',
    lectureCount: Number(input.lectureCount ?? 30),
    examCount: Number(input.examCount ?? 15),
    fee: Number(input.fee ?? 5000),
    isSampleFee: input.isSampleFee ?? false,
    highlights: input.highlights?.length
      ? input.highlights
      : ['Concept-first lectures', 'Chapter-wise evaluations'],
    learningOutcomes: input.learningOutcomes?.length
      ? input.learningOutcomes
      : ['Build strong conceptual foundations in Physics'],
    syllabus: input.syllabus || [],
    routine: input.routine || [],
    teacher: input.teacher || {
      name: 'Mahmudul Hasan Sakib',
      designation: "Founder & Physics Instructor, Sakib's Physicsphere",
      qualifications: '8+ Years of Offline & Online Academic Physics Teaching Experience',
      bio: 'Concept-based Physics instruction ("মুখস্থ নয়, ফিজিক্স শিখো বুঝে").',
    },
    faqs: input.faqs || [],
    isFeatured: input.isFeatured ?? true,
    isPublished: input.isPublished ?? true,
    displayOrder: Number(input.displayOrder ?? 10),
  };

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await CourseModel.create(payload);
    return serializeDoc<CourseRecord>(created.toObject());
  }

  return withJsonDb((db) => {
    const exists = db.courses.some((c) => c.slug === slug);
    const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-4)}` : slug;
    const record: CourseRecord = {
      _id: newObjectId(),
      ...payload,
      slug: finalSlug,
      createdAt: now,
      updatedAt: now,
    };
    db.courses.push(record);
    return { result: record, dirty: true };
  });
}

export async function updateCourse(
  id: string,
  updates: Partial<CourseRecord>
): Promise<CourseRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await CourseModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    return doc ? serializeDoc<CourseRecord>(doc) : null;
  }

  return withJsonDb((db) => {
    const idx = db.courses.findIndex((c) => c._id === id);
    if (idx === -1) return { result: null };
    db.courses[idx] = { ...db.courses[idx], ...updates, updatedAt: now };
    return { result: db.courses[idx], dirty: true };
  });
}

export async function deleteCourse(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await CourseModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  return withJsonDb((db) => {
    const lenBefore = db.courses.length;
    db.courses = db.courses.filter((c) => c._id !== id);
    return { result: db.courses.length < lenBefore, dirty: db.courses.length < lenBefore };
  });
}

// BANNERS
export async function listBanners(includeInactive = false): Promise<BannerRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = includeInactive ? {} : { isActive: true };
    const docs = await BannerModel.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    return serializeDoc<BannerRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.banners
      .filter((b) => includeInactive || b.isActive)
      .sort((a, b) => a.order - b.order),
  }));
}

export async function createBanner(input: Partial<BannerRecord>): Promise<BannerRecord> {
  const now = new Date().toISOString();
  const payload = {
    badge: input.badge || 'ANNOUNCEMENT',
    title: input.title || 'Physics Program Update',
    subtitle: input.subtitle || 'Join concept-first physics coaching.',
    ctaText: input.ctaText || 'Explore Courses',
    ctaHref: input.ctaHref || '/courses',
    themeAccent: input.themeAccent || 'electric',
    physicsEquationTag: input.physicsEquationTag || 'E = mc²',
    order: Number(input.order ?? 1),
    isActive: input.isActive ?? true,
  };

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BannerModel.create(payload);
    return serializeDoc<BannerRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: BannerRecord = { _id: newObjectId(), ...payload, createdAt: now, updatedAt: now };
    db.banners.push(record);
    return { result: record, dirty: true };
  });
}

export async function updateBanner(id: string, updates: Partial<BannerRecord>): Promise<BannerRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BannerModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    return doc ? serializeDoc<BannerRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.banners.findIndex((b) => b._id === id);
    if (idx === -1) return { result: null };
    db.banners[idx] = { ...db.banners[idx], ...updates, updatedAt: now };
    return { result: db.banners[idx], dirty: true };
  });
}

export async function deleteBanner(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BannerModel.findByIdAndDelete(id);
    return Boolean(doc);
  }
  return withJsonDb((db) => {
    const before = db.banners.length;
    db.banners = db.banners.filter((b) => b._id !== id);
    return { result: db.banners.length < before, dirty: db.banners.length < before };
  });
}

// BATCHES
export async function listBatches(courseId?: string): Promise<BatchRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = courseId ? { courseId } : {};
    const docs = await BatchModel.find(filter).sort({ createdAt: -1 }).lean();
    return serializeDoc<BatchRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.batches.filter((b) => !courseId || b.courseId === courseId),
  }));
}

export async function createBatch(input: Partial<BatchRecord>): Promise<BatchRecord> {
  const now = new Date().toISOString();
  const payload = {
    name: input.name || 'New Physics Batch',
    code: input.code || `SP-${Date.now().toString().slice(-4)}`,
    courseId: input.courseId || '',
    classLevel: input.classLevel || 'HSC',
    medium: input.medium || 'Bangla',
    mode: input.mode || 'Combo',
    scheduleDays: input.scheduleDays || 'Sun • Tue • Thu',
    timeSlot: input.timeSlot || '7:00 PM – 8:30 PM',
    seatCapacity: Number(input.seatCapacity ?? 60),
    isActive: input.isActive ?? true,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BatchModel.create(payload);
    return serializeDoc<BatchRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: BatchRecord = { _id: newObjectId(), ...payload, createdAt: now, updatedAt: now };
    db.batches.push(record);
    return { result: record, dirty: true };
  });
}

export async function updateBatch(id: string, updates: Partial<BatchRecord>): Promise<BatchRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BatchModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    return doc ? serializeDoc<BatchRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.batches.findIndex((b) => b._id === id);
    if (idx === -1) return { result: null };
    db.batches[idx] = { ...db.batches[idx], ...updates, updatedAt: now };
    return { result: db.batches[idx], dirty: true };
  });
}

export async function deleteBatch(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await BatchModel.findByIdAndDelete(id);
    return Boolean(doc);
  }
  return withJsonDb((db) => {
    const before = db.batches.length;
    db.batches = db.batches.filter((b) => b._id !== id);
    return { result: db.batches.length < before, dirty: db.batches.length < before };
  });
}

// ============================================================================
// ENROLLMENTS & APPROVAL WORKFLOW
// ============================================================================
export async function listEnrollments(): Promise<EnrollmentRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await EnrollmentModel.find({}).sort({ createdAt: -1 }).lean();
    return serializeDoc<EnrollmentRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: [...db.enrollments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }));
}

export async function createEnrollment(input: {
  type?: 'course_enrollment' | 'free_trial';
  userId?: string;
  studentName: string;
  phone: string;
  email: string;
  classLevel: string;
  academicBatch: string;
  courseId: string;
  batchId?: string;
  institution: string;
  guardianPhone: string;
}): Promise<EnrollmentRecord> {
  const now = new Date().toISOString();
  const cleanPhone = normalizePhone(input.phone);
  const cleanGuardian = input.guardianPhone ? normalizePhone(input.guardianPhone) : '';
  const type = input.type || 'course_enrollment';

  const course = await getCourseBySlugOrId(input.courseId);
  if (!course) {
    throw new Error('Selected course was not found.');
  }

  const trackingCode = generateTrackingCode(type === 'free_trial' ? 'TRIAL' : 'ENR');

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await EnrollmentModel.create({
      trackingCode,
      type,
      userId: input.userId || undefined,
      studentName: input.studentName.trim(),
      phone: cleanPhone,
      email: (input.email || '').trim().toLowerCase(),
      classLevel: input.classLevel,
      academicBatch: input.academicBatch || course.batchName,
      courseId: course._id,
      courseTitle: course.title,
      batchId: input.batchId || undefined,
      institution: input.institution.trim(),
      guardianPhone: cleanGuardian,
      status: 'pending',
    });
    return serializeDoc<EnrollmentRecord>(doc.toObject());
  }

  return withJsonDb((db) => {
    const record: EnrollmentRecord = {
      _id: newObjectId(),
      trackingCode,
      type,
      userId: input.userId,
      studentName: input.studentName.trim(),
      phone: cleanPhone,
      email: (input.email || '').trim().toLowerCase(),
      classLevel: input.classLevel,
      academicBatch: input.academicBatch || course.batchName,
      courseId: course._id,
      courseTitle: course.title,
      batchId: input.batchId,
      institution: input.institution.trim(),
      guardianPhone: cleanGuardian,
      status: 'pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    };
    db.enrollments.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function reviewEnrollment(
  enrollmentId: string,
  status: 'approved' | 'rejected',
  adminNote = ''
): Promise<EnrollmentRecord | null> {
  const now = new Date().toISOString();

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const enrollment = await EnrollmentModel.findByIdAndUpdate(
      enrollmentId,
      { $set: { status, adminNote, reviewedAt: new Date() } },
      { new: true }
    ).lean();
    if (!enrollment) return null;

    if (status === 'approved') {
      // Match existing user by userId, phone, or email
      const user = enrollment.userId
        ? await UserModel.findById(enrollment.userId).lean()
        : await UserModel.findOne({
            $or: [
              { phone: normalizePhone(enrollment.phone) },
              ...(enrollment.email ? [{ email: enrollment.email.toLowerCase() }] : []),
            ],
          }).lean();

      if (user) {
        await StudentModel.findOneAndUpdate(
          { userId: user._id },
          {
            $addToSet: {
              enrolledCourseIds: enrollment.courseId,
              ...(enrollment.batchId ? { batchIds: enrollment.batchId } : {}),
            },
          }
        );
      }
    }
    return serializeDoc<EnrollmentRecord>(enrollment);
  }

  return withJsonDb((db) => {
    const idx = db.enrollments.findIndex((e) => e._id === enrollmentId);
    if (idx === -1) return { result: null };

    db.enrollments[idx] = {
      ...db.enrollments[idx],
      status,
      adminNote,
      reviewedAt: now,
      updatedAt: now,
    };

    const enr = db.enrollments[idx];
    if (status === 'approved') {
      const matchedUser = db.users.find(
        (u) =>
          (enr.userId && u._id === enr.userId) ||
          normalizePhone(u.phone) === normalizePhone(enr.phone) ||
          (enr.email && u.email.toLowerCase() === enr.email.toLowerCase())
      );

      if (matchedUser) {
        const studentIdx = db.students.findIndex((s) => s.userId === matchedUser._id);
        if (studentIdx !== -1) {
          const currentCourses = new Set(db.students[studentIdx].enrolledCourseIds);
          currentCourses.add(enr.courseId);
          db.students[studentIdx].enrolledCourseIds = Array.from(currentCourses);
          if (enr.batchId) {
            const currentBatches = new Set(db.students[studentIdx].batchIds);
            currentBatches.add(enr.batchId);
            db.students[studentIdx].batchIds = Array.from(currentBatches);
          }
          db.students[studentIdx].updatedAt = now;
        }
      }
    }

    return { result: db.enrollments[idx], dirty: true };
  });
}

export async function deleteEnrollment(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await EnrollmentModel.findByIdAndDelete(id);
    return Boolean(res);
  }
  return withJsonDb((db) => {
    const before = db.enrollments.length;
    db.enrollments = db.enrollments.filter((e) => e._id !== id);
    return { result: db.enrollments.length < before, dirty: db.enrollments.length < before };
  });
}

// ============================================================================
// LESSONS & STUDY MATERIALS
// ============================================================================
export async function listLessons(filter?: {
  courseId?: string;
  freeOnly?: boolean;
}): Promise<LessonRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const query: Record<string, unknown> = {};
    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.freeOnly) query.isFreeTrial = true;
    const docs = await LessonModel.find(query).sort({ order: 1, createdAt: 1 }).lean();
    return serializeDoc<LessonRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.lessons
      .filter(
        (l) =>
          (!filter?.courseId || l.courseId === filter.courseId) &&
          (!filter?.freeOnly || l.isFreeTrial)
      )
      .sort((a, b) => a.order - b.order),
  }));
}

function extractYouTubeId(url: string): string {
  const trimmed = (url || '').trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1];
  }
  return '';
}

export async function createLesson(input: Partial<LessonRecord>): Promise<LessonRecord> {
  const now = new Date().toISOString();
  const rawUrl = input.videoUrl || 'https://www.youtube.com/embed/hoA_7TtY07s';
  const ytId = input.youtubeVideoId || extractYouTubeId(rawUrl);
  const normalizedUrl = ytId ? `https://www.youtube.com/embed/${ytId}` : rawUrl;
  const thumbnailUrl =
    input.thumbnailUrl ||
    (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '');

  const payload = {
    courseId: input.courseId || '',
    chapterTitle: input.chapterTitle || 'General Physics',
    title: input.title || 'New Recorded Lesson',
    description: input.description || '',
    videoUrl: normalizedUrl,
    youtubeVideoId: ytId,
    durationMinutes: Number(input.durationMinutes ?? 45),
    durationLabel: input.durationLabel || `${Number(input.durationMinutes ?? 45)}m`,
    playlistTitle: input.playlistTitle || input.chapterTitle || 'General Physics',
    playlistId: input.playlistId || '',
    thumbnailUrl,
    instructorName: input.instructorName || 'Mahmudul Hasan Sakib',
    isFreeTrial: Boolean(input.isFreeTrial),
    order: Number(input.order ?? 1),
    isPublished: input.isPublished ?? true,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await LessonModel.create(payload);
    return serializeDoc<LessonRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: LessonRecord = { _id: newObjectId(), ...payload, createdAt: now, updatedAt: now };
    db.lessons.push(record);
    return { result: record, dirty: true };
  });
}

export async function updateLesson(
  id: string,
  updates: Partial<LessonRecord>
): Promise<LessonRecord | null> {
  const now = new Date().toISOString();
  const next = { ...updates };
  if (next.videoUrl) {
    const ytId = next.youtubeVideoId || extractYouTubeId(next.videoUrl);
    if (ytId) {
      next.youtubeVideoId = ytId;
      next.videoUrl = `https://www.youtube.com/embed/${ytId}`;
      if (!next.thumbnailUrl) {
        next.thumbnailUrl = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      }
    }
  }
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await LessonModel.findByIdAndUpdate(
      id,
      { $set: next },
      { new: true }
    ).lean();
    return doc ? serializeDoc<LessonRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.lessons.findIndex((l) => l._id === id);
    if (idx === -1) return { result: null };
    db.lessons[idx] = { ...db.lessons[idx], ...next, updatedAt: now };
    return { result: db.lessons[idx], dirty: true };
  });
}

export async function deleteLesson(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await LessonModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.lessons.length;
    db.lessons = db.lessons.filter((l) => l._id !== id);
    return { result: db.lessons.length < before, dirty: db.lessons.length < before };
  });
}

export async function listStudyMaterials(filter?: {
  courseId?: string;
  publicOnly?: boolean;
}): Promise<StudyMaterialRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const query: Record<string, unknown> = {};
    if (filter?.courseId) query.courseId = filter.courseId;
    if (filter?.publicOnly) query.isPublicSample = true;
    const docs = await StudyMaterialModel.find(query).sort({ createdAt: -1 }).lean();
    return serializeDoc<StudyMaterialRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.studyMaterials.filter(
      (m) =>
        (!filter?.courseId || m.courseId === filter.courseId) &&
        (!filter?.publicOnly || m.isPublicSample)
    ),
  }));
}

export async function createStudyMaterial(
  input: Partial<StudyMaterialRecord>
): Promise<StudyMaterialRecord> {
  const now = new Date().toISOString();
  const payload = {
    courseId: input.courseId || '',
    chapterTitle: input.chapterTitle || 'Chapter Notes',
    title: input.title || 'Physics Lecture Sheet',
    description: input.description || '',
    materialType: input.materialType || 'Lecture Sheet',
    fileUrl: input.fileUrl || '/api/materials/sample-doc?topic=vectors',
    isPublicSample: Boolean(input.isPublicSample),
    isPublished: input.isPublished ?? true,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await StudyMaterialModel.create(payload);
    return serializeDoc<StudyMaterialRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: StudyMaterialRecord = {
      _id: newObjectId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.studyMaterials.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function updateStudyMaterial(
  id: string,
  updates: Partial<StudyMaterialRecord>
): Promise<StudyMaterialRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await StudyMaterialModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();
    return doc ? serializeDoc<StudyMaterialRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.studyMaterials.findIndex((m) => m._id === id);
    if (idx === -1) return { result: null };
    db.studyMaterials[idx] = { ...db.studyMaterials[idx], ...updates, updatedAt: now };
    return { result: db.studyMaterials[idx], dirty: true };
  });
}

export async function deleteStudyMaterial(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await StudyMaterialModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.studyMaterials.length;
    db.studyMaterials = db.studyMaterials.filter((m) => m._id !== id);
    return { result: db.studyMaterials.length < before, dirty: db.studyMaterials.length < before };
  });
}

// ============================================================================
// EXAMS, QUESTIONS & RESULTS
// ============================================================================
export async function listExams(courseId?: string): Promise<ExamRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = courseId ? { courseId } : {};
    const docs = await ExamModel.find(filter).sort({ createdAt: 1 }).lean();
    return serializeDoc<ExamRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.exams.filter((e) => !courseId || e.courseId === courseId),
  }));
}

export async function getExamById(id: string): Promise<ExamRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ExamModel.findById(id).lean();
    return doc ? serializeDoc<ExamRecord>(doc) : null;
  }
  return withJsonDb((db) => ({
    result: db.exams.find((e) => e._id === id) ?? null,
  }));
}

export async function createExam(input: Partial<ExamRecord>): Promise<ExamRecord> {
  const now = new Date().toISOString();
  const payload = {
    courseId: input.courseId || '',
    title: input.title || 'New Physics Assessment',
    examType: input.examType || 'Daily MCQ',
    chapterTitle: input.chapterTitle || 'General Physics',
    durationMinutes: Number(input.durationMinutes ?? 20),
    totalMarks: Number(input.totalMarks ?? 10),
    scheduledAt: input.scheduledAt || now,
    windowText: input.windowText || '10:00 AM – 10:00 PM',
    isFreeSample: Boolean(input.isFreeSample),
    resultsPublished: input.resultsPublished ?? true,
    isActive: input.isActive ?? true,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ExamModel.create(payload);
    return serializeDoc<ExamRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: ExamRecord = { _id: newObjectId(), ...payload, createdAt: now, updatedAt: now };
    db.exams.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function updateExam(id: string, updates: Partial<ExamRecord>): Promise<ExamRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ExamModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    return doc ? serializeDoc<ExamRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.exams.findIndex((e) => e._id === id);
    if (idx === -1) return { result: null };
    db.exams[idx] = { ...db.exams[idx], ...updates, updatedAt: now };
    return { result: db.exams[idx], dirty: true };
  });
}

export async function deleteExam(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    await QuestionModel.deleteMany({ examId: id });
    return Boolean(await ExamModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.exams.length;
    db.exams = db.exams.filter((e) => e._id !== id);
    db.questions = db.questions.filter((q) => q.examId !== id);
    return { result: db.exams.length < before, dirty: db.exams.length < before };
  });
}

export async function listQuestionsByExam(
  examId: string,
  includeAnswers = false
): Promise<QuestionRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await QuestionModel.find({ examId }).sort({ order: 1, createdAt: 1 }).lean();
    const serialized = serializeDoc<QuestionRecord[]>(docs);
    if (includeAnswers) return serialized;
    return serialized.map((q) => ({ ...q, correctOptionIndex: -1, explanation: '' }));
  }
  return withJsonDb((db) => {
    const list = db.questions
      .filter((q) => q.examId === examId)
      .sort((a, b) => a.order - b.order);
    return {
      result: includeAnswers
        ? list
        : list.map((q) => ({ ...q, correctOptionIndex: -1, explanation: '' })),
    };
  });
}

export async function createQuestion(input: Partial<QuestionRecord>): Promise<QuestionRecord> {
  const now = new Date().toISOString();
  if (!input.examId || !input.questionText || !input.options || input.options.length !== 4) {
    throw new Error('Exam ID, question text, and 4 options are required.');
  }
  const payload = {
    examId: input.examId,
    chapterTag: input.chapterTag || 'Physics',
    questionText: input.questionText.trim(),
    formulaHint: input.formulaHint || '',
    options: input.options as [string, string, string, string],
    correctOptionIndex: Number(input.correctOptionIndex ?? 0),
    marks: Number(input.marks ?? 1),
    explanation: input.explanation || '',
    order: Number(input.order ?? 1),
  };

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await QuestionModel.create(payload);
    return serializeDoc<QuestionRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: QuestionRecord = {
      _id: newObjectId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.questions.push(record);
    return { result: record, dirty: true };
  });
}

export async function updateQuestion(
  id: string,
  updates: Partial<QuestionRecord>
): Promise<QuestionRecord | null> {
  const now = new Date().toISOString();
  if (updates.options && updates.options.length !== 4) {
    throw new Error('Each MCQ question must have exactly 4 options.');
  }
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await QuestionModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    return doc ? serializeDoc<QuestionRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.questions.findIndex((q) => q._id === id);
    if (idx === -1) return { result: null };
    db.questions[idx] = { ...db.questions[idx], ...updates, updatedAt: now };
    return { result: db.questions[idx], dirty: true };
  });
}

export async function deleteQuestion(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await QuestionModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.questions.length;
    db.questions = db.questions.filter((q) => q._id !== id);
    return { result: db.questions.length < before, dirty: db.questions.length < before };
  });
}

export async function gradeAndSaveExamSubmission(input: {
  examId: string;
  studentUserId?: string;
  studentName: string;
  studentPhone?: string;
  answers: Record<string, number>;
}): Promise<{
  result: ResultRecord;
  breakdown: {
    questionId: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
}> {
  const exam = await getExamById(input.examId);
  if (!exam) throw new Error('Exam not found.');

  const questions = await listQuestionsByExam(input.examId, true);
  if (questions.length === 0) {
    throw new Error('This exam has no questions configured yet.');
  }

  let totalMarks = 0;
  let obtainedMarks = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unattempted = 0;

  const chapterMap = new Map<string, { total: number; obtained: number }>();
  const breakdown: {
    questionId: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[] = [];

  for (const q of questions) {
    const qMarks = Number(q.marks || 1);
    totalMarks += qMarks;
    const selected = input.answers[q._id];
    const hasSelected = typeof selected === 'number' && selected >= 0;
    const isCorrect = hasSelected && selected === q.correctOptionIndex;

    if (!hasSelected) {
      unattempted += 1;
    } else if (isCorrect) {
      correctAnswers += 1;
      obtainedMarks += qMarks;
    } else {
      incorrectAnswers += 1;
    }

    const chapterKey = q.chapterTag || exam.chapterTitle || 'General';
    const prev = chapterMap.get(chapterKey) ?? { total: 0, obtained: 0 };
    chapterMap.set(chapterKey, {
      total: prev.total + qMarks,
      obtained: prev.obtained + (isCorrect ? qMarks : 0),
    });

    breakdown.push({
      questionId: q._id,
      selectedIndex: hasSelected ? selected : -1,
      correctIndex: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation,
    });
  }

  const accuracyPercentage =
    totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0;

  const chapterPerformance = Array.from(chapterMap.entries()).map(([chapter, stats]) => ({
    chapter,
    total: stats.total,
    obtained: stats.obtained,
    accuracy: stats.total > 0 ? Math.round((stats.obtained / stats.total) * 100) : 0,
  }));

  const now = new Date().toISOString();
  const payload = {
    examId: exam._id,
    examTitle: exam.title,
    studentUserId: input.studentUserId || undefined,
    studentName: input.studentName.trim() || 'Guest Examinee',
    studentPhone: input.studentPhone ? normalizePhone(input.studentPhone) : '',
    totalMarks,
    obtainedMarks,
    correctAnswers,
    incorrectAnswers,
    unattempted,
    accuracyPercentage,
    chapterPerformance,
    isPublished: true,
    submittedAt: now,
  };

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ResultModel.create(payload);
    return { result: serializeDoc<ResultRecord>(doc.toObject()), breakdown };
  }

  const saved = await withJsonDb((db) => {
    const record: ResultRecord = {
      _id: newObjectId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.results.unshift(record);
    return { result: record, dirty: true };
  });

  return { result: saved, breakdown };
}

export async function listResults(filter?: {
  studentUserId?: string;
  publishedOnly?: boolean;
}): Promise<ResultRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const query: Record<string, unknown> = {};
    if (filter?.studentUserId) query.studentUserId = filter.studentUserId;
    if (filter?.publishedOnly) query.isPublished = true;
    const docs = await ResultModel.find(query).sort({ submittedAt: -1 }).lean();
    return serializeDoc<ResultRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: [...db.results]
      .filter(
        (r) =>
          (!filter?.studentUserId || r.studentUserId === filter.studentUserId) &&
          (!filter?.publishedOnly || r.isPublished)
      )
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
  }));
}

export async function updateResultPublish(
  id: string,
  isPublished: boolean
): Promise<ResultRecord | null> {
  return updateResultByAdmin(id, { isPublished });
}

export async function updateResultByAdmin(
  id: string,
  updates: { isPublished?: boolean; obtainedMarks?: number; totalMarks?: number }
): Promise<ResultRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = await ResultModel.findById(id).lean();
    if (!existing) return null;
    const totalMarks = updates.totalMarks ?? existing.totalMarks;
    const obtainedMarks = updates.obtainedMarks ?? existing.obtainedMarks;
    const accuracyPercentage =
      totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0;
    const doc = await ResultModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(updates.isPublished !== undefined ? { isPublished: updates.isPublished } : {}),
          totalMarks,
          obtainedMarks,
          accuracyPercentage,
        },
      },
      { new: true }
    ).lean();
    return doc ? serializeDoc<ResultRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.results.findIndex((r) => r._id === id);
    if (idx === -1) return { result: null };
    const totalMarks = updates.totalMarks ?? db.results[idx].totalMarks;
    const obtainedMarks = updates.obtainedMarks ?? db.results[idx].obtainedMarks;
    const accuracyPercentage =
      totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0;
    db.results[idx] = {
      ...db.results[idx],
      ...(updates.isPublished !== undefined ? { isPublished: updates.isPublished } : {}),
      totalMarks,
      obtainedMarks,
      accuracyPercentage,
      updatedAt: now,
    };
    return { result: db.results[idx], dirty: true };
  });
}

export async function deleteResult(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await ResultModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.results.length;
    db.results = db.results.filter((r) => r._id !== id);
    return { result: db.results.length < before, dirty: db.results.length < before };
  });
}

// ============================================================================
// NOTICES & TESTIMONIALS
// ============================================================================
export async function listNotices(includeUnpublished = false): Promise<NoticeRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = includeUnpublished ? {} : { isPublished: true };
    const docs = await NoticeModel.find(filter).sort({ isPinned: -1, publishedAt: -1 }).lean();
    return serializeDoc<NoticeRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: [...db.notices]
      .filter((n) => includeUnpublished || n.isPublished)
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.publishedAt.localeCompare(a.publishedAt)),
  }));
}

export async function createNotice(input: Partial<NoticeRecord>): Promise<NoticeRecord> {
  const now = new Date().toISOString();
  const title = (input.title || '').trim();
  if (!title) throw new Error('Notice title is required');
  const slug = `${slugify(title)}-${Date.now().toString().slice(-4)}`;
  const payload = {
    title,
    slug,
    category: input.category || 'Important Announcements',
    summary: input.summary || title,
    content: input.content || input.summary || title,
    isPinned: Boolean(input.isPinned),
    isPublished: input.isPublished ?? true,
    publishedAt: input.publishedAt || now,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await NoticeModel.create(payload);
    return serializeDoc<NoticeRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: NoticeRecord = { _id: newObjectId(), ...payload, createdAt: now, updatedAt: now };
    db.notices.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function updateNotice(
  id: string,
  updates: Partial<NoticeRecord>
): Promise<NoticeRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await NoticeModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();
    return doc ? serializeDoc<NoticeRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.notices.findIndex((n) => n._id === id);
    if (idx === -1) return { result: null };
    db.notices[idx] = { ...db.notices[idx], ...updates, updatedAt: now };
    return { result: db.notices[idx], dirty: true };
  });
}

export async function deleteNotice(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await NoticeModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.notices.length;
    db.notices = db.notices.filter((n) => n._id !== id);
    return { result: db.notices.length < before, dirty: db.notices.length < before };
  });
}

export async function listTestimonials(includeUnpublished = false): Promise<TestimonialRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const filter = includeUnpublished ? {} : { isPublished: true };
    const docs = await TestimonialModel.find(filter).sort({ createdAt: -1 }).lean();
    return serializeDoc<TestimonialRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: db.testimonials.filter((t) => includeUnpublished || t.isPublished),
  }));
}

export async function createTestimonial(
  input: Partial<TestimonialRecord>
): Promise<TestimonialRecord> {
  const now = new Date().toISOString();
  const name = (input.studentName || 'Student').trim();
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const payload = {
    studentName: name,
    classBatch: input.classBatch || 'HSC Physics Batch',
    avatarInitials: input.avatarInitials || initials || 'SP',
    photoUrl: input.photoUrl || '',
    feedback: input.feedback || '',
    achievement: input.achievement || '',
    isAchievementVerified: Boolean(input.isAchievementVerified),
    isSampleDemo: input.isSampleDemo ?? false,
    isPublished: input.isPublished ?? true,
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await TestimonialModel.create(payload);
    return serializeDoc<TestimonialRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: TestimonialRecord = {
      _id: newObjectId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.testimonials.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function updateTestimonial(
  id: string,
  updates: Partial<TestimonialRecord>
): Promise<TestimonialRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await TestimonialModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();
    return doc ? serializeDoc<TestimonialRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.testimonials.findIndex((t) => t._id === id);
    if (idx === -1) return { result: null };
    db.testimonials[idx] = { ...db.testimonials[idx], ...updates, updatedAt: now };
    return { result: db.testimonials[idx], dirty: true };
  });
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await TestimonialModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.testimonials.length;
    db.testimonials = db.testimonials.filter((t) => t._id !== id);
    return { result: db.testimonials.length < before, dirty: db.testimonials.length < before };
  });
}

// ============================================================================
// STUDENT PORTAL & ADMIN ANALYTICS
// ============================================================================
export async function getStudentPortalData(userId: string) {
  const user = await findUserById(userId);
  if (!user) return null;

  const allCourses = await listCourses(false);
  const allBatches = await listBatches();
  const allNotices = await listNotices(false);

  let student: StudentRecord | null = null;
  let myEnrollments: EnrollmentRecord[] = [];
  let myResults: ResultRecord[] = [];

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const stDoc = await StudentModel.findOne({ userId }).lean();
    student = stDoc ? serializeDoc<StudentRecord>(stDoc) : null;
    const enrDocs = await EnrollmentModel.find({
      $or: [{ userId }, { phone: normalizePhone(user.phone) }],
    })
      .sort({ createdAt: -1 })
      .lean();
    myEnrollments = serializeDoc<EnrollmentRecord[]>(enrDocs);
    const resDocs = await ResultModel.find({
      $or: [{ studentUserId: userId }, { studentPhone: normalizePhone(user.phone) }],
    })
      .sort({ submittedAt: -1 })
      .lean();
    myResults = serializeDoc<ResultRecord[]>(resDocs);
  } else {
    const portalRecords = await withJsonDb((db) => {
      const st = db.students.find((s) => s.userId === userId) ?? null;
      const enr = db.enrollments.filter(
        (e) =>
          e.userId === userId || normalizePhone(e.phone) === normalizePhone(user.phone)
      );
      const res = db.results.filter(
        (r) =>
          r.studentUserId === userId ||
          (r.studentPhone && normalizePhone(r.studentPhone) === normalizePhone(user.phone))
      );
      return { result: { st, enr, res } };
    });
    student = portalRecords.st;
    myEnrollments = portalRecords.enr;
    myResults = portalRecords.res;
  }

  // Determine unlocked course IDs strictly from Student enrolledCourseIds OR approved Enrollments
  const approvedIdsFromEnrollments = myEnrollments
    .filter((e) => e.status === 'approved')
    .map((e) => e.courseId);

  const unlockedSet = new Set<string>([
    ...(student?.enrolledCourseIds ?? []),
    ...approvedIdsFromEnrollments,
  ]);

  const myCourses = allCourses.filter((c) => unlockedSet.has(c._id));
  const myBatches = allBatches.filter((b) => unlockedSet.has(b.courseId));

  const allLessons = await listLessons();
  const allMaterials = await listStudyMaterials();
  const allExams = await listExams();

  // Strictly filter lessons, materials, and exams to enrolled courses (or free trial / public samples)
  const myLessons = allLessons.filter((l) => unlockedSet.has(l.courseId));
  const myMaterials = allMaterials.filter((m) => unlockedSet.has(m.courseId));
  const myExams = allExams.filter((e) => unlockedSet.has(e.courseId));

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    student,
    myCourses,
    myBatches,
    myEnrollments,
    myLessons,
    myMaterials,
    myExams,
    myResults,
    notices: allNotices,
    allCourses,
  };
}

export async function updateStudentProfile(
  userId: string,
  updates: {
    name?: string;
    classLevel?: string;
    institution?: string;
    guardianPhone?: string;
    newPassword?: string;
  }
) {
  const now = new Date().toISOString();
  const passwordHash = updates.newPassword
    ? await hashPassword(updates.newPassword)
    : undefined;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const userSet: Record<string, unknown> = {};
    if (updates.name) userSet.name = updates.name.trim();
    if (passwordHash) userSet.passwordHash = passwordHash;
    if (Object.keys(userSet).length > 0) {
      await UserModel.findByIdAndUpdate(userId, { $set: userSet });
    }
    const stSet: Record<string, unknown> = {};
    if (updates.classLevel) stSet.classLevel = updates.classLevel;
    if (updates.institution !== undefined) stSet.institution = updates.institution;
    if (updates.guardianPhone !== undefined)
      stSet.guardianPhone = normalizePhone(updates.guardianPhone);
    if (Object.keys(stSet).length > 0) {
      await StudentModel.findOneAndUpdate({ userId }, { $set: stSet });
    }
    return true;
  }

  return withJsonDb((db) => {
    const uIdx = db.users.findIndex((u) => u._id === userId);
    if (uIdx !== -1) {
      if (updates.name) db.users[uIdx].name = updates.name.trim();
      if (passwordHash) db.users[uIdx].passwordHash = passwordHash;
      db.users[uIdx].updatedAt = now;
    }
    const sIdx = db.students.findIndex((s) => s.userId === userId);
    if (sIdx !== -1) {
      if (updates.classLevel) db.students[sIdx].classLevel = updates.classLevel;
      if (updates.institution !== undefined) db.students[sIdx].institution = updates.institution;
      if (updates.guardianPhone !== undefined)
        db.students[sIdx].guardianPhone = normalizePhone(updates.guardianPhone);
      db.students[sIdx].updatedAt = now;
    }
    return { result: true, dirty: true };
  });
}

export async function listStudentsWithUsers() {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const students = serializeDoc<StudentRecord[]>(
      await StudentModel.find({}).sort({ createdAt: -1 }).lean()
    );
    const users = serializeDoc<UserRecord[]>(
      await UserModel.find({ role: 'student' }).lean()
    );
    const userMap = new Map(users.map((u) => [u._id, u]));
    return students.map((st) => {
      const u = userMap.get(st.userId);
      return {
        ...st,
        name: u?.name || 'Student',
        email: u?.email || '',
        phone: u?.phone || '',
      };
    });
  }

  return withJsonDb((db) => {
    const userMap = new Map(db.users.map((u) => [u._id, u]));
    return {
      result: db.students.map((st) => {
        const u = userMap.get(st.userId);
        return {
          ...st,
          name: u?.name || 'Student',
          email: u?.email || '',
          phone: u?.phone || '',
        };
      }),
    };
  });
}

export async function updateStudentByAdmin(
  studentId: string,
  updates: {
    status?: 'active' | 'inactive';
    enrolledCourseIds?: string[];
    name?: string;
    email?: string;
    phone?: string;
    classLevel?: string;
    academicBatch?: string;
    institution?: string;
    guardianPhone?: string;
    newPassword?: string;
  }
) {
  const now = new Date().toISOString();
  const passwordHash = updates.newPassword
    ? await hashPassword(updates.newPassword)
    : undefined;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const stUpdates: Record<string, unknown> = {};
    if (updates.status !== undefined) stUpdates.status = updates.status;
    if (updates.enrolledCourseIds !== undefined)
      stUpdates.enrolledCourseIds = updates.enrolledCourseIds;
    if (updates.classLevel !== undefined) stUpdates.classLevel = updates.classLevel;
    if (updates.academicBatch !== undefined)
      stUpdates.academicBatch = updates.academicBatch;
    if (updates.institution !== undefined) stUpdates.institution = updates.institution;
    if (updates.guardianPhone !== undefined)
      stUpdates.guardianPhone = normalizePhone(updates.guardianPhone);

    const doc = await StudentModel.findByIdAndUpdate(
      studentId,
      { $set: stUpdates },
      { new: true }
    ).lean();
    if (!doc) return null;

    const userUpdates: Record<string, unknown> = {};
    if (updates.name) userUpdates.name = updates.name.trim();
    if (updates.email) userUpdates.email = updates.email.trim().toLowerCase();
    if (updates.phone) userUpdates.phone = normalizePhone(updates.phone);
    if (updates.status !== undefined) userUpdates.isActive = updates.status === 'active';
    if (passwordHash) userUpdates.passwordHash = passwordHash;
    if (Object.keys(userUpdates).length > 0) {
      await UserModel.findByIdAndUpdate(doc.userId, { $set: userUpdates });
    }
    return serializeDoc<StudentRecord>(doc);
  }

  return withJsonDb((db) => {
    const idx = db.students.findIndex((s) => s._id === studentId);
    if (idx === -1) return { result: null };
    const st = db.students[idx];
    db.students[idx] = {
      ...st,
      ...(updates.status !== undefined ? { status: updates.status } : {}),
      ...(updates.enrolledCourseIds !== undefined
        ? { enrolledCourseIds: updates.enrolledCourseIds }
        : {}),
      ...(updates.classLevel !== undefined ? { classLevel: updates.classLevel } : {}),
      ...(updates.academicBatch !== undefined
        ? { academicBatch: updates.academicBatch }
        : {}),
      ...(updates.institution !== undefined ? { institution: updates.institution } : {}),
      ...(updates.guardianPhone !== undefined
        ? { guardianPhone: normalizePhone(updates.guardianPhone) }
        : {}),
      updatedAt: now,
    };

    const uIdx = db.users.findIndex((u) => u._id === st.userId);
    if (uIdx !== -1) {
      if (updates.name) db.users[uIdx].name = updates.name.trim();
      if (updates.email) db.users[uIdx].email = updates.email.trim().toLowerCase();
      if (updates.phone) db.users[uIdx].phone = normalizePhone(updates.phone);
      if (updates.status !== undefined)
        db.users[uIdx].isActive = updates.status === 'active';
      if (passwordHash) db.users[uIdx].passwordHash = passwordHash;
      db.users[uIdx].updatedAt = now;
    }

    return { result: db.students[idx], dirty: true };
  });
}

export async function deleteStudentAccount(studentId: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await StudentModel.findByIdAndDelete(studentId).lean();
    if (!doc) return false;
    await UserModel.findByIdAndDelete(doc.userId);
    return true;
  }
  return withJsonDb((db) => {
    const st = db.students.find((s) => s._id === studentId);
    if (!st) return { result: false };
    db.students = db.students.filter((s) => s._id !== studentId);
    db.users = db.users.filter((u) => u._id !== st.userId);
    return { result: true, dirty: true };
  });
}

export async function getAdminAnalytics() {
  const [students, courses, enrollments, exams, results, inquiries, admins] =
    await Promise.all([
      listStudentsWithUsers(),
      listCourses(true),
      listEnrollments(),
      listExams(),
      listResults(),
      listContactInquiries(),
      listAdminsWithUsers(),
    ]);

  const activeStudents = students.filter((s) => s.status === 'active').length;
  const pendingEnrollments = enrollments.filter((e) => e.status === 'pending').length;
  const approvedEnrollments = enrollments.filter((e) => e.status === 'approved').length;
  const unreadInquiries = inquiries.filter((i) => i.status !== 'resolved').length;
  const averageAccuracy =
    results.length > 0
      ? Math.round(results.reduce((acc, r) => acc + r.accuracyPercentage, 0) / results.length)
      : 0;

  return {
    totalStudents: students.length,
    activeStudents,
    totalCourses: courses.length,
    pendingEnrollments,
    approvedEnrollments,
    totalExams: exams.length,
    totalResultsSubmitted: results.length,
    averageExamAccuracy: averageAccuracy,
    unreadInquiries,
    totalAdmins: admins.length,
    recentAdmissions: enrollments.slice(0, 6),
  };
}

// ============================================================================
// CONTACT INQUIRIES
// ============================================================================
export async function createContactInquiry(input: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactInquiryRecord> {
  const now = new Date().toISOString();
  const payload = {
    name: input.name.trim(),
    phone: normalizePhone(input.phone),
    email: (input.email || '').trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: 'unread' as const,
    adminNote: '',
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ContactInquiryModel.create(payload);
    return serializeDoc<ContactInquiryRecord>(doc.toObject());
  }
  return withJsonDb((db) => {
    const record: ContactInquiryRecord = {
      _id: newObjectId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.contactInquiries.unshift(record);
    return { result: record, dirty: true };
  });
}

export async function listContactInquiries(): Promise<ContactInquiryRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await ContactInquiryModel.find({}).sort({ createdAt: -1 }).lean();
    return serializeDoc<ContactInquiryRecord[]>(docs);
  }
  return withJsonDb((db) => ({
    result: [...(db.contactInquiries || [])].map((item) => ({
      ...item,
      status: item.status || 'unread',
    })),
  }));
}

export async function updateContactInquiry(
  id: string,
  updates: { status?: 'unread' | 'resolved'; adminNote?: string }
): Promise<ContactInquiryRecord | null> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await ContactInquiryModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();
    return doc ? serializeDoc<ContactInquiryRecord>(doc) : null;
  }
  return withJsonDb((db) => {
    const idx = db.contactInquiries.findIndex((c) => c._id === id);
    if (idx === -1) return { result: null };
    db.contactInquiries[idx] = {
      ...db.contactInquiries[idx],
      ...updates,
      updatedAt: now,
    };
    return { result: db.contactInquiries[idx], dirty: true };
  });
}

export async function deleteContactInquiry(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    return Boolean(await ContactInquiryModel.findByIdAndDelete(id));
  }
  return withJsonDb((db) => {
    const before = db.contactInquiries.length;
    db.contactInquiries = db.contactInquiries.filter((c) => c._id !== id);
    return {
      result: db.contactInquiries.length < before,
      dirty: db.contactInquiries.length < before,
    };
  });
}

// ============================================================================
// SITE SETTINGS & SUPER ADMIN GOVERNANCE
// ============================================================================
const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  _id: '65a000000000000000000099',
  brandName: "Sakib's Physicsphere",
  brandSubtitle: 'Concept-First Physics Academy',
  banglaTagline: 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।',
  topNoticeText: 'SSC, HSC & Admission Physics Batches Open',
  helplinePhone: '+880 1700-000000',
  supportEmail: 'info@physicsphere.edu.bd',
  campusAddress:
    "Salam Cycle Goli, Opposite Barishal Govt. Girls' High School, Barishal, Bangladesh",
  officeHours: 'Saturday – Thursday: 9:00 AM – 8:00 PM',
  heroBadge: "BANGLADESH'S CONCEPT-FIRST PHYSICS ACADEMY",
  heroHeadline: 'Understand Physics. Master Concepts. Achieve Excellence.',
  heroDescription:
    "Build strong fundamentals, develop problem-solving skills and prepare confidently for your academic examinations with Sakib's Physicsphere.",
  youtubeChannelUrl: 'https://www.youtube.com/@Sakibsphysicsphere',
  facebookPageUrl: 'https://www.facebook.com',
  enrollmentOpen: true,
  freeTrialOpen: true,
  updatedAt: new Date().toISOString(),
};

export async function getSiteSettings(): Promise<SiteSettingsRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    let doc = await SiteSettingsModel.findOne({}).lean();
    if (!doc) {
      const created = await SiteSettingsModel.create(DEFAULT_SITE_SETTINGS);
      doc = created.toObject();
    }
    return serializeDoc<SiteSettingsRecord>(doc);
  }

  return withJsonDb((db) => {
    if (!db.siteSettings) {
      db.siteSettings = { ...DEFAULT_SITE_SETTINGS };
      return { result: db.siteSettings, dirty: true };
    }
    return { result: db.siteSettings };
  });
}

export async function updateSiteSettings(
  updates: Partial<SiteSettingsRecord>
): Promise<SiteSettingsRecord> {
  const now = new Date().toISOString();
  const safeUpdates = { ...updates };
  delete safeUpdates._id;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = await SiteSettingsModel.findOne({}).lean();
    if (!existing) {
      const created = await SiteSettingsModel.create({
        ...DEFAULT_SITE_SETTINGS,
        ...safeUpdates,
      });
      return serializeDoc<SiteSettingsRecord>(created.toObject());
    }
    const doc = await SiteSettingsModel.findByIdAndUpdate(
      existing._id,
      { $set: safeUpdates },
      { new: true }
    ).lean();
    return serializeDoc<SiteSettingsRecord>(doc);
  }

  return withJsonDb((db) => {
    db.siteSettings = {
      ...(db.siteSettings || DEFAULT_SITE_SETTINGS),
      ...safeUpdates,
      updatedAt: now,
    };
    return { result: db.siteSettings, dirty: true };
  });
}

export async function getAdminPermissionsByUserId(userId: string): Promise<string[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const admin = await AdminModel.findOne({ userId }).lean();
    return admin?.permissions ?? [];
  }
  return withJsonDb((db) => {
    const admin = db.admins.find((a) => a.userId === userId);
    return { result: admin?.permissions ?? [] };
  });
}

export async function listAdminsWithUsers(): Promise<AdminUserRow[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const [admins, users] = await Promise.all([
      AdminModel.find({}).sort({ createdAt: 1 }).lean(),
      UserModel.find({ role: { $in: ['admin', 'super_admin'] } }).lean(),
    ]);
    const serializedAdmins = serializeDoc<AdminRecord[]>(admins);
    const serializedUsers = serializeDoc<UserRecord[]>(users);
    const adminMap = new Map(serializedAdmins.map((a) => [a.userId, a]));

    return serializedUsers.map((u) => {
      const prof = adminMap.get(u._id);
      return {
        _id: prof?._id || u._id,
        userId: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role === 'super_admin' ? 'super_admin' : 'admin',
        isActive: u.isActive,
        designation: prof?.designation || 'Administrator',
        permissions: u.role === 'super_admin' ? ['all'] : prof?.permissions || [],
        lastLoginAt: prof?.lastLoginAt,
        createdAt: u.createdAt,
      };
    });
  }

  return withJsonDb((db) => {
    const adminMap = new Map(db.admins.map((a) => [a.userId, a]));
    const rows: AdminUserRow[] = db.users
      .filter((u) => u.role === 'admin' || u.role === 'super_admin')
      .map((u) => {
        const prof = adminMap.get(u._id);
        return {
          _id: prof?._id || u._id,
          userId: u._id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role === 'super_admin' ? 'super_admin' : 'admin',
          isActive: u.isActive,
          designation: prof?.designation || 'Administrator',
          permissions: u.role === 'super_admin' ? ['all'] : prof?.permissions || [],
          lastLoginAt: prof?.lastLoginAt,
          createdAt: u.createdAt,
        };
      });
    return { result: rows };
  });
}

export async function createAdminAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'admin' | 'super_admin';
  designation: string;
  permissions: string[];
}): Promise<AdminUserRow> {
  const email = input.email.trim().toLowerCase();
  const phone = normalizePhone(input.phone);
  const passwordHash = await hashPassword(input.password);
  const now = new Date().toISOString();
  const finalPermissions =
    input.role === 'super_admin' ? ['all'] : input.permissions;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const dup = await UserModel.findOne({ $or: [{ email }, { phone }] }).lean();
    if (dup) {
      throw new Error('An account with this email or phone already exists.');
    }
    const userDoc = await UserModel.create({
      name: input.name.trim(),
      email,
      phone,
      passwordHash,
      role: input.role,
      isActive: true,
    });
    const adminDoc = await AdminModel.create({
      userId: userDoc._id,
      designation: input.designation || 'Sector Administrator',
      permissions: finalPermissions,
    });
    return {
      _id: String(adminDoc._id),
      userId: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone,
      role: input.role,
      isActive: true,
      designation: adminDoc.designation,
      permissions: finalPermissions,
      createdAt: now,
    };
  }

  return withJsonDb((db) => {
    const dup = db.users.find(
      (u) => u.email.toLowerCase() === email || normalizePhone(u.phone) === phone
    );
    if (dup) {
      throw new Error('An account with this email or phone already exists.');
    }
    const user: UserRecord = {
      _id: newObjectId(),
      name: input.name.trim(),
      email,
      phone,
      passwordHash,
      role: input.role,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const admin: AdminRecord = {
      _id: newObjectId(),
      userId: user._id,
      designation: input.designation || 'Sector Administrator',
      permissions: finalPermissions,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    db.admins.push(admin);
    return {
      result: {
        _id: admin._id,
        userId: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: input.role,
        isActive: true,
        designation: admin.designation,
        permissions: finalPermissions,
        createdAt: now,
      },
      dirty: true,
    };
  });
}

export async function updateAdminAccount(
  targetUserId: string,
  updates: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    role?: 'admin' | 'super_admin';
    isActive?: boolean;
    designation?: string;
    permissions?: string[];
  },
  actingSuperAdminId: string
): Promise<AdminUserRow | null> {
  const now = new Date().toISOString();
  if (targetUserId === actingSuperAdminId) {
    if (updates.role === 'admin' || updates.isActive === false) {
      throw new Error(
        'Super Admin cannot demote or deactivate their own active session account.'
      );
    }
  }
  const passwordHash = updates.password
    ? await hashPassword(updates.password)
    : undefined;

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const userSet: Record<string, unknown> = {};
    if (updates.name) userSet.name = updates.name.trim();
    if (updates.email) userSet.email = updates.email.trim().toLowerCase();
    if (updates.phone) userSet.phone = normalizePhone(updates.phone);
    if (updates.role) userSet.role = updates.role;
    if (updates.isActive !== undefined) userSet.isActive = updates.isActive;
    if (passwordHash) userSet.passwordHash = passwordHash;

    const userDoc = await UserModel.findByIdAndUpdate(
      targetUserId,
      { $set: userSet },
      { new: true }
    ).lean();
    if (!userDoc) return null;

    const adminSet: Record<string, unknown> = {};
    if (updates.designation !== undefined) adminSet.designation = updates.designation;
    if (updates.role === 'super_admin') {
      adminSet.permissions = ['all'];
    } else if (updates.permissions !== undefined) {
      adminSet.permissions = updates.permissions;
    }

    const adminDoc = await AdminModel.findOneAndUpdate(
      { userId: targetUserId },
      { $set: adminSet },
      { new: true, upsert: true }
    ).lean();

    return {
      _id: String(adminDoc?._id || userDoc._id),
      userId: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone,
      role: userDoc.role === 'super_admin' ? 'super_admin' : 'admin',
      isActive: userDoc.isActive,
      designation: adminDoc?.designation || 'Administrator',
      permissions:
        userDoc.role === 'super_admin' ? ['all'] : adminDoc?.permissions || [],
      createdAt: now,
    };
  }

  return withJsonDb((db) => {
    const uIdx = db.users.findIndex((u) => u._id === targetUserId);
    if (uIdx === -1) return { result: null };
    const u = db.users[uIdx];
    db.users[uIdx] = {
      ...u,
      ...(updates.name ? { name: updates.name.trim() } : {}),
      ...(updates.email ? { email: updates.email.trim().toLowerCase() } : {}),
      ...(updates.phone ? { phone: normalizePhone(updates.phone) } : {}),
      ...(updates.role ? { role: updates.role } : {}),
      ...(updates.isActive !== undefined ? { isActive: updates.isActive } : {}),
      ...(passwordHash ? { passwordHash } : {}),
      updatedAt: now,
    };

    let aIdx = db.admins.findIndex((a) => a.userId === targetUserId);
    const effectiveRole = db.users[uIdx].role === 'super_admin' ? 'super_admin' : 'admin';
    const nextPermissions =
      effectiveRole === 'super_admin'
        ? ['all']
        : updates.permissions ?? db.admins[aIdx]?.permissions ?? [];

    if (aIdx === -1) {
      db.admins.push({
        _id: newObjectId(),
        userId: targetUserId,
        designation: updates.designation || 'Administrator',
        permissions: nextPermissions,
        createdAt: now,
        updatedAt: now,
      });
      aIdx = db.admins.length - 1;
    } else {
      db.admins[aIdx] = {
        ...db.admins[aIdx],
        ...(updates.designation !== undefined
          ? { designation: updates.designation }
          : {}),
        permissions: nextPermissions,
        updatedAt: now,
      };
    }

    const updatedUser = db.users[uIdx];
    const updatedAdmin = db.admins[aIdx];
    return {
      result: {
        _id: updatedAdmin._id,
        userId: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: effectiveRole,
        isActive: updatedUser.isActive,
        designation: updatedAdmin.designation,
        permissions: nextPermissions,
        createdAt: updatedUser.createdAt,
      },
      dirty: true,
    };
  });
}

export async function deleteAdminAccount(
  targetUserId: string,
  actingSuperAdminId: string
): Promise<boolean> {
  if (targetUserId === actingSuperAdminId) {
    throw new Error('Super Admin cannot delete their own currently logged-in account.');
  }

  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const target = await UserModel.findById(targetUserId).lean();
    if (!target) return false;
    if (target.role === 'super_admin') {
      const superCount = await UserModel.countDocuments({ role: 'super_admin' });
      if (superCount <= 1) {
        throw new Error('Cannot remove the last remaining Super Admin account.');
      }
    }
    await AdminModel.deleteOne({ userId: targetUserId });
    await UserModel.findByIdAndDelete(targetUserId);
    return true;
  }

  return withJsonDb((db) => {
    const target = db.users.find((u) => u._id === targetUserId);
    if (!target) return { result: false };
    if (target.role === 'super_admin') {
      const superCount = db.users.filter((u) => u.role === 'super_admin').length;
      if (superCount <= 1) {
        throw new Error('Cannot remove the last remaining Super Admin account.');
      }
    }
    db.users = db.users.filter((u) => u._id !== targetUserId);
    db.admins = db.admins.filter((a) => a.userId !== targetUserId);
    return { result: true, dirty: true };
  });
}

export async function getSystemOverview() {
  const storageMode = isMongoConfigured() ? 'mongodb-atlas' : 'local-json';
  const readiness = {
    mongodbConfigured: isMongoConfigured(),
    jwtSecretConfigured: isCustomJwtSecretConfigured(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    siteUrlConfigured: isCustomSiteUrlConfigured(),
    demoAccountsHidden: process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS !== 'true',
  };
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const [
      users,
      students,
      admins,
      courses,
      batches,
      enrollments,
      lessons,
      materials,
      exams,
      questions,
      results,
      notices,
      testimonials,
      banners,
      inquiries,
    ] = await Promise.all([
      UserModel.countDocuments(),
      StudentModel.countDocuments(),
      AdminModel.countDocuments(),
      CourseModel.countDocuments(),
      BatchModel.countDocuments(),
      EnrollmentModel.countDocuments(),
      LessonModel.countDocuments(),
      StudyMaterialModel.countDocuments(),
      ExamModel.countDocuments(),
      QuestionModel.countDocuments(),
      ResultModel.countDocuments(),
      NoticeModel.countDocuments(),
      TestimonialModel.countDocuments(),
      BannerModel.countDocuments(),
      ContactInquiryModel.countDocuments(),
    ]);
    return {
      storageMode,
      readiness,
      counts: {
        users,
        students,
        admins,
        courses,
        batches,
        enrollments,
        lessons,
        materials,
        exams,
        questions,
        results,
        notices,
        testimonials,
        banners,
        inquiries,
        siteSettings: 1,
      },
    };
  }

  return withJsonDb((db) => ({
    result: {
      storageMode,
      readiness,
      counts: {
        users: db.users.length,
        students: db.students.length,
        admins: db.admins.length,
        courses: db.courses.length,
        batches: db.batches.length,
        enrollments: db.enrollments.length,
        lessons: db.lessons.length,
        materials: db.studyMaterials.length,
        exams: db.exams.length,
        questions: db.questions.length,
        results: db.results.length,
        notices: db.notices.length,
        testimonials: db.testimonials.length,
        banners: db.banners.length,
        inquiries: db.contactInquiries.length,
        siteSettings: db.siteSettings ? 1 : 0,
      },
    },
  }));
}

export async function markAllCourseFeesOfficial(): Promise<{ updatedCount: number }> {
  const now = new Date().toISOString();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await CourseModel.updateMany({}, { $set: { isSampleFee: false } });
    return { updatedCount: res.modifiedCount ?? 0 };
  }

  return withJsonDb((db) => {
    let updatedCount = 0;
    db.courses = db.courses.map((c) => {
      if (c.isSampleFee) {
        updatedCount += 1;
        return { ...c, isSampleFee: false, updatedAt: now };
      }
      return c;
    });
    return { result: { updatedCount }, dirty: updatedCount > 0 };
  });
}

export async function exportSanitizedDatabase() {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const [
      users,
      students,
      admins,
      courses,
      batches,
      enrollments,
      lessons,
      studyMaterials,
      exams,
      questions,
      results,
      notices,
      testimonials,
      banners,
      contactInquiries,
      siteSettings,
    ] = await Promise.all([
      UserModel.find({}).lean(),
      StudentModel.find({}).lean(),
      AdminModel.find({}).lean(),
      CourseModel.find({}).lean(),
      BatchModel.find({}).lean(),
      EnrollmentModel.find({}).lean(),
      LessonModel.find({}).lean(),
      StudyMaterialModel.find({}).lean(),
      ExamModel.find({}).lean(),
      QuestionModel.find({}).lean(),
      ResultModel.find({}).lean(),
      NoticeModel.find({}).lean(),
      TestimonialModel.find({}).lean(),
      BannerModel.find({}).lean(),
      ContactInquiryModel.find({}).lean(),
      getSiteSettings(),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      storageMode: 'mongodb-atlas',
      users: serializeDoc<UserRecord[]>(users).map((u) => ({
        ...u,
        passwordHash: '[REDACTED]',
      })),
      students: serializeDoc(students),
      admins: serializeDoc(admins),
      courses: serializeDoc(courses),
      batches: serializeDoc(batches),
      enrollments: serializeDoc(enrollments),
      lessons: serializeDoc(lessons),
      studyMaterials: serializeDoc(studyMaterials),
      exams: serializeDoc(exams),
      questions: serializeDoc(questions),
      results: serializeDoc(results),
      notices: serializeDoc(notices),
      testimonials: serializeDoc(testimonials),
      banners: serializeDoc(banners),
      contactInquiries: serializeDoc(contactInquiries),
      siteSettings,
    };
  }

  return withJsonDb((db) => ({
    result: {
      exportedAt: new Date().toISOString(),
      storageMode: 'local-json',
      ...db,
      users: db.users.map((u) => ({ ...u, passwordHash: '[REDACTED]' })),
    },
  }));
}

export async function syncYouTubeSeedLessons(): Promise<{ syncedCount: number }> {
  const seed = await buildSeedSnapshot();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    for (const lesson of seed.lessons) {
      await LessonModel.findByIdAndUpdate(
        lesson._id,
        { $set: lesson },
        { upsert: true, new: true }
      );
    }
    return { syncedCount: seed.lessons.length };
  }

  return withJsonDb((db) => {
    const existingIds = new Set(db.lessons.map((l) => l._id));
    for (const lesson of seed.lessons) {
      if (existingIds.has(lesson._id)) {
        const idx = db.lessons.findIndex((l) => l._id === lesson._id);
        db.lessons[idx] = lesson;
      } else {
        db.lessons.push(lesson);
      }
    }
    return { result: { syncedCount: seed.lessons.length }, dirty: true };
  });
}
