import { Score } from '../models/Score.js';
import { getDBStatus } from '../config/db.js';

// In-memory score store fallback
const inMemoryScores = [];

export class ScoreService {
  async recordScore({ userId, username, gameId, points, levelReached, roundsWon, totalRounds }) {
    const accuracy = totalRounds > 0 ? Math.round((roundsWon / totalRounds) * 100) : 0;
    const { isConnected } = getDBStatus();

    if (isConnected) {
      return await Score.create({
        userId: userId || null,
        username,
        gameId: gameId || null,
        points,
        levelReached,
        roundsWon,
        totalRounds,
        accuracy,
        playedAt: new Date()
      });
    } else {
      const entry = {
        _id: 'mem_sc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        userId: userId || null,
        username,
        gameId: gameId || null,
        points,
        levelReached,
        roundsWon,
        totalRounds,
        accuracy,
        playedAt: new Date().toISOString()
      };
      inMemoryScores.push(entry);
      return entry;
    }
  }

  async getTopLeaderboard(limit = 10) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      return await Score.find()
        .sort({ points: -1, playedAt: -1 })
        .limit(limit)
        .lean();
    } else {
      return [...inMemoryScores]
        .sort((a, b) => b.points - a.points || new Date(b.playedAt) - new Date(a.playedAt))
        .slice(0, limit);
    }
  }

  async getUserHistory(userId) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      return await Score.find({ userId })
        .sort({ playedAt: -1 })
        .limit(20)
        .lean();
    } else {
      return inMemoryScores
        .filter((s) => String(s.userId) === String(userId))
        .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt))
        .slice(0, 20);
    }
  }
}

export const scoreService = new ScoreService();
