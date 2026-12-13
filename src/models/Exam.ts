import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IExam {
  courseId: Types.ObjectId;
  title: string;
  examType:
    | 'Daily MCQ'
    | 'Chapter-Wise'
    | 'Weekly'
    | 'Monthly'
    | 'Model Test'
    | 'CQ Practice'
    | 'MCQ Practice';
  chapterTitle: string;
  durationMinutes: number;
  totalMarks: number;
  scheduledAt: Date;
  windowText: string;
  isFreeSample: boolean;
  resultsPublished: boolean;
  isActive: boolean;
}

const ExamSchema = new Schema<IExam>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true, trim: true },
    examType: {
      type: String,
      enum: [
        'Daily MCQ',
        'Chapter-Wise',
        'Weekly',
        'Monthly',
        'Model Test',
        'CQ Practice',
        'MCQ Practice',
      ],
      required: true,
    },
    chapterTitle: { type: String, required: true },
    durationMinutes: { type: Number, default: 20 },
    totalMarks: { type: Number, default: 10 },
    scheduledAt: { type: Date, default: Date.now },
    windowText: { type: String, default: '10:00 AM – 10:00 PM' },
    isFreeSample: { type: Boolean, default: false },
    resultsPublished: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ExamModel: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>('Exam', ExamSchema);
