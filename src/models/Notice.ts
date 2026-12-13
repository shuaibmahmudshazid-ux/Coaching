import mongoose, { Schema, Model } from 'mongoose';

export interface INotice {
  title: string;
  slug: string;
  category:
    | 'New Batch Announcements'
    | 'Exam Schedules'
    | 'Class Routine Updates'
    | 'Admission Notices'
    | 'Important Announcements';
  summary: string;
  content: string;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: Date;
}

const NoticeSchema = new Schema<INotice>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      enum: [
        'New Batch Announcements',
        'Exam Schedules',
        'Class Routine Updates',
        'Admission Notices',
        'Important Announcements',
      ],
      required: true,
    },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    isPinned: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const NoticeModel: Model<INotice> =
  mongoose.models.Notice || mongoose.model<INotice>('Notice', NoticeSchema);
