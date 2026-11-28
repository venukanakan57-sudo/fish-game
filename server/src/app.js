import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { ENV } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import gameRoutes from './routes/game.routes.js';
import leaderboardRoutes from './routes/leaderboard.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authLimiter, gameActionLimiter } from './middleware/rateLimit.js';

const app = express();

// Security headers (Helmet)
app.use(helmet());

// Cross-Origin Resource Sharing (Interoperability with React client)
app.use(
  cors({
    origin: [ENV.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true, // Allow cookies to travel cross-origin
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health & System status endpoint (Interoperability monitoring)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Fish Hunter Distributed Game Engine',
    uptime: process.uptime()
  });
});

// Route Mounts with advanced rate-limiting security
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/game', gameActionLimiter, gameRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/users/me', leaderboardRoutes); // Also supports /api/users/me/history

// Global Error Handler
app.use(errorHandler);

export default app;
