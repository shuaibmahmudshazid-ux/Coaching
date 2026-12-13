import mongoose, { Schema, Model } from 'mongoose';

export interface ISiteSettings {
  brandName: string;
  brandSubtitle: string;
  banglaTagline: string;
  topNoticeText: string;
  helplinePhone: string;
  supportEmail: string;
  campusAddress: string;
  officeHours: string;
  heroBadge: string;
  heroHeadline: string;
  heroDescription: string;
  youtubeChannelUrl: string;
  facebookPageUrl: string;
  enrollmentOpen: boolean;
  freeTrialOpen: boolean;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    brandName: { type: String, default: "Sakib's Physicsphere" },
    brandSubtitle: { type: String, default: 'Concept-First Physics Academy' },
    banglaTagline: { type: String, default: 'মুখস্থ নয়, ফিজিক্স শিখো বুঝে।' },
    topNoticeText: {
      type: String,
      default: 'SSC, HSC & Admission Physics Batches Open',
    },
    helplinePhone: { type: String, default: '+880 1700-000000' },
    supportEmail: { type: String, default: 'info@physicsphere.edu.bd' },
    campusAddress: {
      type: String,
      default:
        "Salam Cycle Goli, Opposite Barishal Govt. Girls' High School, Barishal, Bangladesh",
    },
    officeHours: {
      type: String,
      default: 'Saturday – Thursday: 9:00 AM – 8:00 PM',
    },
    heroBadge: {
      type: String,
      default: "BANGLADESH'S CONCEPT-FIRST PHYSICS ACADEMY",
    },
    heroHeadline: {
      type: String,
      default: 'Understand Physics. Master Concepts. Achieve Excellence.',
    },
    heroDescription: {
      type: String,
      default:
        "Build strong fundamentals, develop problem-solving skills and prepare confidently for your academic examinations with Sakib's Physicsphere.",
    },
    youtubeChannelUrl: {
      type: String,
      default: 'https://www.youtube.com/@Sakibsphysicsphere',
    },
    facebookPageUrl: {
      type: String,
      default: 'https://www.facebook.com',
    },
    enrollmentOpen: { type: Boolean, default: true },
    freeTrialOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
