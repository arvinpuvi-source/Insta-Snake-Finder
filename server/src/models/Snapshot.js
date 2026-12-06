import mongoose from 'mongoose';

const profileEntrySchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    displayName: { type: String, default: null },
    profileUrl: { type: String, required: true },
    avatarUrl: { type: String, default: null },
    timestamp: { type: Number, default: null },
  },
  { _id: false }
);

const snapshotSchema = new mongoose.Schema(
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
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    capturedAt: {
      type: Date,
      default: Date.now,
    },
    followers: {
      type: [profileEntrySchema],
      default: [],
    },
    following: {
      type: [profileEntrySchema],
      default: [],
    },
    summary: {
      followersCount: { type: Number, default: 0 },
      followingCount: { type: Number, default: 0 },
      snakesCount: { type: Number, default: 0 },
      mutualsCount: { type: Number, default: 0 },
      fansCount: { type: Number, default: 0 },
    },
    sourceFiles: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

snapshotSchema.index({ igAccountId: 1, capturedAt: -1 });

export const Snapshot = mongoose.model('Snapshot', snapshotSchema);
