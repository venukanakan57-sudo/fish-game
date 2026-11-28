import { eventBus } from '../src/events/bus.js';

describe('Event-Driven Architecture (Theme 2) Tests', () => {
  test('should dispatch and receive round:started event', (done) => {
    const payload = {
      gameId: 'test_game_123',
      username: 'Nemo',
      roundNumber: 2,
      level: 1,
      timeLimit: 30
    };

    eventBus.once('round:started', (data) => {
      expect(data.gameId).toBe(payload.gameId);
      expect(data.username).toBe('Nemo');
      expect(data.roundNumber).toBe(2);
      done();
    });

    eventBus.emitRoundStarted(payload);
  });

  test('should dispatch and receive answer:checked event', (done) => {
    const payload = {
      username: 'Dory',
      roundNumber: 1,
      isCorrect: true,
      pointsEarned: 180,
      streak: 3
    };

    eventBus.once('answer:checked', (data) => {
      expect(data.username).toBe('Dory');
      expect(data.isCorrect).toBe(true);
      expect(data.pointsEarned).toBe(180);
      expect(data.streak).toBe(3);
      done();
    });

    eventBus.emitAnswerChecked(payload);
  });

  test('should dispatch and receive game:completed event', (done) => {
    const payload = {
      username: 'Marlin',
      finalScore: 1250,
      status: 'completed',
      level: 3
    };

    eventBus.once('game:completed', (data) => {
      expect(data.username).toBe('Marlin');
      expect(data.finalScore).toBe(1250);
      expect(data.status).toBe('completed');
      done();
    });

    eventBus.emitGameCompleted(payload);
  });
});
