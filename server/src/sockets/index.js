import { Server } from 'socket.io';
import { scoreService } from '../services/score.service.js';
import { ENV } from '../config/env.js';

let ioInstance = null;

export const initSockets = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: [ENV.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  ioInstance = io;

  io.on('connection', async (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Send immediate initial leaderboard to connected client
    try {
      const topScores = await scoreService.getTopLeaderboard(10);
      socket.emit('leaderboard:update', topScores);
    } catch (err) {
      console.error('[Socket.io] Failed to deliver initial leaderboard:', err);
    }

    // Handle client joining a game room for focused notifications
    socket.on('game:join', (gameId) => {
      socket.join(`game:${gameId}`);
      console.log(`[Socket.io] Socket ${socket.id} joined room game:${gameId}`);
    });

    // Handle ping/presence
    socket.on('player:ping', (data) => {
      socket.emit('player:pong', { time: Date.now() });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => ioInstance;

/**
 * Broadcasts updated top 10 leaderboard to all connected WebSocket clients
 */
export const broadcastLeaderboard = async () => {
  if (!ioInstance) return;
  try {
    const topScores = await scoreService.getTopLeaderboard(10);
    ioInstance.emit('leaderboard:update', topScores);
  } catch (err) {
    console.error('[Socket.io] Leaderboard broadcast error:', err);
  }
};

/**
 * Broadcasts live gameplay activity ticker event
 */
export const broadcastActivity = (activity) => {
  if (!ioInstance) return;
  ioInstance.emit('player:activity', {
    ...activity,
    timestamp: new Date().toISOString()
  });
};
