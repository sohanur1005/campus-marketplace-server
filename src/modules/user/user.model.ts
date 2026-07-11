import { Schema, model } from 'mongoose';
import { IUser } from './user.interface.js';
import { StudentVerificationStatus } from '../../constants/enums.js';
import { ALL_ROLES, ROLES } from '../../constants/roles.js';

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Don't select password by default
    },
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.STUDENT,
    },
    studentVerificationStatus: {
      type: String,
      enum: Object.values(StudentVerificationStatus),
      default: StudentVerificationStatus.PENDING,
    },
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University is required'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
    },
    profilePicture: {
      type: String,
      default: '',
    },
    ratings: {
      averageRating: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0 },
    },
    transactionSummary: {
      totalSales: { type: Number, default: 0 },
      totalPurchases: { type: Number, default: 0 },
      totalRentals: { type: Number, default: 0 },
      totalExchanges: { type: Number, default: 0 },
    },
    refreshTokens: {
      type: [String],
      select: false,
    },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    verificationToken: { type: String, select: false },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast searching and validation checks
userSchema.index({ studentVerificationStatus: 1 });
userSchema.index({ university: 1 });

export const User = model<IUser>('User', userSchema);
export default User;
