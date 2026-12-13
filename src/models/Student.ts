import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IStudent {
  userId: Types.ObjectId;
  studentCode: string;
  classLevel: string;
  academicBatch: string;
  institution: string;
  guardianPhone: string;
  enrolledCourseIds: Types.ObjectId[];
  batchIds: Types.ObjectId[];
  status: 'active' | 'inactive';
}

const StudentSchema = new Schema<IStudent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    studentCode: { type: String, required: true, unique: true },
    classLevel: { type: String, required: true },
    academicBatch: { type: String, required: true },
    institution: { type: String, default: '' },
    guardianPhone: { type: String, default: '' },
    enrolledCourseIds: [{ type: Schema.Types.ObjectId, ref: 'Course' }],
    batchIds: [{ type: Schema.Types.ObjectId, ref: 'Batch' }],
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

export const StudentModel: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema);
