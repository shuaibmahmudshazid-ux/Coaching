import mongoose, { Schema, Model } from 'mongoose';

export interface ITestimonial {
  studentName: string;
  classBatch: string;
  avatarInitials: string;
  photoUrl?: string;
  feedback: string;
  achievement?: string;
  isAchievementVerified: boolean;
  isSampleDemo: boolean;
  isPublished: boolean;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    studentName: { type: String, required: true, trim: true },
    classBatch: { type: String, required: true },
    avatarInitials: { type: String, required: true },
    photoUrl: { type: String, default: '' },
    feedback: { type: String, required: true },
    achievement: { type: String, default: '' },
    isAchievementVerified: { type: Boolean, default: false },
    isSampleDemo: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const TestimonialModel: Model<ITestimonial> =
  mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>('Testimonial', TestimonialSchema);
