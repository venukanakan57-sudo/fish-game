import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema(
  {
    roundNumber: { type: Number, required: true },
    level: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    solution: { type: Number, required: true }, // NEVER EXPOSED TO CLIENT
    chest: { type: Number, default: 0 },
    timeLimit: { type: Number, required: true }, // in seconds
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    submittedDigit: { type: Number, default: null },
    isCorrect: { type: Boolean, default: null },
    timeTaken: { type: Number, default: null },
    pointsEarned: { type: Number, default: 0 },
    hintUsed: { type: Boolean, default: false }
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null // null for guest players
    },
    username: {
      type: String,
      required: true,
      default: 'Guest Player'
    },
    level: {
      type: Number,
      default: 1
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'game_over'],
      default: 'active'
    },
    currentRound: {
      type: Number,
      default: 1
    },
    score: {
      type: Number,
      default: 0
    },
    lives: {
      type: Number,
      default: 3
    },
    streak: {
      type: Number,
      default: 0
    },
    maxStreak: {
      type: Number,
      default: 0
    },
    rounds: [roundSchema],
    startedAt: {
      type: Date,
      default: Date.now
    },
    endedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const Game = mongoose.model('Game', gameSchema);
