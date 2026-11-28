import request from 'supertest';
import app from '../src/app.js';

describe('Virtual Identity & Authentication Tests', () => {
  const testUser = {
    username: 'testplayer_' + Math.floor(Math.random() * 10000),
    email: `player_${Math.floor(Math.random() * 10000)}@fishgame.com`,
    password: 'securePassword123'
  };

  let authCookie = '';
  let authToken = '';

  test('POST /api/auth/register should create user and return JWT cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.username).toBe(testUser.username);
    expect(res.body.user.passwordHash).toBeUndefined(); // Virtual identity security: no password leakage
    expect(res.body.token).toBeDefined();

    authToken = res.body.token;

    // Check cookie
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    authCookie = cookies.find((c) => c.startsWith('fish_token='));
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly'); // Blocks XSS theft
  });

  test('POST /api/auth/register should reject duplicate username', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login should authenticate valid user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: testUser.username,
        password: testUser.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.username).toBe(testUser.username);
  });

  test('POST /api/auth/login should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: testUser.username,
        password: 'wrongPassword'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me should return current virtual identity via JWT cookie', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.username).toBe(testUser.username);
  });

  test('GET /api/auth/me should reject unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('POST /api/auth/logout should clear session cookie', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const cookies = res.headers['set-cookie'];
    expect(cookies[0]).toMatch(/fish_token=;/);
  });
});
