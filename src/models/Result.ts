import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IResult {
  examId: Types.ObjectId;
  examTitle: string;
  studentUserId?: Types.ObjectId;
  studentName: string;
  studentPhone: string;
  totalMarks: number;
  obtainedMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unattempted: number;
  accuracyPercentage: number;
  chapterPerformance: {
    chapter: string;
    total: number;
    obtained: number;
    accuracy: number;
  }[];
  isPublished: boolean;
  submittedAt: Date;
}

const ResultSchema = new Schema<IResult>(
  {
    examId: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
    examTitle: { type: String, required: true },
    studentUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String, required: true },
    studentPhone: { type: String, default: '' },
    totalMarks: { type: Number, required: true },
    obtainedMarks: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    incorrectAnswers: { type: Number, required: true },
    unattempted: { type: Number, default: 0 },
    accuracyPercentage: { type: Number, required: true },
    chapterPerformance: [
      {
        chapter: { type: String, required: true },
        total: { type: Number, required: true },
        obtained: { type: Number, required: true },
        accuracy: { type: Number, required: true },
      },
    ],
    isPublished: { type: Boolean, default: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ResultModel: Model<IResult> =
  mongoose.models.Result || mongoose.model<IResult>('Result', ResultSchema);
