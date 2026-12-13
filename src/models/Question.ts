import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IQuestion {
  examId: Types.ObjectId;
  chapterTag: string;
  questionText: string;
  formulaHint?: string;
  options: string[];
  correctOptionIndex: number;
  marks: number;
  explanation: string;
  order: number;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    examId: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
    chapterTag: { type: String, required: true },
    questionText: { type: String, required: true },
    formulaHint: { type: String, default: '' },
    options: {
      type: [String],
      validate: {
        validator: (arr: string[]) => arr.length === 4,
        message: 'Each MCQ question must have exactly 4 options.',
      },
      required: true,
    },
    correctOptionIndex: { type: Number, min: 0, max: 3, required: true },
    marks: { type: Number, default: 1 },
    explanation: { type: String, default: '' },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const QuestionModel: Model<IQuestion> =
  mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
