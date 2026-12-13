import mongoose, { Schema, Model } from 'mongoose';

export interface ICourse {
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
  syllabus: {
    chapterNumber: number;
    chapterTitle: string;
    topics: string[];
    lectureCount: number;
    examCount: number;
  }[];
  routine: {
    day: string;
    time: string;
    activity: string;
    batchType: string;
  }[];
  teacher: {
    name: string;
    designation: string;
    qualifications: string;
    bio: string;
  };
  faqs: {
    question: string;
    answer: string;
  }[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
}

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['Class 7–8', 'Class 9–10 / SSC', 'HSC', 'Model Test', 'Admission'],
      required: true,
    },
    classLevel: { type: String, required: true },
    batchName: { type: String, required: true },
    deliveryMode: {
      type: String,
      enum: ['Online', 'Offline', 'Combo'],
      default: 'Combo',
    },
    thumbnailUrl: { type: String, default: '' },
    shortDescription: { type: String, required: true },
    overview: { type: String, required: true },
    duration: { type: String, required: true },
    lectureCount: { type: Number, required: true, min: 0 },
    examCount: { type: Number, required: true, min: 0 },
    fee: { type: Number, required: true, min: 0 },
    isSampleFee: { type: Boolean, default: true },
    highlights: [{ type: String }],
    learningOutcomes: [{ type: String }],
    syllabus: [
      {
        chapterNumber: { type: Number, required: true },
        chapterTitle: { type: String, required: true },
        topics: [{ type: String }],
        lectureCount: { type: Number, default: 1 },
        examCount: { type: Number, default: 1 },
      },
    ],
    routine: [
      {
        day: { type: String, required: true },
        time: { type: String, required: true },
        activity: { type: String, required: true },
        batchType: { type: String, default: 'Main Batch' },
      },
    ],
    teacher: {
      name: { type: String, required: true },
      designation: { type: String, required: true },
      qualifications: { type: String, required: true },
      bio: { type: String, required: true },
    },
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    isFeatured: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CourseModel: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
