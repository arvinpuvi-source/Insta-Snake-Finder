import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { IgAccount } from '../models/IgAccount.js';
import { Snapshot } from '../models/Snapshot.js';
import { WhitelistEntry } from '../models/WhitelistEntry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_DB_PATH = path.resolve(__dirname, '../../.local-db.json');

let mode = 'local'; // 'mongodb' | 'local'
let persistFile = false;

const memory = {
  users: [],
  accounts: [],
  snapshots: [],
  whitelists: [],
};

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function loadFromDisk() {
  if (!persistFile) return;
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
      memory.users = Array.isArray(parsed.users) ? parsed.users : [];
      memory.accounts = Array.isArray(parsed.accounts) ? parsed.accounts : [];
      memory.snapshots = Array.isArray(parsed.snapshots) ? parsed.snapshots : [];
      memory.whitelists = Array.isArray(parsed.whitelists) ? parsed.whitelists : [];
    }
  } catch {
    // Ignore corrupt local dev cache
  }
}

function saveToDisk() {
  if (!persistFile) return;
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(memory, null, 2), 'utf8');
  } catch {
    // Best-effort dev persistence
  }
}

export function resetLocalStore() {
  memory.users = [];
  memory.accounts = [];
  memory.snapshots = [];
  memory.whitelists = [];
}

export async function initDatabase({ mongoUri = '', nodeEnv = 'development', memoryOnly = false } = {}) {
  if (mongoUri) {
    await mongoose.connect(mongoUri);
    mode = 'mongodb';
    console.log('✅ Connected to MongoDB via MONGO_URI');
    return { mode };
  }

  if (nodeEnv === 'production') {
    throw new Error('MONGO_URI must be set in production.');
  }

  mode = 'local';
  persistFile = !memoryOnly && nodeEnv !== 'test';
  if (persistFile) loadFromDisk();
  console.log(
    persistFile
      ? '🧪 Using local JSON-backed MongoDB dev store (set MONGO_URI in .env for MongoDB)'
      : '🧪 Using in-memory store'
  );
  return { mode };
}

export async function closeDatabase() {
  if (mode === 'mongodb') {
    await mongoose.disconnect();
  }
}

function safeUser(doc) {
  if (!doc) return null;
  if (typeof doc.toSafeJSON === 'function') return doc.toSafeJSON();
  return {
    id: String(doc._id || doc.id),
    name: doc.name,
    email: doc.email,
    plan: doc.plan,
    planUpdatedAt: doc.planUpdatedAt,
    createdAt: doc.createdAt,
  };
}

