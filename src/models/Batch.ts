import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IBatch {
  name: string;
  code: string;
  courseId: Types.ObjectId;
  classLevel: string;
  medium: 'Bangla' | 'English';
  mode: 'Online' | 'Offline' | 'Combo';
  scheduleDays: string;
  timeSlot: string;
  seatCapacity: number;
  isActive: boolean;
}

const BatchSchema = new Schema<IBatch>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    classLevel: { type: String, required: true },
    medium: { type: String, enum: ['Bangla', 'English'], default: 'Bangla' },
    mode: { type: String, enum: ['Online', 'Offline', 'Combo'], default: 'Combo' },
    scheduleDays: { type: String, required: true },
    timeSlot: { type: String, required: true },
    seatCapacity: { type: Number, default: 60 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const BatchModel: Model<IBatch> =
  mongoose.models.Batch || mongoose.model<IBatch>('Batch', BatchSchema);
