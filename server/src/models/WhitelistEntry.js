import mongoose from 'mongoose';

const whitelistEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    igAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'IgAccount',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Safe-listed',
    },
  },
  { timestamps: true }
);

whitelistEntrySchema.index({ igAccountId: 1, username: 1 }, { unique: true });

export const WhitelistEntry = mongoose.model('WhitelistEntry', whitelistEntrySchema);
