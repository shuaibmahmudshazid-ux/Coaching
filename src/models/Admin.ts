import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IAdmin {
  userId: Types.ObjectId;
  designation: string;
  permissions: string[];
  lastLoginAt?: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    designation: { type: String, default: 'Academic Administrator' },
    permissions: [{ type: String }],
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const AdminModel: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
