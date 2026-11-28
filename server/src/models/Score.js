import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    username: {
      type: String,
      required: true
    },
    gameId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Game',
      default: null
    },
    points: {
      type: Number,
      required: true
    },
    levelReached: {
      type: Number,
      default: 1
    },
    roundsWon: {
      type: Number,
      default: 0
    },
    totalRounds: {
      type: Number,
      default: 0
    },
    accuracy: {
      type: Number,
      default: 0 // percentage
    },
    playedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

scoreSchema.index({ points: -1, playedAt: -1 });

export const Score = mongoose.model('Score', scoreSchema);
