import mongoose, { Schema, Model } from 'mongoose';

export interface IContactInquiry {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'resolved';
  adminNote: string;
}

const ContactInquirySchema = new Schema<IContactInquiry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['unread', 'resolved'], default: 'unread' },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export const ContactInquiryModel: Model<IContactInquiry> =
  mongoose.models.ContactInquiry ||
  mongoose.model<IContactInquiry>('ContactInquiry', ContactInquirySchema);
