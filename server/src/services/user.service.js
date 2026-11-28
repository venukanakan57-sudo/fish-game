import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { getDBStatus } from '../config/db.js';

// In-memory fallback repository when MongoDB connection is not configured locally
const inMemoryUsers = new Map();

export class UserService {
  async createUser({ username, email, password }) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const { isConnected } = getDBStatus();

    if (isConnected) {
      const existingUser = await User.findOne({
        $or: [{ username }, { email: email.toLowerCase() }]
      });
      if (existingUser) {
        throw new Error('Username or email already in use');
      }

      const user = await User.create({
        username,
        email: email.toLowerCase(),
        passwordHash
      });
      return user.toJSON();
    } else {
      // In-memory store
      for (const u of inMemoryUsers.values()) {
        if (u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()) {
          throw new Error('Username or email already in use');
        }
      }

      const id = 'mem_usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const userDoc = {
        _id: id,
        id,
        username,
        email: email.toLowerCase(),
        passwordHash,
        bestScore: 0,
        gamesPlayed: 0,
        totalWins: 0,
        createdAt: new Date().toISOString()
      };
      inMemoryUsers.set(id, userDoc);

      const copy = { ...userDoc };
      delete copy.passwordHash;
      return copy;
    }
  }

  async findByUsername(username) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      return await User.findOne({ username });
    } else {
      for (const u of inMemoryUsers.values()) {
        if (u.username.toLowerCase() === username.toLowerCase()) {
          return {
            ...u,
            comparePassword: async (pwd) => bcrypt.compare(pwd, u.passwordHash),
            toJSON: () => {
              const c = { ...u };
              delete c.passwordHash;
              return c;
            }
          };
        }
      }
      return null;
    }
  }

  async findById(id) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      const user = await User.findById(id);
      return user ? user.toJSON() : null;
    } else {
      const u = inMemoryUsers.get(id);
      if (!u) return null;
      const copy = { ...u };
      delete copy.passwordHash;
      return copy;
    }
  }

  async updateStats(userId, { score, isWin }) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      const user = await User.findById(userId);
      if (user) {
        user.gamesPlayed += 1;
        if (isWin) user.totalWins += 1;
        if (score > user.bestScore) user.bestScore = score;
        await user.save();
        return user.toJSON();
      }
    } else {
      const u = inMemoryUsers.get(userId);
      if (u) {
        u.gamesPlayed += 1;
        if (isWin) u.totalWins += 1;
        if (score > u.bestScore) u.bestScore = score;
        const copy = { ...u };
        delete copy.passwordHash;
        return copy;
      }
    }
    return null;
  }
}

export const userService = new UserService();
