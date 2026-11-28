import request from 'supertest';
import app from '../src/app.js';

describe('Game Engine & Rules Tests', () => {
  let gameId = '';

  test('POST /api/game/start should create new game session with 3 lives and level 1', async () => {
    const res = await request(app)
      .post('/api/game/start')
      .send({ guestName: 'Captain Ahab' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.game.lives).toBe(3);
    expect(res.body.game.level).toBe(1);
    expect(res.body.game.currentRound).toBe(1);
    expect(res.body.game.score).toBe(0);

    gameId = res.body.game.id;
    expect(gameId).toBeDefined();
  });

  test('GET /api/game/round should fetch puzzle image and NEVER reveal solution', async () => {
    const res = await request(app)
      .get(`/api/game/round?gameId=${gameId}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.round).toBeDefined();
    expect(res.body.round.imageUrl).toBeDefined();
    expect(typeof res.body.round.imageUrl).toBe('string');
    // Security check:
    expect(res.body.round.solution).toBeUndefined();
    expect(res.body.round.fish).toBeUndefined();
    expect(res.body.round.roundNumber).toBe(1);
    expect(res.body.round.timeLimit).toBe(30); // Level 1 timer
  });

  test('POST /api/game/answer should process digit and adjust game state', async () => {
    const res = await request(app)
      .post('/api/game/answer')
      .send({
        gameId,
        digit: 3
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.roundResult).toBeDefined();
    expect(typeof res.body.roundResult.isCorrect).toBe('boolean');
    expect(typeof res.body.roundResult.correctSolution).toBe('number');
    expect(res.body.gameState).toBeDefined();

    if (res.body.roundResult.isCorrect) {
      expect(res.body.gameState.score).toBeGreaterThan(0);
      expect(res.body.gameState.streak).toBe(1);
    } else {
      expect(res.body.gameState.lives).toBe(2);
      expect(res.body.gameState.streak).toBe(0);
    }
  });

  test('GET /api/leaderboard should return top player scores', async () => {
    const res = await request(app).get('/api/leaderboard');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.leaderboard)).toBe(true);
  });
});
