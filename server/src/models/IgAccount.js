import mongoose from 'mongoose';

const igAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    handle: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 60,
    },
    displayLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    ownershipAttested: {
      type: Boolean,
      required: true,
      default: true,
    },
    accessRole: {
      type: String,
      enum: ['owner', 'authorized_manager'],
      default: 'owner',
    },
    avatarUrl: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

igAccountSchema.index({ userId: 1, handle: 1 }, { unique: true });

export const IgAccount = mongoose.model('IgAccount', igAccountSchema);
