import { eventBus } from './bus.js';
import { broadcastLeaderboard, broadcastActivity } from '../sockets/index.js';

/**
 * ============================================================================
 * EVENT LISTENERS (Theme 2: Event-Driven Architecture)
 * ============================================================================
 * Subscribes to GameEventBus events and invokes reactive downstream processes:
 * - Emits real-time WebSocket leaderboard broadcasts
 * - Emits live ticker activity to connected browsers
 * ============================================================================
 */
export const registerEventListeners = () => {
  // Listener 1: On answer checked
  eventBus.on('answer:checked', ({ username, roundNumber, isCorrect, pointsEarned, streak }) => {
    console.log(`[Event: answer:checked] User: ${username}, Round: ${roundNumber}, Correct: ${isCorrect}`);

    if (isCorrect && pointsEarned > 0) {
      broadcastActivity({
        type: 'answer_correct',
        message: `${username} solved Round ${roundNumber} (+${pointsEarned} pts, Streak x${streak})!`
      });
    }
  });

  // Listener 2: On score updated
  eventBus.on('score:updated', ({ username, score, streak }) => {
    console.log(`[Event: score:updated] User ${username} score is now ${score}`);
  });

  // Listener 3: On game completed (win or game over)
  eventBus.on('game:completed', async ({ username, finalScore, status, level }) => {
    console.log(`[Event: game:completed] User ${username} ended game with score: ${finalScore} (${status})`);

    // Broadcast activity ticker
    broadcastActivity({
      type: 'game_finished',
      message: `${username} finished a game at Level ${level} with ${finalScore} points!`
    });

    // Push real-time updated leaderboard to all connected clients!
    await broadcastLeaderboard();
  });

  // Listener 4: Direct leaderboard push signal
  eventBus.on('leaderboard:push', async () => {
    await broadcastLeaderboard();
  });

  console.log('[EventBus] Domain event listeners successfully registered.');
};
