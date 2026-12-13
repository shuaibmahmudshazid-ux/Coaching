import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IEnrollment {
  trackingCode: string;
  type: 'course_enrollment' | 'free_trial';
  userId?: Types.ObjectId;
  studentName: string;
  phone: string;
  email: string;
  classLevel: string;
  academicBatch: string;
  courseId: Types.ObjectId;
  courseTitle: string;
  batchId?: Types.ObjectId;
  institution: string;
  guardianPhone: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  reviewedAt?: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    trackingCode: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ['course_enrollment', 'free_trial'],
      default: 'course_enrollment',
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    classLevel: { type: String, required: true },
    academicBatch: { type: String, default: 'Upcoming Batch' },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    courseTitle: { type: String, required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
    institution: { type: String, default: '' },
    guardianPhone: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNote: { type: String, default: '' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const EnrollmentModel: Model<IEnrollment> =
  mongoose.models.Enrollment ||
  mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
