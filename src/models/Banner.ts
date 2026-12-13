import mongoose, { Schema, Model } from 'mongoose';

export interface IBanner {
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  themeAccent: 'electric' | 'amber' | 'emerald' | 'indigo' | 'rose';
  physicsEquationTag: string;
  order: number;
  isActive: boolean;
}

const BannerSchema = new Schema<IBanner>(
  {
    badge: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    ctaText: { type: String, required: true },
    ctaHref: { type: String, required: true },
    themeAccent: {
      type: String,
      enum: ['electric', 'amber', 'emerald', 'indigo', 'rose'],
      default: 'electric',
    },
    physicsEquationTag: { type: String, default: 'F = ma' },
    order: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const BannerModel: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>('Banner', BannerSchema);
