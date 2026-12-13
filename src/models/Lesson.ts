import mongoose, { Schema, Model, Types } from 'mongoose';

export interface ILesson {
  courseId: Types.ObjectId;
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
}

const LessonSchema = new Schema<ILesson>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    chapterTitle: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    videoUrl: { type: String, required: true },
    youtubeVideoId: { type: String, default: '' },
    durationMinutes: { type: Number, default: 45 },
    durationLabel: { type: String, default: '' },
    playlistTitle: { type: String, default: '' },
    playlistId: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    instructorName: { type: String, default: 'Mahmudul Hasan Sakib' },
    isFreeTrial: { type: Boolean, default: false },
    order: { type: Number, default: 1 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const LessonModel: Model<ILesson> =
  mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);
