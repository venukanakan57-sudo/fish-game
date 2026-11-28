import { Game } from '../models/Game.js';
import { fishService } from './fish.service.js';
import { scoreService } from './score.service.js';
import { userService } from './user.service.js';
import { getDBStatus } from '../config/db.js';
import { eventBus } from '../events/bus.js';

// In-memory game store fallback
const inMemoryGames = new Map();

export const MAX_ROUNDS = 10;
export const INITIAL_LIVES = 3;

export class GameService {
  /**
   * Calculates round time limit based on progressive difficulty levels:
   * Rounds 1-3: 30s (Easy - Level 1)
   * Rounds 4-7: 20s (Medium - Level 2)
   * Rounds 8-10: 10s (Hard - Level 3)
   */
  getTimeLimitForRound(roundNumber) {
    if (roundNumber <= 3) return 30;
    if (roundNumber <= 7) return 20;
    return 10;
  }

  getLevelForRound(roundNumber) {
    if (roundNumber <= 3) return 1;
    if (roundNumber <= 7) return 2;
    return 3;
  }

  async createGame({ userId = null, username = 'Guest' }) {
    const { isConnected } = getDBStatus();

    if (isConnected) {
      // Complete any previously abandoned active games for this user
      if (userId) {
        await Game.updateMany({ userId, status: 'active' }, { status: 'game_over', endedAt: new Date() });
      }

      const game = await Game.create({
        userId,
        username,
        level: 1,
        status: 'active',
        currentRound: 1,
        score: 0,
        lives: INITIAL_LIVES,
        streak: 0,
        maxStreak: 0,
        rounds: []
      });
      return game;
    } else {
      const id = 'mem_gm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const gameDoc = {
        _id: id,
        id,
        userId,
        username,
        level: 1,
        status: 'active',
        currentRound: 1,
        score: 0,
        lives: INITIAL_LIVES,
        streak: 0,
        maxStreak: 0,
        rounds: [],
        startedAt: new Date().toISOString(),
        endedAt: null
      };
      inMemoryGames.set(id, gameDoc);
      return gameDoc;
    }
  }

  async findGameById(gameId) {
    const { isConnected } = getDBStatus();
    if (isConnected) {
      return await Game.findById(gameId);
    } else {
      return inMemoryGames.get(gameId) || null;
    }
  }

  async getActiveRound(gameId) {
    const game = await this.findGameById(gameId);
    if (!game) throw new Error('Game session not found');
    if (game.status !== 'active') throw new Error(`Game has ended with status: ${game.status}`);

    // Check if an uncompleted round already exists for current round
    const existing = game.rounds.find((r) => r.roundNumber === game.currentRound && r.answered === undefined && r.submittedDigit === null);
    if (existing && new Date() < new Date(existing.expiresAt)) {
      return fishService.sanitizeForClient(existing, {
        roundNumber: existing.roundNumber,
        level: existing.level,
        timeLimit: existing.timeLimit,
        expiresAt: existing.expiresAt
      });
    }

    // Otherwise, fetch new puzzle from Fish API
    const puzzle = await fishService.fetchRandomPuzzle();
    const timeLimit = this.getTimeLimitForRound(game.currentRound);
    const level = this.getLevelForRound(game.currentRound);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + timeLimit * 1000);

    const roundData = {
      roundNumber: game.currentRound,
      level,
      imageUrl: puzzle.imageUrl,
      solution: puzzle.solution, // STORED EXCLUSIVELY ON SERVER
      chest: puzzle.chest,
      timeLimit,
      startedAt: now,
      expiresAt,
      submittedDigit: null,
      isCorrect: null,
      timeTaken: null,
      pointsEarned: 0,
      hintUsed: false
    };

    game.rounds.push(roundData);
    game.level = level;

    const { isConnected } = getDBStatus();
    if (isConnected) {
      await game.save();
    }

    // Emit domain event for round started
    eventBus.emitRoundStarted({
      gameId: game._id || game.id,
      username: game.username,
      roundNumber: roundData.roundNumber,
      level: roundData.level,
      timeLimit: roundData.timeLimit
    });

    return fishService.sanitizeForClient(roundData, {
      roundNumber: roundData.roundNumber,
      level: roundData.level,
      timeLimit: roundData.timeLimit,
      expiresAt: roundData.expiresAt
    });
  }

  async submitAnswer({ gameId, digit, userId = null }) {
    const game = await this.findGameById(gameId);
    if (!game) throw new Error('Game session not found');
    if (game.status !== 'active') throw new Error(`Cannot submit answer. Game status is ${game.status}`);

    const round = game.rounds.find((r) => r.roundNumber === game.currentRound && r.submittedDigit === null);
    if (!round) throw new Error('No active round found awaiting an answer.');

    const now = new Date();
    const roundStarted = new Date(round.startedAt).getTime();
    const timeTaken = Math.max(0, Math.floor((now.getTime() - roundStarted) / 1000));

    // Grace period of 1500ms for network latency
    const isTimeout = now.getTime() > new Date(round.expiresAt).getTime() + 1500;
    const isCorrect = !isTimeout && parseInt(digit, 10) === round.solution;

    round.submittedDigit = parseInt(digit, 10);
    round.isCorrect = isCorrect;
    round.timeTaken = timeTaken;

    let pointsAwarded = 0;
    if (isCorrect) {
      // Base score: 100 points
      const basePoints = 100;
      // Time bonus: 10 points per remaining second
      const remainingSeconds = Math.max(0, round.timeLimit - timeTaken);
      const timeBonus = remainingSeconds * 10;

      // Streak multiplier
      game.streak += 1;
      if (game.streak > game.maxStreak) {
        game.maxStreak = game.streak;
      }

      let multiplier = 1.0;
      if (game.streak >= 5) multiplier = 2.0;
      else if (game.streak >= 3) multiplier = 1.5;

      pointsAwarded = Math.round((basePoints + timeBonus) * multiplier);
      game.score += pointsAwarded;
      round.pointsEarned = pointsAwarded;
    } else {
      // Penalty: Reset streak, lose 1 life
      game.streak = 0;
      game.lives -= 1;
    }

    // Check game termination conditions
    let gameOver = false;
    let completed = false;

    if (game.lives <= 0) {
      game.status = 'game_over';
      game.endedAt = now;
      gameOver = true;
    } else if (game.currentRound >= MAX_ROUNDS) {
      game.status = 'completed';
      game.endedAt = now;
      completed = true;
    } else {
      game.currentRound += 1;
      game.level = this.getLevelForRound(game.currentRound);
    }

    const { isConnected } = getDBStatus();
    if (isConnected) {
      await game.save();
    }

    // Emit domain event: answer checked
    eventBus.emitAnswerChecked({
      gameId: game._id || game.id,
      username: game.username,
      roundNumber: round.roundNumber,
      isCorrect,
      pointsEarned: pointsAwarded,
      streak: game.streak,
      livesRemaining: game.lives
    });

    if (isCorrect) {
      eventBus.emitScoreUpdated({
        gameId: game._id || game.id,
        username: game.username,
        score: game.score,
        streak: game.streak
      });
    }

    // Record score & update user profile if completed or game over
    let finalScoreRecord = null;
    if (gameOver || completed) {
      const roundsWon = game.rounds.filter((r) => r.isCorrect).length;
      finalScoreRecord = await scoreService.recordScore({
        userId: game.userId,
        username: game.username,
        gameId: game._id || game.id,
        points: game.score,
        levelReached: game.level,
        roundsWon,
        totalRounds: game.rounds.length
      });

      if (game.userId) {
        await userService.updateStats(game.userId, {
          score: game.score,
          isWin: completed && game.lives > 0
        });
      }

      // Emit domain event: game completed
      eventBus.emitGameCompleted({
        gameId: game._id || game.id,
        username: game.username,
        finalScore: game.score,
        status: game.status,
        level: game.level
      });
    }

    return {
      roundResult: {
        isCorrect,
        isTimeout,
        correctSolution: round.solution, // Solution revealed ONLY after submission!
        pointsEarned: pointsAwarded,
        timeTaken,
        streak: game.streak
      },
      gameState: {
        gameId: game._id || game.id,
        status: game.status,
        score: game.score,
        lives: game.lives,
        streak: game.streak,
        currentRound: game.currentRound,
        level: game.level,
        isFinished: gameOver || completed
      },
      finalScoreRecord
    };
  }

  async useHint(gameId) {
    const game = await this.findGameById(gameId);
    if (!game) throw new Error('Game session not found');
    if (game.status !== 'active') throw new Error('Game is not active');

    const round = game.rounds.find((r) => r.roundNumber === game.currentRound && r.submittedDigit === null);
    if (!round) throw new Error('No active round to use hint for');
    if (round.hintUsed) throw new Error('Hint already activated for this round');

    const HINT_COST = 50;
    if (game.score < HINT_COST) {
      throw new Error(`Insufficient score points for hint. Need ${HINT_COST} points, current score: ${game.score}`);
    }

    game.score -= HINT_COST;
    round.hintUsed = true;

    // Generate 3 incorrect choices to eliminate (between 0 and 9, excluding round.solution)
    const incorrect = [];
    while (incorrect.length < 3) {
      const rand = Math.floor(Math.random() * 10);
      if (rand !== round.solution && !incorrect.includes(rand)) {
        incorrect.push(rand);
      }
    }

    const { isConnected } = getDBStatus();
    if (isConnected) {
      await game.save();
    }

    return {
      eliminatedDigits: incorrect,
      currentScore: game.score,
      hintUsed: true
    };
  }
}

export const gameService = new GameService();