export const db = {
  users: {
    async findByEmail(email) {
      const normalized = email.toLowerCase();
      if (mode === 'mongodb') {
        const doc = await User.findOne({ email: normalized });
        return doc ? { ...doc.toObject(), id: doc._id.toString() } : null;
      }
      return memory.users.find((u) => u.email === normalized) || null;
    },

    async findById(id) {
      if (mode === 'mongodb') {
        const doc = await User.findById(id);
        return doc ? safeUser(doc) : null;
      }
      const found = memory.users.find((u) => u.id === String(id));
      return found ? safeUser(found) : null;
    },

    async create({ name, email, passwordHash, plan = 'free' }) {
      const normalized = email.toLowerCase();
      if (mode === 'mongodb') {
        const doc = await User.create({ name, email: normalized, passwordHash, plan });
        return safeUser(doc);
      }
      const now = new Date().toISOString();
      const user = {
        id: newId(),
        name,
        email: normalized,
        passwordHash,
        plan,
        planUpdatedAt: now,
        createdAt: now,
      };
      memory.users.push(user);
      saveToDisk();
      return safeUser(user);
    },

    async updatePlan(id, plan) {
      if (mode === 'mongodb') {
        const doc = await User.findByIdAndUpdate(
          id,
          { plan, planUpdatedAt: new Date() },
          { new: true }
        );
        return safeUser(doc);
      }
      const user = memory.users.find((u) => u.id === String(id));
      if (!user) return null;
      user.plan = plan;
      user.planUpdatedAt = new Date().toISOString();
      saveToDisk();
      return safeUser(user);
    },
  },

  accounts: {
    async findByUser(userId) {
      if (mode === 'mongodb') {
        const docs = await IgAccount.find({ userId }).sort({ createdAt: 1 }).lean();
        return docs.map((d) => ({ ...d, id: d._id.toString() }));
      }
      return memory.accounts
        .filter((a) => a.userId === String(userId))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    },

    async countByUser(userId) {
      if (mode === 'mongodb') {
        return IgAccount.countDocuments({ userId });
      }
      return memory.accounts.filter((a) => a.userId === String(userId)).length;
    },

    async findByIdAndUser(accountId, userId) {
      if (mode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(accountId)) return null;
        const doc = await IgAccount.findOne({ _id: accountId, userId }).lean();
        return doc ? { ...doc, id: doc._id.toString() } : null;
      }
      return (
        memory.accounts.find((a) => a.id === String(accountId) && a.userId === String(userId)) ||
        null
      );
    },

    async findByUserAndHandle(userId, handle) {
      const normalized = handle.toLowerCase();
      if (mode === 'mongodb') {
        const doc = await IgAccount.findOne({ userId, handle: normalized }).lean();
        return doc ? { ...doc, id: doc._id.toString() } : null;
      }
      return (
        memory.accounts.find((a) => a.userId === String(userId) && a.handle === normalized) || null
      );
    },

    async create({ userId, handle, displayLabel, accessRole, ownershipAttested }) {
      if (mode === 'mongodb') {
        const doc = await IgAccount.create({
          userId,
          handle,
          displayLabel,
          accessRole,
          ownershipAttested,
        });
        return { ...doc.toObject(), id: doc._id.toString() };
      }
      const now = new Date().toISOString();
      const acc = {
        id: newId(),
        userId: String(userId),
        handle: handle.toLowerCase(),
        displayLabel,
        accessRole,
        ownershipAttested,
        avatarUrl: null,
        createdAt: now,
      };
      memory.accounts.push(acc);
      saveToDisk();
      return acc;
    },

    async deleteByIdAndUser(accountId, userId) {
      if (mode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(accountId)) return false;
        const res = await IgAccount.deleteOne({ _id: accountId, userId });
        await Snapshot.deleteMany({ igAccountId: accountId, userId });
        await WhitelistEntry.deleteMany({ igAccountId: accountId, userId });
        return res.deletedCount > 0;
      }
      const idx = memory.accounts.findIndex(
        (a) => a.id === String(accountId) && a.userId === String(userId)
      );
      if (idx === -1) return false;
      memory.accounts.splice(idx, 1);
      memory.snapshots = memory.snapshots.filter(
        (s) => !(s.igAccountId === String(accountId) && s.userId === String(userId))
      );
      memory.whitelists = memory.whitelists.filter(
        (w) => !(w.igAccountId === String(accountId) && w.userId === String(userId))
      );
      saveToDisk();
      return true;
    },
  },

  snapshots: {
    async findMetaByAccount(accountId, userId) {
      if (mode === 'mongodb') {
        const docs = await Snapshot.find({ igAccountId: accountId, userId })
          .sort({ capturedAt: -1 })
          .select('label notes capturedAt summary sourceFiles createdAt')
          .lean();
        return docs.map((d) => ({ ...d, id: d._id.toString() }));
      }
      return memory.snapshots
        .filter((s) => s.igAccountId === String(accountId) && s.userId === String(userId))
        .sort((a, b) => new Date(b.capturedAt) - new Date(a.capturedAt))
        .map(({ followers: _f, following: _g, ...meta }) => meta);
    },

    async countByAccount(accountId, userId) {
      if (mode === 'mongodb') {
        return Snapshot.countDocuments({ igAccountId: accountId, userId });
      }
      return memory.snapshots.filter(
        (s) => s.igAccountId === String(accountId) && s.userId === String(userId)
      ).length;
    },

    async findLatestMetaByAccount(accountId) {
      if (mode === 'mongodb') {
        const doc = await Snapshot.findOne({ igAccountId: accountId })
          .sort({ capturedAt: -1 })
          .select('label capturedAt summary')
          .lean();
        return doc ? { ...doc, id: doc._id.toString() } : null;
      }
      const list = memory.snapshots
        .filter((s) => s.igAccountId === String(accountId))
        .sort((a, b) => new Date(b.capturedAt) - new Date(a.capturedAt));
      if (!list[0]) return null;
      return {
        id: list[0].id,
        label: list[0].label,
        capturedAt: list[0].capturedAt,
        summary: list[0].summary,
      };
    },

    async create(payload) {
      if (mode === 'mongodb') {
        const doc = await Snapshot.create(payload);
        const obj = doc.toObject();
        return { ...obj, id: doc._id.toString() };
      }
      const now = new Date().toISOString();
      const snap = {
        id: newId(),
        ...payload,
        userId: String(payload.userId),
        igAccountId: String(payload.igAccountId),
        capturedAt:
          payload.capturedAt instanceof Date
            ? payload.capturedAt.toISOString()
            : payload.capturedAt || now,
        createdAt: now,
      };
      memory.snapshots.push(snap);
      saveToDisk();
      return snap;
    },

    async findByIdAndUser(snapshotId, userId) {
      if (mode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(snapshotId)) return null;
        const doc = await Snapshot.findOne({ _id: snapshotId, userId }).lean();
        return doc ? { ...doc, id: doc._id.toString() } : null;
      }
      return (
        memory.snapshots.find((s) => s.id === String(snapshotId) && s.userId === String(userId)) ||
        null
      );
    },

    async findByIdAccountAndUser(snapshotId, accountId, userId) {
      if (mode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(snapshotId)) return null;
        const doc = await Snapshot.findOne({
          _id: snapshotId,
          igAccountId: accountId,
          userId,
        }).lean();
        return doc ? { ...doc, id: doc._id.toString() } : null;
      }
      return (
        memory.snapshots.find(
          (s) =>
            s.id === String(snapshotId) &&
            s.igAccountId === String(accountId) &&
            s.userId === String(userId)
        ) || null
      );
    },

    async deleteByIdAndUser(snapshotId, userId) {
      if (mode === 'mongodb') {
        if (!mongoose.Types.ObjectId.isValid(snapshotId)) return false;
        const res = await Snapshot.deleteOne({ _id: snapshotId, userId });
        return res.deletedCount > 0;
      }
      const idx = memory.snapshots.findIndex(
        (s) => s.id === String(snapshotId) && s.userId === String(userId)
      );
      if (idx === -1) return false;
      memory.snapshots.splice(idx, 1);
      saveToDisk();
      return true;
    },
  },

  whitelists: {
    async findByAccount(accountId, userId) {
      if (mode === 'mongodb') {
        return WhitelistEntry.find({ igAccountId: accountId, userId })
          .sort({ username: 1 })
          .lean();
      }
      return memory.whitelists
        .filter((w) => w.igAccountId === String(accountId) && w.userId === String(userId))
        .sort((a, b) => a.username.localeCompare(b.username));
    },

    async upsert({ userId, igAccountId, username, reason }) {
      const normalized = username.toLowerCase();
      if (mode === 'mongodb') {
        return WhitelistEntry.findOneAndUpdate(
          { igAccountId, username: normalized },
          { userId, igAccountId, username: normalized, reason },
          { upsert: true, new: true }
        ).lean();
      }
      const existing = memory.whitelists.find(
        (w) => w.igAccountId === String(igAccountId) && w.username === normalized
      );
      if (existing) {
        existing.reason = reason;
        saveToDisk();
        return existing;
      }
      const entry = {
        id: newId(),
        userId: String(userId),
        igAccountId: String(igAccountId),
        username: normalized,
        reason,
        createdAt: new Date().toISOString(),
      };
      memory.whitelists.push(entry);
      saveToDisk();
      return entry;
    },

    async deleteOne({ igAccountId, userId, username }) {
      const normalized = username.toLowerCase();
      if (mode === 'mongodb') {
        await WhitelistEntry.deleteOne({ igAccountId, userId, username: normalized });
        return true;
      }
      memory.whitelists = memory.whitelists.filter(
        (w) =>
          !(
            w.igAccountId === String(igAccountId) &&
            w.userId === String(userId) &&
            w.username === normalized
          )
      );
      saveToDisk();
      return true;
    },
  },
};
