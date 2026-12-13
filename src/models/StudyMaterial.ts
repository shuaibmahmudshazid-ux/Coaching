import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IStudyMaterial {
  courseId: Types.ObjectId;
  chapterTitle: string;
  title: string;
  description: string;
  materialType: 'Lecture Sheet' | 'Formula Guide' | 'CQ & MCQ Bank' | 'Practice Sheet';
  fileUrl: string;
  isPublicSample: boolean;
  isPublished: boolean;
}

const StudyMaterialSchema = new Schema<IStudyMaterial>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    chapterTitle: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    materialType: {
      type: String,
      enum: ['Lecture Sheet', 'Formula Guide', 'CQ & MCQ Bank', 'Practice Sheet'],
      default: 'Lecture Sheet',
    },
    fileUrl: { type: String, required: true },
    isPublicSample: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const StudyMaterialModel: Model<IStudyMaterial> =
  mongoose.models.StudyMaterial ||
  mongoose.model<IStudyMaterial>('StudyMaterial', StudyMaterialSchema);
