import { EventEmitter } from 'events';

/**
 * ============================================================================
 * SERVER-SIDE EVENT BUS (Theme 2: Event-Driven Programming)
 * ============================================================================
 * Central singleton EventEmitter that decouples domain business operations
 * from presentation, real-time broadcasts, and notification side effects.
 *
 * Supported Event Types:
 * - round:started    - Fired when a new puzzle round begins
 * - answer:checked   - Fired when a user submits an answer
 * - score:updated    - Fired when a score increases
 * - game:completed   - Fired when game ends (either victory or 0 lives)
 * - leaderboard:push - Fired to signal real-time WebSocket leaderboard broadcast
 * ============================================================================
 */
class GameEventBus extends EventEmitter {
  constructor() {
    super();
    // Allow ample listeners without memory leak warnings
    this.setMaxListeners(30);
  }

  emitRoundStarted(data) {
    this.emit('round:started', data);
  }

  emitAnswerChecked(data) {
    this.emit('answer:checked', data);
  }

  emitScoreUpdated(data) {
    this.emit('score:updated', data);
  }

  emitGameCompleted(data) {
    this.emit('game:completed', data);
  }

  emitLeaderboardPush(data) {
    this.emit('leaderboard:push', data);
  }
}

export const eventBus = new GameEventBus();
